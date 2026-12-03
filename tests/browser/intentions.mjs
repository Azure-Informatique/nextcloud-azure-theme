/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Intentions du thème : style VOULU = style CALCULÉ (tests/browser/intentions.json), sur la version de Nextcloud
 * visée. Rejoué sur chaque version (34, 35, 36…), il prouve qu'une règle ne gagne pas seulement par l'ordre de
 * chargement des feuilles : Nextcloud injecte ses styles « scoped » tantôt après, tantôt avant les nôtres selon la
 * version (salutation du tableau de bord centrée sur 34, à gauche sur 35 : C2-01, B-04). Deux versions qui passent
 * ce test ont le même rendu sur les propriétés listées.
 *
 * Usage : node tests/browser/intentions.mjs <url Nextcloud> <utilisateur> <fichier du mot de passe> [chromium]
 * Variables facultatives : INTENTIONS_ECRANS=id1,id2 (seulement ces écrans), INTENTIONS_JSON=<fichier> (mesures),
 * INTENTIONS_THEME=<dossier> : feuilles et scripts du thème servis depuis ce dossier (css/, js/) au lieu de ceux du
 * serveur, pour rejouer le test sur une autre version du thème (preuve qu'il échoue avant un correctif).
 * N'importe quel compte qui a le tableau de bord ; rien n'est enregistré sur le serveur (la fenêtre de statut est
 * ouverte puis abandonnée). Code de sortie : 0 si tout est conforme, 1 sinon.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const [baseArg, user, passFile, exe = '/usr/bin/chromium'] = process.argv.slice(2)
if (!baseArg || !user || !passFile) {
	console.error('Usage : node tests/browser/intentions.mjs <url> <utilisateur> <fichier du mot de passe> [chromium]')
	process.exit(2)
}
const base = baseArg.replace(/\/$/, '')
const pass = fs.readFileSync(passFile, 'utf8').trim()
const dir = path.dirname(fileURLToPath(import.meta.url))
const { ecrans } = JSON.parse(fs.readFileSync(path.join(dir, 'intentions.json'), 'utf8'))
const seulement = process.env.INTENTIONS_ECRANS ? process.env.INTENTIONS_ECRANS.split(',') : null
const themeLocal = process.env.INTENTIONS_THEME ? path.resolve(process.env.INTENTIONS_THEME) : null
const status = await fetch(base + '/status.php').then((r) => r.json())
console.log(`Nextcloud ${status.versionstring}`)

// Valeur attendue à une largeur : valeur simple, liste de valeurs admises, ou table par largeur.
const attendue = (v, largeur) => (v && typeof v === 'object' && !Array.isArray(v) ? v[String(largeur)] : v)
const conforme = (calc, att) => (Array.isArray(att) ? att.includes(calc) : calc === att)

let echecs = 0
let controles = 0
const mesures = []
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
try {
	let etat = null
	for (const e of ecrans) {
		if (seulement && !seulement.includes(e.id)) {
			continue
		}
		for (const largeur of e.largeurs) {
			const ctx = await browser.newContext({ locale: 'fr-FR', viewport: { width: largeur, height: 900 }, ...(etat ? { storageState: etat } : {}) })
			if (themeLocal) {
				await ctx.route(/\/(?:custom_)?apps\/azure_theme\/(?:css|js)\/[^?#]+/, (route) => {
					const f = path.join(themeLocal, new URL(route.request().url()).pathname.replace(/^.*\/azure_theme\//, ''))
					return fs.existsSync(f)
						? route.fulfill({ status: 200, contentType: f.endsWith('.css') ? 'text/css' : 'application/javascript', body: fs.readFileSync(f) })
						: route.fulfill({ status: 404, body: '' })
				})
			}
			const page = await ctx.newPage()
			const avant = echecs
			try {
				await page.goto(base + '/login')
				if (new URL(page.url()).pathname.startsWith('/login')) {
					await page.fill('#user', user)
					await page.fill('#password', pass)
					await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/login')), page.press('#password', 'Enter')])
					etat = await ctx.storageState()
				}
				await page.goto(base + e.url, { waitUntil: 'load', timeout: 30000 })
				await page.waitForSelector(e.attendre, { timeout: 20000 })
				await page.waitForTimeout(1500)
				if (e.cliquer) {
					await page.locator(e.cliquer).first().click()
					await page.waitForSelector(e.apres, { timeout: 10000 })
					await page.waitForTimeout(1000)
				}
				const res = await page.evaluate(({ intentions, geometrie }) => {
					const out = { styles: [], geometrie: [] }
					for (const i of intentions) {
						const el = document.querySelector(i.selecteur)
						const cs = el ? getComputedStyle(el, i.pseudo || null) : null
						out.styles.push({ selecteur: i.selecteur + (i.pseudo || ''), calcule: cs ? Object.fromEntries(Object.keys(i.valeurs).map((p) => [p, cs.getPropertyValue(p)])) : null })
					}
					const debut = (item) => {
						const sel = typeof item === 'string' ? item : item.sel
						const el = document.querySelector(sel)
						if (!el) {
							return null
						}
						if (typeof item !== 'string' && item.bord === 'boite') {
							return el.getBoundingClientRect().left
						}
						const t = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim())
						if (!t) {
							return el.getBoundingClientRect().left
						}
						const r = document.createRange()
						r.selectNodeContents(t)
						return r.getClientRects()[0]?.left ?? null
					}
					for (const g of geometrie || []) {
						if (g.alignes) {
							out.geometrie.push({ ...g, bords: g.alignes.map(debut) })
						} else if (g.hauteurMax) {
							const el = document.querySelector(g.hauteurMax)
							out.geometrie.push({ ...g, hauteur: el ? el.getBoundingClientRect().height : null })
						}
					}
					return out
				}, { intentions: e.intentions, geometrie: e.geometrie })
				mesures.push({ ecran: e.id, largeur, ...res })
				e.intentions.forEach((i, n) => {
					const calc = res.styles[n].calcule
					for (const [prop, v] of Object.entries(i.valeurs)) {
						const att = attendue(v, largeur)
						if (att === undefined) {
							continue
						}
						controles++
						const c = calc ? calc[prop] : '(élément absent)'
						if (!calc || !conforme(c, att)) {
							echecs++
							console.log(`ÉCHEC ${e.id} @${largeur} ${i.selecteur}${i.pseudo || ''} { ${prop} } : voulu ${JSON.stringify(att)}, calculé ${JSON.stringify(c)} — ${i.pourquoi}`)
						}
					}
				})
				for (const g of res.geometrie) {
					controles++
					let ok
					if (g.alignes) {
						ok = g.bords.every((b) => b !== null) && Math.max(...g.bords) - Math.min(...g.bords) <= 1
					} else {
						ok = g.hauteur !== null && g.hauteur <= g.px
					}
					if (!ok) {
						echecs++
						console.log(`ÉCHEC ${e.id} @${largeur} ${g.pourquoi} : ${JSON.stringify(g.bords || g.hauteur)}`)
					}
				}
				console.log(`${echecs > avant ? 'ÉCHEC' : 'OK   '} ${e.id} @${largeur}`)
			} catch (err) {
				echecs++
				console.log(`ÉCHEC ${e.id} @${largeur} : ${String(err.message || err).split('\n')[0].slice(0, 200)}`)
			} finally {
				await ctx.close()
			}
		}
	}
} finally {
	await browser.close()
}
if (process.env.INTENTIONS_JSON) {
	fs.writeFileSync(process.env.INTENTIONS_JSON, JSON.stringify({ version: status.versionstring, controles, echecs, mesures }, null, 1))
}
console.log(`\n${controles} intentions vérifiées, ${echecs} écart(s).`)
process.exit(echecs ? 1 : 0)
