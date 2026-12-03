import fs from 'node:fs'
/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Test navigateur de la réserve du titre des pages invité montées par Vue (lib/Service/TitreMontage.php,
 * scss/login/_login.scss) : sur la connexion, le lien protégé par mot de passe et le flux de connexion v2, avant le
 * montage de Vue, la page réserve la place du titre avec son texte même (--az-titre-montage, route titre.css).
 *
 * Pour chaque page, le test vérifie que :
 *   - la feuille du titre est chargée et donne un texte ;
 *   - ce texte est STRICTEMENT celui du titre que Vue affiche (sinon : une chaîne de core a changé, à reporter dans
 *     TitreMontage::CHAINES) ;
 *   - la houle (bas de l'aplat de papier) ne bouge pas au montage (écart < 0,5 px), au téléphone (360 px) et sur
 *     ordinateur (1 440 px).
 * Les scripts de Nextcloud sont retenus jusqu'à la mesure « avant montage », puis libérés.
 *
 * Usage : node tests/browser/titre-montage.mjs <url Nextcloud> <administrateur> <fichier du mot de passe> [chromium]
 * Le test crée un dossier et un partage par lien protégé de l'administrateur, et les supprime à la fin.
 * Code de sortie : 0 si tout passe, 1 sinon.
 */
import { chromium } from 'playwright-core'

const [baseArg, admin, passFile, exe = '/usr/bin/chromium'] = process.argv.slice(2)
if (!baseArg || !admin || !passFile) {
	console.error('Usage : node tests/browser/titre-montage.mjs <url> <administrateur> <fichier du mot de passe> [chromium]')
	process.exit(2)
}
const base = baseArg.replace(/\/$/, '')
const adminPass = fs.readFileSync(passFile, 'utf8').trim()
const auth = 'Basic ' + Buffer.from(`${admin}:${adminPass}`).toString('base64')
const DOSSIER = 'azure-test-titre-montage'

let failures = 0
function check(ok, label) {
	console.log(`${ok ? 'OK ' : 'ÉCHEC'} ${label}`)
	if (!ok) {
		failures++
	}
}

// Mesures dans la page : texte réservé (variable décodée), titre monté, bas de l'aplat (houle).
const MESURE = `(() => {
	const brut = getComputedStyle(document.body).getPropertyValue('--az-titre-montage').trim()
	const reserve = brut ? brut.slice(1, -1).replace(/\\\\([0-9A-F]{6})/g, (_, x) => String.fromCodePoint(parseInt(x, 16))) : null
	const bas = (el) => {
		const b = getComputedStyle(el, '::before').bottom
		return b && b !== 'auto' ? el.getBoundingClientRect().bottom - parseFloat(b) : null
	}
	const montage = document.querySelector('#login:empty, #core-public-share-auth:empty, #core-loginflow:empty')
	const titre = document.querySelector('.login-form__headline, #guest-content-vue > h2')
	return { reserve, montage: montage ? bas(montage) : null, titre: titre ? titre.textContent.trim() : null, houle: titre ? bas(titre) : null }
})()`

async function verifier(browser, nom, url, largeur) {
	const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: largeur, height: largeur < 640 ? 780 : 900 } })
	let liberer
	const porte = new Promise((r) => {
		liberer = r
	})
	// Scripts de Nextcloud retenus : la page reste dans son état « avant montage » le temps de la mesure.
	await context.route(/\/dist\/[^?]+\.m?js/, async (route) => {
		await porte
		await route.continue()
	})
	const page = await context.newPage()
	try {
		await page.goto(url, { waitUntil: 'commit' })
		await page.waitForSelector('#login, #core-public-share-auth, #core-loginflow', { state: 'attached', timeout: 20000 })
		await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue('--az-titre-montage').trim() !== '', null, { timeout: 10000 })
			.catch(() => {})
		await page.evaluate(() => document.fonts.ready)
		const avant = await page.evaluate(MESURE)
		liberer()
		await page.waitForSelector('.login-form__headline, #guest-content-vue > h2', { timeout: 30000 })
		await page.evaluate(() => document.fonts.ready)
		await page.waitForTimeout(500)
		const apres = await page.evaluate(MESURE)
		const etiquette = `${nom} (${largeur} px)`
		check(avant.reserve !== null, `${etiquette} : feuille du titre chargée (--az-titre-montage)`)
		check(avant.reserve !== null && avant.reserve === apres.titre, avant.reserve === apres.titre
			? `${etiquette} : texte réservé identique au titre monté « ${apres.titre} »`
			: `${etiquette} : la chaîne de core a changé — réserve « ${avant.reserve} », titre monté « ${apres.titre} » : mettre à jour TitreMontage::CHAINES`)
		const ecart = avant.montage !== null && apres.houle !== null ? Math.abs(avant.montage - apres.houle) : null
		check(ecart !== null && ecart < 0.5, `${etiquette} : houle immobile au montage (avant ${avant.montage?.toFixed(1)} px, après ${apres.houle?.toFixed(1)} px)`)
	} catch (e) {
		check(false, `${nom} (${largeur} px) : ${String(e.message || e).split('\n')[0]}`)
	} finally {
		liberer()
		await context.close()
	}
}

async function dav(method, path) {
	return fetch(`${base}/remote.php/dav/files/${encodeURIComponent(admin)}/${path}`, { method, headers: { Authorization: auth } })
}

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] })
let partage = null
try {
	await dav('MKCOL', DOSSIER)
	const r = await fetch(`${base}/ocs/v2.php/apps/files_sharing/api/v1/shares`, {
		method: 'POST',
		headers: { Authorization: auth, 'OCS-APIRequest': 'true', Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({ path: '/' + DOSSIER, shareType: '3', password: 'Titre-Montage-' + Date.now() }),
	})
	partage = (await r.json()).ocs?.data
	check(Boolean(partage?.token), 'partage par lien protégé de test créé')
	const flux = async () => (await (await fetch(`${base}/index.php/login/v2`, { method: 'POST', headers: { 'User-Agent': 'Azure theme test' } })).json()).login
	for (const largeur of [360, 1440]) {
		await verifier(browser, 'connexion', `${base}/login`, largeur)
		if (partage?.token) {
			await verifier(browser, 'lien protégé', `${base}/s/${partage.token}`, largeur)
		}
		await verifier(browser, 'flux de connexion', await flux(), largeur)
	}
} finally {
	if (partage?.id) {
		await fetch(`${base}/ocs/v2.php/apps/files_sharing/api/v1/shares/${partage.id}`, { method: 'DELETE', headers: { Authorization: auth, 'OCS-APIRequest': 'true' } })
	}
	await dav('DELETE', DOSSIER)
	await browser.close()
}
console.log(failures === 0 ? 'titre-montage : tout passe.' : `titre-montage : ${failures} échec(s).`)
process.exit(failures === 0 ? 0 : 1)
