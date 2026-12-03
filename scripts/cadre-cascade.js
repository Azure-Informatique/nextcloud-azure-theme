/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Contrôle de cascade du cadre Profond, fondu à la fin de css/azure-cadre.css (2.0.0, une requête de moins par page).
 *
 *   node scripts/cadre-cascade.js [--accepter]
 *
 * Avant la fusion, le cadre Profond était une feuille chargée APRÈS css/azure-reglages.css et tous les compléments
 * -ncNN ; il est maintenant chargé avant eux. L'ordre ne décide qu'entre deux déclarations de même propriété, de même
 * importance et de même spécificité qui visent le même élément : jusque-là le cadre gagnait, désormais ce serait la
 * feuille chargée après lui. Ce script compile le cadre Profond seul (mixin de scss/cadre/_cadre-profond.scss),
 * cherche ces paires dans css/azure-reglages.css et css/*-ncNN.css, et les compare à la liste RELUE de
 * scripts/cadre-cascade.json (paires qui ne visent jamais le même élément, avec la raison). Toute paire nouvelle fait
 * échouer la compilation : la relire, puis soit corriger la règle, soit l'ajouter à la liste avec sa raison
 * (--accepter écrit la liste actuelle, raisons à compléter à la main).
 */
const fs = require('fs')
const path = require('path')
const postcss = require('postcss')
const selectorParser = require('postcss-selector-parser')
const sass = require('sass')

const ROOT = path.join(__dirname, '..')
const CSS = path.join(ROOT, 'css')
const LISTE = path.join(__dirname, 'cadre-cascade.json')

/**
 * Spécificité [a, b, c] d'un sélecteur complexe (:where nul, :is/:not/:has au plus fort de leurs arguments).
 *
 * @param {object} node Nœud postcss-selector-parser (sélecteur).
 * @return {number[]}
 */
function specificity(node) {
	let a = 0
	let b = 0
	let c = 0
	node.each((n) => {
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
				const best = n.nodes.map(specificity).reduce((m, s) => (s[0] * 1e6 + s[1] * 1e3 + s[2] > m[0] * 1e6 + m[1] * 1e3 + m[2] ? s : m), [0, 0, 0])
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

/**
 * Familles de propriétés qui se recouvrent (raccourci et détails, physique et logique).
 *
 * @param {string} prop Propriété CSS.
 * @return {string[]}
 */
function familles(prop) {
	const COTES = ['top', 'right', 'bottom', 'left']
	const raccourcis = {
		margin: COTES.map((x) => 'margin-' + x),
		padding: COTES.map((x) => 'padding-' + x),
		inset: COTES,
		'margin-inline': ['margin-left'],
		'margin-block': ['margin-top'],
		'padding-inline': ['padding-left'],
		'padding-block': ['padding-top'],
		border: ['border-width', 'border-style', 'border-color', ...COTES.map((x) => 'border-' + x)],
		background: ['background-color', 'background-image', 'background-position', 'background-size', 'background-repeat'],
		outline: ['outline-width', 'outline-style', 'outline-color'],
		font: ['font-size', 'font-family', 'font-weight', 'line-height', 'font-style'],
		transition: ['transition-property', 'transition-duration', 'transition-timing-function', 'transition-delay'],
		flex: ['flex-grow', 'flex-shrink', 'flex-basis'],
		gap: ['row-gap', 'column-gap'],
		overflow: ['overflow-x', 'overflow-y'],
	}
	const famille = (x) => x.replace(/-(?:inline|block)(?:-(?:start|end))?$/, '-*').replace(/-(?:top|right|bottom|left)$/, '-*')
		.replace(/^(?:top|right|bottom|left)$/, 'inset-*').replace(/^inset-\*$/, 'inset-*')
	return [...new Set((raccourcis[prop] || [prop]).map(famille))]
}

/**
 * Déclarations (sélecteur, spécificité, famille de propriété, importance) d'une feuille.
 *
 * @param {string} css Feuille compilée.
 * @param {string} nom Nom affiché.
 * @return {object[]}
 */
function declarations(css, nom) {
	const out = []
	postcss.parse(css).walkRules((rule) => {
		if (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name)) {
			return
		}
		for (const sel of rule.selectors) {
			let spec
			selectorParser((root) => {
				spec = specificity(root.nodes[0]).join(',')
			}).processSync(sel)
			for (const d of rule.nodes) {
				if (d.type === 'decl') {
					for (const prop of familles(d.prop)) {
						out.push({ nom, sel, spec, prop, imp: !!d.important })
					}
				}
			}
		}
	})
	return out
}

const profond = sass.compileString("@use 'cadre/cadre-profond' as p;\n@include p.cadre-profond;\n", { loadPaths: [path.join(ROOT, 'scss')], style: 'compressed', logger: sass.Logger.silent }).css
const index = new Map()
for (const d of declarations(profond, 'cadre Profond')) {
	const k = `${d.prop}|${d.spec}|${d.imp}`
	if (!index.has(k)) {
		index.set(k, [])
	}
	index.get(k).push(d)
}
const suivantes = fs.readdirSync(CSS).filter((f) => f === 'azure-reglages.css' || /-nc\d+\.css$/.test(f)).sort()
const paires = new Set()
for (const f of suivantes) {
	for (const i of declarations(fs.readFileSync(path.join(CSS, f), 'utf8'), f)) {
		for (const d of index.get(`${i.prop}|${i.spec}|${i.imp}`) || []) {
			paires.add(JSON.stringify([d.sel, f.replace(/--[\w-]+?(-nc\d+)?\.css$/, '--<section>$1.css'), i.sel, i.prop]))
		}
	}
}
const actuelles = [...paires].sort()
if (process.argv.includes('--accepter')) {
	const avant = fs.existsSync(LISTE) ? JSON.parse(fs.readFileSync(LISTE, 'utf8')) : { paires: [] }
	const raisons = new Map(avant.paires.map((p) => [JSON.stringify(p.paire), p.raison]))
	const liste = { _note: avant._note || '', paires: actuelles.map((p) => ({ paire: JSON.parse(p), raison: raisons.get(p) || 'À RELIRE' })) }
	fs.writeFileSync(LISTE, JSON.stringify(liste, null, '\t') + '\n')
	console.log(`cadre-cascade : ${actuelles.length} paire(s) écrite(s) dans ${path.relative(ROOT, LISTE)}`)
	process.exit(0)
}
const relues = new Set(JSON.parse(fs.readFileSync(LISTE, 'utf8')).paires.filter((p) => p.raison && p.raison !== 'À RELIRE').map((p) => JSON.stringify(p.paire)))
const nouvelles = actuelles.filter((p) => !relues.has(p))
if (nouvelles.length) {
	console.error(`cadre-cascade : ${nouvelles.length} paire(s) non relue(s) — une règle chargée après le cadre Profond pourrait désormais l'emporter :`)
	for (const p of nouvelles) {
		console.error('  ' + p)
	}
	process.exit(1)
}
console.log(`cadre-cascade : cascade du cadre Profond inchangée (${actuelles.length} paire(s) relue(s), ${suivantes.length} feuilles suivantes)`)
