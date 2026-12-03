/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Budgets du CSS livré : mesure les feuilles compilées (css/), imprime le tableau et fait échouer
 * la compilation dès qu'une mesure dépasse son seuil.
 *
 *   node scripts/budget.js [--json <fichier>] [--sans-stylelint] [--abaisser] [--focus]
 *
 * --abaisser : récrit scripts/budget.json en ramenant chaque seuil à la mesure actuelle quand elle est plus
 * basse (jamais plus haut). À lancer par le lot qui a fait baisser une mesure, dans le même commit.
 *
 * Les seuils sont dans scripts/budget.json. Ce sont des GARDE-FOUS contre toute hausse : ils valent
 * d'abord l'existant (1.1.5), puis chaque lot qui fait baisser une mesure abaisse son seuil dans le
 * même commit. La cible de la 2.0.0 (docs/charte.md, section « Budgets ») est imprimée à côté, pour
 * information : elle ne bloque rien tant que le seuil ne l'a pas rejointe.
 *
 * Méthodes de mesure (les mêmes que l'étude de la 2.0.0, pour que les chiffres se comparent) :
 *  - poids : octets bruts et gzip (niveau par défaut) ; « Ko » = 1 024 octets ;
 *  - page Fichiers (34) : palette sombre + base + feuille de Fichiers + règles communes finales + cadre
 *    Profond, ce que le serveur charge sur /apps/files avec Nextcloud 34 (lib/Listener/BeforeTemplateRenderedListener.php) ;
 *  - sélecteurs profonds : 6 composés ou plus, comptés en coupant aux espaces et aux combinateurs ;
 *  - spécificité : [identifiants, classes/attributs/pseudo-classes, éléments], :where() vaut 0,
 *    :is()/:not()/:has() le plus fort de leurs arguments ;
 *  - focus clavier neutralisé sur une case (« outline: 0 » sur :focus-visible ou :focus-within) : toutes les feuilles ;
 *  - focus clavier neutralisé, tout élément (revue v2, T1) : sélecteur qui désigne :focus, :focus-visible ou
 *    :focus-within (pas seulement dans un :not()) d'une règle qui pose « outline: 0|none » ou « box-shadow: none »
 *    sans poser elle-même d'anneau (outline ou box-shadow visibles), et sans qu'une autre règle de la même feuille,
 *    au même sélecteur, en pose un. Exception : le voile d'une fenêtre (.modal-mask), conteneur qui reçoit le
 *    focus par programme (piège à focus) et n'est pas une commande ; ses boutons gardent leur anneau ;
 *  - valeurs distinctes (rayons, tailles, graisses, transitions) : feuilles de base et d'apps, hors
 *    compléments -ncNN et variantes de section des réglages (sauf --server, représentative) ;
 *  - blocs recopiés : même suite de déclarations (plus de 60 octets) répétée dans une même feuille ;
 *  - stylelint : erreurs, et avertissements des règles de valeurs (stylelint.config.mjs) par famille.
 */
const fs = require('fs')
const path = require('path')
const postcss = require('postcss')
const selectorParser = require('postcss-selector-parser')
const zlib = require('zlib')

const root = path.join(__dirname, '..')
const cssDir = path.join(root, 'css')
const args = process.argv.slice(2)
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const lower = args.includes('--abaisser')
// --focus : liste les sélecteurs comptés par « focus-neutralise » (feuille : sélecteur).
const listFocus = args.includes('--focus')
const withStylelint = !args.includes('--sans-stylelint') && process.env.BUDGET_SANS_STYLELINT !== '1'
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'budget.json'), 'utf8'))

// ---------------------------------------------------------------------------------------------
// Lecture des feuilles.

const files = fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')).sort()
if (!files.includes('azure-theme.css')) {
	console.error('budget : css/azure-theme.css introuvable, lancer d\'abord la compilation.')
	process.exit(1)
}
const sheets = new Map()
for (const f of files) {
	const src = fs.readFileSync(path.join(cssDir, f), 'utf8')
	sheets.set(f, { src, bytes: new TextEncoder().encode(src).length, gz: zlib.gzipSync(src).length, root: postcss.parse(src) })
}

