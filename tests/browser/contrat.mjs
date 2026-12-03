/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Contrat de sélecteurs : vérifie que chaque classe, identifiant, module CSS et variable de Nextcloud dont le thème
 * dépend existe encore, sur l'écran où il doit exister (tests/browser/contrat.json). Une classe renommée ou une page
 * réécrite par une nouvelle version de Nextcloud fait échouer ce test AVANT de casser l'écran.
 *
 * Usage : node tests/browser/contrat.mjs <url Nextcloud> <utilisateur> <fichier du mot de passe> [chromium]
 * Variables facultatives : CONTRAT_ECRANS=id1,id2 (seulement ces écrans), CONTRAT_JSON=<fichier> (résumé JSON).
 * Le compte doit être administrateur (pages d'administration). Les écrans et leurs préparations sont ceux du
 * parcours de référence (ecrans.mjs) : rien n'est enregistré sur le serveur.
 * Sur une version de Nextcloud que le contrat ne connaît pas encore (36…), les sélecteurs « tous » et ceux de la
 * version la plus récente sont vérifiés. Code de sortie : 0 si tout est présent, 1 sinon.
 *
 * « conditions » d'un écran (contrat.json) : sélecteur → condition sur les DONNÉES du compte, lue hors de la page
 * (CalDAV…). Condition vraie : le sélecteur est exigé comme les autres (absent = ÉCHEC) ; fausse : il est sans objet
 * et le résumé le dit. Plus strict que « donnees » (jamais en échec) : l'absence n'est admise que si la donnée qui
 * fait apparaître l'élément manque vraiment.
 * « app » d'un écran (contrat.json) : écran d'une app que le serveur peut ne pas avoir (Deck, Mail…). Si elle n'est pas
 * dans la navigation du compte (API OCS core/navigation/apps), l'écran est sans objet, compté à part ; si elle y est,
 * tous ses sélecteurs sont exigés.
 *
 * Mise à jour du contrat : un sélecteur ne s'ajoute que s'il est présent sur 34 ET 35 (« tous ») ou porte la version
 * où il existe ; un sélecteur absent après une montée de version de Nextcloud se corrige dans le SCSS (rôle ou
 * composant public plutôt que classe d'ossature d'une page), puis dans ce fichier.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import ecrans from './ecrans.mjs'

const [baseArg, user, passFile, exe = '/usr/bin/chromium'] = process.argv.slice(2)
if (!baseArg || !user || !passFile) {
	console.error('Usage : node tests/browser/contrat.mjs <url> <utilisateur> <fichier du mot de passe> [chromium]')
	process.exit(2)
}
const base = baseArg.replace(/\/$/, '')
const pass = fs.readFileSync(passFile, 'utf8').trim()
const dir = path.dirname(fileURLToPath(import.meta.url))
const contrat = JSON.parse(fs.readFileSync(path.join(dir, 'contrat.json'), 'utf8'))
const seulement = process.env.CONTRAT_ECRANS ? process.env.CONTRAT_ECRANS.split(',') : null

const status = await fetch(base + '/status.php').then((r) => r.json())
const v = parseInt(status.versionstring, 10)
const connues = Object.values(contrat.ecrans).flatMap((e) => Object.keys(e)).filter((k) => /^\d+$/.test(k)).map(Number)
const vContrat = connues.includes(v) ? v : Math.max(...connues)
console.log(`Nextcloud ${status.versionstring} : contrat de la version ${vContrat}${vContrat === v ? '' : ' (version inconnue du contrat : la plus récente)'}`)

let failures = 0
let checks = 0
const resume = []

// Conditions de « conditions » (voir l'en-tête) : (page) → { vraie, raison }.
const auth = 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
async function calendriers() {
	const r = await fetch(`${base}/remote.php/dav/calendars/${encodeURIComponent(user)}/`, {
		method: 'PROPFIND',
		headers: { Authorization: auth, Depth: '1', 'Content-Type': 'application/xml' },
		body: '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop><c:supported-calendar-component-set/><d:current-user-privilege-set/><d:resourcetype/></d:prop></d:propfind>',
	})
	if (r.status !== 207) {
		throw new Error(`PROPFIND des agendas : HTTP ${r.status}`)
	}
	const t = await r.text()
	return [...t.matchAll(/<d:response>([\s\S]*?)<\/d:response>/g)].map((m) => m[1]).filter((x) => /<cal:calendar\s*\/>/.test(x)).map((x) => ({
		uri: decodeURIComponent((/<d:href>([^<]*)<\/d:href>/.exec(x) || [])[1] || '').replace(/\/$/, '').split('/').pop(),
		vtodo: /<cal:comp name="VTODO"\s*\/>/.test(x),
		// Écriture du contenu ({DAV:}write ou write-content) : un tableau Deck n'a que write-properties.
		ecriture: /<d:privilege>\s*<d:(write|write-content)\s*\/>/.test(x),
	}))
}
// Apps de la navigation du compte (« app » d'un écran, voir l'en-tête), lues une fois.
let appsDuCompte = null
async function appActive(id) {
	if (!appsDuCompte) {
		const r = await fetch(`${base}/ocs/v2.php/core/navigation/apps?format=json`, { headers: { Authorization: auth, 'OCS-APIRequest': 'true' } })
		if (!r.ok) {
			throw new Error(`navigation du compte : HTTP ${r.status}`)
		}
		appsDuCompte = new Set((await r.json()).ocs.data.map((a) => a.app || a.id))
	}
	return appsDuCompte.has(id)
}
const CONDITIONS = {
	// Tâches n'affiche son champ d'en-tête (.header__input) que pour une liste modifiable : celle de l'adresse
	// (/calendars/<uri>), sinon son agenda par défaut, qui est la première liste VTODO modifiable s'il en existe une ;
	// jamais sur « Terminées ». Avec Deck, un compte dont la seule liste VTODO est un tableau Deck (lecture seule) n'en
	// a pas, et Tâches ne crée alors pas sa propre liste.
	async 'liste-de-taches-modifiable'(page) {
		const u = decodeURIComponent(page.url())
		if (/collections\/completed/.test(u)) {
			return { vraie: false, raison: 'collection « Terminées »' }
		}
		const listes = (await calendriers()).filter((c) => c.vtodo)
		const adresse = /\/calendars\/([^/?#]+)/.exec(u)
		if (adresse) {
			const c = listes.find((x) => x.uri === adresse[1])
			return { vraie: !!c?.ecriture, raison: `liste ${adresse[1]} ${c?.ecriture ? 'modifiable' : 'en lecture seule'}` }
		}
		const ok = listes.some((c) => c.ecriture)
		return { vraie: ok, raison: ok ? 'liste de tâches modifiable' : `aucune liste de tâches modifiable (${listes.map((c) => c.uri).join(', ') || 'aucune liste'})` }
	},
}
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
try {
	// Session ouverte dans un contexte neuf, renouvelé tous les 15 écrans (un onglet qui reste ouvert gonfle).
	async function session() {
		const ctx = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1440, height: 900 } })
		const p = await ctx.newPage()
		p.on('dialog', (d) => d.accept().catch(() => {}))
		await p.goto(base + '/login')
		await p.fill('#user', user)
		await p.fill('#password', pass)
		await Promise.all([p.waitForURL((u) => !u.pathname.startsWith('/login')), p.press('#password', 'Enter')])
		return p
	}
	let page = await session()
	let vus = 0

	// Variables de Nextcloud sur lesquelles le thème s'appuie.
	const manquantes = await page.evaluate((vars) => vars.filter((n) => !getComputedStyle(document.body).getPropertyValue(n).trim()), contrat.variables)
	checks += contrat.variables.length
	for (const n of manquantes) {
		console.log(`ÉCHEC variable ${n} absente`)
		failures++
	}
	console.log(`${manquantes.length ? 'ÉCHEC' : 'OK '} variables de Nextcloud (${contrat.variables.length - manquantes.length}/${contrat.variables.length})`)

	const ctxE = { v, mode: 'desktop', theme: null, user, base, lienPublic: null }
	for (const e of ecrans) {
		const attendu = contrat.ecrans[e.id]
		if (!attendu || (seulement && !seulement.includes(e.id))) {
			continue
		}
		const selecteurs = [...(attendu.tous || []), ...(attendu[String(vContrat)] || [])]
		if (!selecteurs.length) {
			continue
		}
		if (attendu.app && !(await appActive(attendu.app))) {
			resume.push({ ecran: e.id, verifies: 0, absents: [], absentsDonnees: [], sansObjet: [`app ${attendu.app} inactive`], erreur: null })
			console.log(`-- ${e.id} : sans objet (app ${attendu.app} inactive pour ${user} ; ${selecteurs.length} sélecteurs non vérifiés)`)
			continue
		}
		if (++vus % 15 === 0) {
			await page.context().close()
			page = await session()
		}
		let absents = selecteurs
		let erreur = null
		let sansObjet = []
		// Deux essais : un écran lent (aperçus, liste) n'est pas un contrat rompu.
		for (let essai = 0; essai < 2 && absents.length; essai++) {
			try {
				const url = typeof e.url === 'function' ? e.url(ctxE) : e.url.replace('{user}', user)
				await page.goto(base + url, { waitUntil: 'load', timeout: 30000 })
				if (e.attendre) {
					await page.waitForSelector(e.attendre, { timeout: 15000 }).catch(() => {})
				}
				await page.waitForTimeout((e.pause ?? 1500) + essai * 2000)
				if (e.prep) {
					await e.prep(page, ctxE)
				}
				await page.waitForTimeout(700)
				absents = await page.evaluate((liste) => liste.filter((s) => !document.querySelector(s)), absents)
				erreur = null
				// Sélecteurs conditionnels absents : sans objet si la donnée qui les fait apparaître manque (sinon : exigés).
				sansObjet = []
				for (const s of absents.filter((x) => attendu.conditions?.[x])) {
					const nom = attendu.conditions[s]
					if (!CONDITIONS[nom]) {
						throw new Error(`condition inconnue : ${nom}`)
					}
					const c = await CONDITIONS[nom](page)
					if (!c.vraie) {
						sansObjet.push(`${s} (${c.raison})`)
					}
				}
				absents = absents.filter((x) => !sansObjet.some((o) => o.startsWith(x + ' ')))
			} catch (err) {
				erreur = String(err.message || err).split('\n')[0].slice(0, 160)
			}
		}
		checks += selecteurs.length
		// Sélecteurs liés aux DONNÉES du compte (une citation dans Talk, un message qui dépend de la configuration
		// des e-mails…) : le thème n'ajoute ni ne retire aucun élément ; leur absence est signalée sans échec.
		const donnees = new Set(attendu.donnees || [])
		const absentsDonnees = absents.filter((s) => donnees.has(s))
		absents = absents.filter((s) => !donnees.has(s))
		failures += absents.length
		resume.push({ ecran: e.id, verifies: selecteurs.length, absents, absentsDonnees, sansObjet, erreur })
		console.log(`${absents.length ? 'ÉCHEC' : 'OK '} ${e.id} : ${selecteurs.length - absents.length - absentsDonnees.length - sansObjet.length}/${selecteurs.length}${absents.length ? ' — absents : ' + absents.join(' ') : ''}${absentsDonnees.length ? ' — (info) absents selon les données : ' + absentsDonnees.join(' ') : ''}${sansObjet.length ? ' — sans objet (condition fausse) : ' + sansObjet.join(' ') : ''}${erreur ? ' (préparation : ' + erreur + ')' : ''}`)
	}
} finally {
	await browser.close()
}
if (process.env.CONTRAT_JSON) {
	fs.writeFileSync(process.env.CONTRAT_JSON, JSON.stringify({ version: status.versionstring, checks, failures, resume }, null, 1))
}
console.log(`\n${checks} sélecteurs et variables vérifiés, ${failures} absent(s).`)
process.exit(failures ? 1 : 0)