const weight = (s) => s[0] * 1e6 + s[1] * 1e3 + s[2]

/**
 * Spécificité approchée d'un sélecteur complexe : [a, b, c].
 *
 * @param {string} selector
 */
function specificity(selector) {
	const of = (container) => {
		let a = 0
		let b = 0
		let c = 0
		container.each((n) => {
			if (n.type === 'id') {
				a++
			} else if (n.type === 'class' || n.type === 'attribute') {
				b++
			} else if (n.type === 'tag') {
				c++
			} else if (n.type === 'pseudo') {
				const v = n.value.toLowerCase()
				if (v === ':where') {
					return
				}
				if ([':is', ':not', ':has', ':matches'].includes(v)) {
					let best = [0, 0, 0]
					n.each((s) => {
						const r = of(s)
						if (weight(r) > weight(best)) {
							best = r
						}
					})
					a += best[0]
					b += best[1]
					c += best[2]
				} else if (v.startsWith('::') || [':before', ':after', ':first-line', ':first-letter'].includes(v)) {
					c++
				} else {
					b++
				}
			}
		})
		return [a, b, c]
	}
	let res = [0, 0, 0]
	try {
		selectorParser((sel) => {
			sel.each((s) => {
				res = of(s)
			})
		}).processSync(selector)
	} catch {
		res = [0, 0, 0]
	}
	return res
}
// ---------------------------------------------------------------------------------------------
// Mesures.

const KO = 1024
const m = {}
const theme = sheets.get('azure-theme.css')
m['theme-brut'] = theme.bytes
m['theme-gzip'] = theme.gz

const pageFiles = ['azure-palette-dark.css', 'azure-theme.css', 'azure-app-files.css', 'azure-cadre.css'].filter((f) => sheets.has(f))
m['fichiers34-brut'] = pageFiles.reduce((t, f) => t + sheets.get(f).bytes, 0)
m['fichiers34-gzip'] = zlib.gzipSync(pageFiles.map((f) => sheets.get(f).src).join('\n')).length

let biggestApp = ['', 0]
for (const [f, s] of sheets) {
	if (/^azure-app-/.test(f) && !/--/.test(f) && s.bytes > biggestApp[1]) {
		biggestApp = [f, s.bytes]
	}
}
m['app-max-brut'] = biggestApp[1]
// Feuille d'une section des réglages (étude 2.0.0, lot L9 : 40 Ko au plus) : la plus lourde des variantes de base
// (les compléments -ncNN, chargés en plus sur 35 et suivants, sont mesurés à part par la revue du lot).
let biggestSection = ['', 0]
for (const [f, s] of sheets) {
	const v = /^(azure-app-settings--[\w-]+?)(-nc\d+)?\.css$/.exec(f)
	if (v && !v[2]) {
		const total = s.bytes
		if (total > biggestSection[1]) {
			biggestSection = [f, total]
		}
	}
}
m['reglages-section-max'] = biggestSection[1]
// CSS propre à une page de réglages, sur la version la plus lourde : variante de section + ses compléments -ncNN
// (chargés ensemble à partir de 35) + la structure commune des réglages (azure-reglages.css).
const reglages = sheets.has('azure-reglages.css') ? sheets.get('azure-reglages.css').bytes : 0
let biggestPage = ['', 0]
for (const [f, s] of sheets) {
	const v = /^(azure-app-settings--[\w-]+?)\.css$/.exec(f)
	if (v && !/-nc\d+$/.test(v[1])) {
		let total = s.bytes + reglages
		for (const [g, t] of sheets) {
			if (g.startsWith(v[1] + '-nc') && /^-nc\d+\.css$/.test(g.slice(v[1].length))) {
				total += t.bytes
			}
		}
		if (total > biggestPage[1]) {
			biggestPage = [f, total]
		}
	}
}
m['reglages-page-max'] = biggestPage[1]
m['total-brut'] = [...sheets.values()].reduce((t, s) => t + s.bytes, 0)
m.feuilles = sheets.size

let important = 0
let selectors = 0
let deep = 0
let classSub = 0
let filterColour = 0
let duplicateBytes = 0
let maxSpec = [0, 0, 0]
let maxSpecWhere = ''
// Focus clavier neutralisé sur une case, un bouton radio ou un interrupteur : « outline: 0 » posé sur
// :focus-visible ou :focus-within (docs/charte.md : jamais neutralisé).
let focusOff = 0
const CASE_FOCUS = /(checkbox-radio-switch|checkbox-content|input\.(checkbox|radio))[^,]*:focus-(visible|within)|:focus-(visible|within)[^,]*(checkbox-radio-switch|checkbox-content)/
// Focus neutralisé, tout élément (T1 de la revue v2) : voir l'en-tête. Liste par feuille pour --focus.
let focusAllOff = 0
const focusAllList = []
const OUTLINE_NUL = /^(0|0px|none)\b/
function neutralise(d) {
	return (d.prop === 'outline' && OUTLINE_NUL.test(d.value)) || (d.prop === 'outline-style' && /^none\b/.test(d.value))
		|| (d.prop === 'outline-width' && /^0(px)?\b/.test(d.value)) || (d.prop === 'box-shadow' && /^none\b/.test(d.value))
}
function anneau(d) {
	return (d.prop === 'outline' && !OUTLINE_NUL.test(d.value)) || (d.prop === 'outline-style' && !/^none\b/.test(d.value))
		|| (d.prop === 'outline-width' && !/^0(px)?\b/.test(d.value))
		|| (d.prop === 'box-shadow' && /(^|,)\s*(inset\s+)?0(px)?\s+0(px)?\s+0(px)?\s+[0-9.]*[1-9]|var\(--(az-champ-anneau|az-focus|az-anneau)/.test(d.value))
}
// Contexte d'une règle (requêtes média englobantes) : un anneau posé dans un autre contexte n'excuse pas la règle.
function contexte(rule) {
	const c = []
	for (let p = rule.parent; p; p = p.parent) {
		if (p.type === 'atrule') {
			c.push(`${p.name} ${p.params}`)
		}
	}
	return c.join(' | ')
}
// :focus désigné en tant que tel : les :not(…) (ex. :focus:not(:focus-visible), le focus de la souris) sont retirés.
const designeFocus = (sel) => /:focus(?!-)|:focus-visible|:focus-within/.test(sel.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, ''))
const VOILE = /\.modal-mask[^\s>+~]*:focus/
// Feuille des réglages déclinée par section (scripts/lower-has.js) : une page n'en reçoit qu'une variante ; une règle
// commune à plusieurs variantes n'est donc comptée qu'une fois (sinon chaque nouvelle variante, qui ALLÈGE ce que
// reçoit chaque page, gonflerait les compteurs de sa base commune).
const settingsRules = new Set()
for (const [f, s] of sheets) {
	const blocks = new Map()
	const variant = /^azure-app-settings--/.test(f)
	const avecAnneau = new Set()
	s.root.walkRules((rule) => {
		if (rule.nodes.some((n) => n.type === 'decl' && anneau(n))) {
			rule.selectors.forEach((sel) => avecAnneau.add(`${contexte(rule)} ¦ ${sel}`))
		}
	})
	s.root.walkRules((rule) => {
		if (rule.parent && rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) {
			return
		}
		if (variant) {
			const key = (rule.parent && rule.parent.type === 'atrule' ? '@' + rule.parent.params + '{' : '') + rule.toString()
			if (settingsRules.has(key)) {
				rule.azureCompte = true
				return
			}
			settingsRules.add(key)
		}
		const body = rule.nodes.filter((n) => n.type === 'decl').map((d) => `${d.prop}:${d.value}${d.important ? '!' : ''}`).sort().join(';')
		if (body.length > 60) {
			blocks.set(body, (blocks.get(body) || 0) + 1)
		}
		if (rule.nodes.some((n) => n.type === 'decl' && ((n.prop === 'outline' && /^(0|0px|none)\b/.test(n.value)) || (n.prop === 'outline-style' && n.value === 'none') || (n.prop === 'outline-width' && /^0(px)?$/.test(n.value))))) {
			focusOff += rule.selectors.filter((sel) => CASE_FOCUS.test(sel)).length
		}
		const decls = rule.nodes.filter((n) => n.type === 'decl')
		if (decls.some(neutralise) && !decls.some(anneau)) {
			for (const sel of rule.selectors) {
				if (designeFocus(sel) && !avecAnneau.has(`${contexte(rule)} ¦ ${sel}`) && !VOILE.test(sel)) {
					focusAllOff++
					focusAllList.push(`${f} : ${sel}`)
				}
			}
		}
		for (const sel of rule.selectors) {
			selectors++
			if (/\[class[*^$~|]?=/.test(sel)) {
				classSub++
			}
			if (sel.split(/\s+|>|\+|~/).filter(Boolean).length >= 6) {
				deep++
			}
			const sp = specificity(sel)
			if (weight(sp) > weight(maxSpec)) {
				maxSpec = sp
				maxSpecWhere = `${f} : ${sel.slice(0, 120)}`
			}
		}
	})
	s.root.walkDecls((d) => {
		if (d.parent && d.parent.azureCompte) {
			return
		}
		if (d.important) {
			important++
		}
		// Coloration d'icône par une chaîne de filtres (ou une variable qui en porte une).
		if (d.prop === 'filter' && /brightness\(|invert\(|sepia\(|saturate\(|hue-rotate\(|var\(--(az-)?filt(er|re)-/.test(d.value)) {
			filterColour++
		}
	})
	for (const [body, n] of blocks) {
		if (n > 1) {
			duplicateBytes += (n - 1) * body.length
		}
	}
}
m.important = important
m['selecteurs-profonds-pm'] = Math.round((1000 * deep) / selectors) // pour mille
m['specificite-max'] = maxSpec
m['filtres-coloration'] = filterColour
m['selecteurs-class-sous-chaine'] = classSub
m['blocs-recopies-brut'] = duplicateBytes
m['focus-cases-neutralise'] = focusOff
m['focus-neutralise'] = focusAllOff

// Valeurs distinctes : feuilles de base et d'apps (méthode de l'étude).
const valueFiles = files.filter((f) => !/-nc3\d\.css$/.test(f) && !/settings--/.test(f)).concat(files.includes('azure-app-settings--server.css') ? ['azure-app-settings--server.css'] : [])
const distinct = { radius: new Set(), size: new Set(), weight: new Set(), transition: new Set() }
for (const f of valueFiles) {
	sheets.get(f).root.walkDecls((d) => {
		const v = d.value.replace(/\s*!important/, '').trim()
		if (/^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/.test(d.prop)) {
			distinct.radius.add(v)
		} else if (d.prop === 'font-size') {
			distinct.size.add(v)
		} else if (d.prop === 'font-weight') {
			distinct.weight.add(v)
		} else if (d.prop === 'transition' && v !== 'none') {
			distinct.transition.add(v)
		}
	})
}
m['rayons-distincts'] = distinct.radius.size
m['tailles-distinctes'] = distinct.size.size
m['graisses-distinctes'] = distinct.weight.size
m['transitions-distinctes'] = distinct.transition.size

// Jetons de conditions :has() posés par js/azure-has.js.
const engine = path.join(root, 'js', 'azure-has.js')
if (fs.existsSync(engine)) {
	const match = /const TABLE = (\{.*\})\n/.exec(fs.readFileSync(engine, 'utf8'))
	m['jetons-has'] = match ? Object.keys(JSON.parse(match[1]).tokens).length : 0
}

// ---------------------------------------------------------------------------------------------
// stylelint (API Node, mêmes fichiers que « npm run stylelint »).

async function measureStylelint() {
	if (!withStylelint) {
		return
	}
	const stylelint = (await import('stylelint')).default
	const result = await stylelint.lint({ files: ['scss/**/*.scss'], cwd: root })
	let errors = 0
	const families = {}
	for (const r of result.results) {
		for (const w of r.warnings) {
			if (w.severity === 'error') {
				errors++
				continue
			}
			// Familles des règles de valeurs : le message commence par « [famille] ».
			const fam = (/^\[([a-z-]+)\]/.exec(w.text) || [])[1] || 'autre'
			families[fam] = (families[fam] || 0) + 1
		}
	}
	m['stylelint-erreurs'] = errors
	for (const fam of ['rayon', 'taille', 'graisse', 'espacement', 'transition', 'tactile', 'palier']) {
		m[`valeurs-${fam}`] = families[fam] || 0
	}
}

// ---------------------------------------------------------------------------------------------
// Tableau et verdict.

function show(key, v) {
	const unit = config.mesures[key]?.unite
	if (v === null || v === undefined) {
		return '—'
	}
	if (Array.isArray(v)) {
		return `(${v.join(',')})`
	}
	if (unit === 'octets') {
		return `${(v / KO).toFixed(1).replace('.', ',')} Ko`
	}
	if (unit === 'pour-mille') {
		return `${(v / 10).toFixed(1).replace('.', ',')} %`
	}
	return String(v)
}

function over(v, limit) {
	if (Array.isArray(v)) {
		return weight(v) > weight(limit)
	}
	return v > limit
}

measureStylelint().then(() => {
	const rows = []
	let failed = 0
	for (const [key, def] of Object.entries(config.mesures)) {
		if (!(key in m)) {
			continue
		}
		const v = m[key]
		// Seuil null : mesure imprimée pour information, sans garde-fou.
		const bad = def.seuil !== null && over(v, def.seuil)
		const reached = def.cible !== null && !over(v, def.cible)
		if (bad) {
			failed++
		}
		rows.push([def.libelle, show(key, def.reference), show(key, v), show(key, def.seuil), show(key, def.cible), bad ? 'DÉPASSÉ' : (reached ? 'cible atteinte' : 'ok')])
	}
	const head = ['Mesure', '1.1.5', 'Actuel', 'Seuil', 'Cible 2.0.0', 'État']
	const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)))
	const line = (r) => r.map((c, i) => c.padEnd(widths[i])).join(' │ ')
	console.log('\nBudgets du CSS livré (scripts/budget.json)')
	console.log(line(head))
	console.log(widths.map((w) => '─'.repeat(w)).join('─┼─'))
	rows.forEach((r) => console.log(line(r)))
	console.log(`Plus grosse feuille d'app : ${biggestApp[0]} ; plus grosse section des réglages : ${biggestSection[0]} (page : ${biggestPage[0]}) ; spécificité maximale : ${maxSpecWhere}`)
	if (listFocus) {
		console.log(`\nFocus neutralisé (${focusAllList.length}) :`)
		focusAllList.forEach((l) => console.log(`  ${l}`))
	}
	if (lower) {
		let n = 0
		for (const [key, def] of Object.entries(config.mesures)) {
			if (key in m && def.seuil !== null && over(def.seuil, m[key])) {
				def.seuil = m[key]
				n++
			}
		}
		// Une mesure par ligne, comme le fichier écrit à la main.
		const lines = Object.entries(config.mesures).map(([k, d]) => `\t\t${JSON.stringify(k)}: ${JSON.stringify(d).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, '{ ').replace(/\}$/, ' }')}`)
		fs.writeFileSync(path.join(__dirname, 'budget.json'), `{\n\t"_note": ${JSON.stringify(config._note)},\n\t"mesures": {\n${lines.join(',\n')}\n\t}\n}\n`)
		console.log(`budget : ${n} seuil(s) abaissé(s) à la mesure actuelle dans scripts/budget.json.`)
	}
	if (jsonOut) {
		fs.writeFileSync(jsonOut, JSON.stringify({ mesures: m, appMax: biggestApp[0], specificiteMax: maxSpecWhere, focusNeutralise: focusAllList }, null, 1))
	}
	if (failed) {
		console.error(`\nbudget : ${failed} mesure(s) au-dessus de leur seuil. Réduire, ou relever le seuil dans scripts/budget.json avec la raison dans le message de commit.`)
		process.exit(1)
	}
	console.log('budget : toutes les mesures sont dans leurs seuils.\n')
}).catch((e) => {
	console.error('budget :', e)
	process.exit(1)
})
