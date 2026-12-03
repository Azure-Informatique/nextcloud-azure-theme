import crypto from 'node:crypto'
import fs from 'node:fs'
/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Test navigateur du cadre unique (Profond) et des réglages simplifiés : feuille du cadre chargée en dernier
 * par le serveur, en-tête et navigation en champ profond en clair comme en sombre, réglages du thème sans choix
 * du cadre ni entrée du menu des applications (aucun titre vide, aucun libellé orphelin), plus d'entrée « Thème
 * Azure » dans le menu des applications, ancienne page de l'app redirigée vers les réglages, adresses retirées
 * (état de la page, cadre, menu) introuvables.
 *
 * Usage : node tests/browser/cadre.mjs <url Nextcloud> <administrateur> <fichier du mot de passe> [chromium]
 * Le test crée un compte temporaire (API de provisionnement de Nextcloud) et le supprime à la fin. Les réglages
 * de l'administrateur et de l'instance ne sont pas modifiés. Code de sortie : 0 si tout passe, 1 sinon.
 */
import { chromium } from 'playwright-core'

const [baseArg, admin, passFile, exe = '/usr/bin/chromium'] = process.argv.slice(2)
if (!baseArg || !admin || !passFile) {
	console.error('Usage : node tests/browser/cadre.mjs <url> <administrateur> <fichier du mot de passe> [chromium]')
	process.exit(2)
}
const base = baseArg.replace(/\/$/, '')
const adminPass = fs.readFileSync(passFile, 'utf8').trim()
const PROFOND = 'rgb(0, 70, 135)'

let failures = 0
function check(ok, label) {
	console.log(`${ok ? 'OK ' : 'ÉCHEC'} ${label}`)
	if (!ok) {
		failures++
	}
}

function ocs(path, method, user, pass, body) {
	return fetch(`${base}/ocs/v2.php/${path}`, {
		method,
		headers: {
			Authorization: 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64'),
			'OCS-APIRequest': 'true',
			Accept: 'application/json',
			...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
		},
		body: body ? new URLSearchParams(body) : undefined,
	})
}

async function login(browser, user, pass, colorScheme = 'light') {
	const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1440, height: 900 }, colorScheme })
	const page = await context.newPage()
	page.errors = []
	// Erreurs dont la pile passe par un script du thème ; les autres (apps tierces) sont seulement signalées.
	page.others = []
	page.on('pageerror', (e) => (String(e.stack).includes('/azure_theme/') ? page.errors : page.others).push(String(e)))
	await page.goto(base + '/login')
	await page.fill('#user', user)
	await page.fill('#password', pass)
	await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 }), page.press('#password', 'Enter')])
	return page
}

async function openSettings(page) {
	await page.goto(base + '/settings/user/theming', { waitUntil: 'load' })
	await page.waitForSelector('#azure_theme-settings', { timeout: 20000 })
}

/** Feuilles du thème de la page, dans l'ordre (noms sans extension). */
function themeSheets(page) {
	return page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')]
		.map((l) => (/\/azure_theme\/css\/(azure-[\w-]+)\.css/.exec(l.href) || [])[1]).filter(Boolean))
}
const headerBackground = (page) => page.evaluate(() => getComputedStyle(document.getElementById('header')).backgroundColor)
function navigationBackground(page) {
	return page.evaluate(() => {
		const nav = document.querySelector('.app-navigation')
		return nav ? getComputedStyle(nav).backgroundColor : null
	})
}

/** Requête à une adresse de l'app depuis la page (session du compte, jeton CSRF), statut HTTP. */
function request(page, method, path, body) {
	return page.evaluate(async ({ method, path, body }) => {
		const response = await fetch(OC.generateUrl('/apps/azure_theme' + path), {
			method,
			headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken },
			body: body ? JSON.stringify(body) : undefined,
		})
		return response.status
	}, { method, path, body })
}

/** Réglages du thème : structure lue dans le DOM (titres, libellés, contrôles). */
function settingsStructure(page) {
	return page.evaluate(() => {
		const root = document.getElementById('azure_theme-settings')
		const visible = (el) => el.getClientRects().length > 0
		return {
			titresVides: [...root.querySelectorAll('h2, h3, h4')].filter((h) => visible(h) && !h.textContent.trim()).length,
			libellesVides: [...root.querySelectorAll('label')].filter((l) => !l.textContent.trim() && l.getAttribute('aria-hidden') !== 'true').length,
			libellesOrphelins: [...root.querySelectorAll('label[for]')].filter((l) => !document.getElementById(l.getAttribute('for'))).length,
			aidesVides: [...root.querySelectorAll('.settings-hint')].filter((p) => visible(p) && !p.textContent.trim()).length,
			descriptionsManquantes: [...root.querySelectorAll('[aria-describedby]')].filter((el) => el.getAttribute('aria-describedby').split(/\s+/).some((id) => !document.getElementById(id))).length,
			cases: [...root.querySelectorAll('input[type=checkbox]')].map((i) => i.id),
			variantes: [...root.querySelectorAll('input[type=radio]')].map((i) => `${i.name}=${i.value}`),
			cadre: !!root.querySelector('[id^="azure_theme-cadre"], [name^="azure_theme-cadre"], .azure_theme-cadres, [id^="azure_theme-app-menu"]'),
		}
	})
}

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] })
const tempUser = 'azure-cadre-test-' + crypto.randomBytes(4).toString('hex')
const tempPass = 'Azure-' + crypto.randomBytes(12).toString('hex') + '-9aB!'
let created = false

try {
	// Compte temporaire, sans aucun réglage du thème : thème actif, variante « système ».
	const r = await ocs('cloud/users', 'POST', admin, adminPass, { userid: tempUser, password: tempPass })
	created = r.ok
	check(created, `compte temporaire créé (${r.status})`)

	const user = await login(browser, tempUser, tempPass)

	// Fichiers : le cadre Profond termine la feuille azure-cadre (2.0.0 : plus de feuille de cadre à part).
	await user.goto(base + '/apps/files/', { waitUntil: 'load' })
	await user.waitForSelector('.app-navigation .app-navigation-entry.active', { timeout: 20000 })
	let sheets = await themeSheets(user)
	const cadres = sheets.filter((s) => /^azure-cadre(?:-|$)/.test(s))
	check(cadres.length > 0 && cadres.every((s) => /^azure-cadre(?:-nc\d+)?$/.test(s)), `feuille du cadre commune seulement, sans feuille de cadre à part (${cadres.join(', ')})`)
	check((await headerBackground(user)) === PROFOND, 'en-tête en champ profond')
	check((await navigationBackground(user)) === PROFOND, 'navigation en champ profond')

	// Le champ tient par ses variables (élément actif en pastille blanche, texte blanc dans le champ), et les
	// menus de l'en-tête restent des feuilles aux couleurs de la page.
	const champ = await user.evaluate(() => {
		const css = (el, prop) => (el ? getComputedStyle(el).getPropertyValue(prop).trim() : null)
		const actif = document.querySelector('.app-navigation .app-navigation-entry.active')
		const inactif = document.querySelector('.app-navigation .app-navigation-entry:not(.active) .app-navigation-entry__name')
		return {
			actifFond: css(actif, 'background-color'),
			actifTexte: css(actif?.querySelector('.app-navigation-entry__name'), 'color'),
			inactifTexte: css(inactif, 'color'),
			enteteTexte: css(document.getElementById('header'), '--color-main-text'),
			enteteBouton: css(document.getElementById('header'), '--color-primary-element'),
			menuFond: css(document.querySelector('#header .header-menu__wrapper'), '--color-main-background'),
			pageFond: css(document.body, '--color-main-background'),
		}
	})
	check(champ.actifFond === 'rgb(255, 255, 255)' && champ.actifTexte === PROFOND, `élément actif en pastille blanche, texte profond (${champ.actifFond}, ${champ.actifTexte})`)
	check(champ.inactifTexte !== null && champ.inactifTexte !== champ.actifTexte, `entrées inactives en clair sur le champ (${champ.inactifTexte})`)
	check(champ.enteteTexte.toUpperCase() === '#FFFFFF' && champ.enteteBouton.toUpperCase() === '#FFFFFF', 'variables de Nextcloud redéfinies dans l\'en-tête (texte et bouton principal blancs)')
	check(champ.menuFond !== null && champ.menuFond === champ.pageFond, `menus de l'en-tête aux couleurs de la page (${champ.menuFond})`)

	// Même cadre en sombre.
	check((await request(user, 'PUT', '/variant', { variant: 'dark' })) === 200, 'variante sombre enregistrée')
	await user.reload({ waitUntil: 'load' })
	await user.waitForSelector('.app-navigation', { timeout: 20000 })
	sheets = await themeSheets(user)
	check(sheets.includes('azure-palette-dark') && (await headerBackground(user)) === PROFOND && (await navigationBackground(user)) === PROFOND, 'sombre : en-tête et navigation en champ profond')
	check((await request(user, 'PUT', '/variant', { variant: 'system' })) === 200, 'variante « système » rétablie')

	// Réglages du thème (compte ordinaire) : activation et variantes, rien d'autre.
	await openSettings(user)
	const perso = await settingsStructure(user)
	check(!perso.cadre, 'réglages : aucun choix du cadre ni de l\'entrée du menu des applications')
	check(perso.cases.join() === 'azure_theme-enabled', `réglages : un seul interrupteur, l'activation du thème (${perso.cases.join(', ')})`)
	check(perso.variantes.join() === 'azure_theme-variant=system,azure_theme-variant=light,azure_theme-variant=dark', `réglages : les trois variantes (${perso.variantes.join(', ')})`)
	check(perso.titresVides + perso.libellesVides + perso.libellesOrphelins + perso.aidesVides + perso.descriptionsManquantes === 0, `réglages : aucun titre vide ni libellé orphelin (${JSON.stringify(perso)})`)

	// Plus d'entrée « Thème Azure » dans le menu des applications (liste de Nextcloud, API publique).
	const nav = await (await ocs('core/navigation/apps?format=json', 'GET', tempUser, tempPass)).json()
	const ids = (nav?.ocs?.data ?? []).map((e) => e.id)
	check(ids.length > 0 && !ids.includes('azure_theme'), `menu des applications sans « Thème Azure » (${ids.length} entrées)`)
	check(!(await user.evaluate(() => !!document.querySelector('a[href*="/apps/azure_theme"]'))), 'aucun lien vers une page de l\'app')

	// Ancienne page de présentation (1.x) : redirigée vers les réglages du thème (favoris, habitudes).
	const redirection = await user.context().request.get(base + '/apps/azure_theme/', { maxRedirects: 0 })
	const cible = redirection.headers().location ?? ''
	check(redirection.status() === 303 && /\/settings\/user\/theming$/.test(cible), `ancienne page de l'app : redirection 303 vers Apparence et accessibilité (${redirection.status()} ${cible})`)
	await user.goto(base + '/apps/azure_theme/', { waitUntil: 'load' })
	check(new URL(user.url()).pathname.endsWith('/settings/user/theming') && await user.isVisible('#azure_theme-settings'), `ancienne page de l'app : réglages du thème affichés (${user.url()})`)
	const anonyme = await browser.newContext()
	const visiteur = await anonyme.newPage()
	await visiteur.goto(base + '/apps/azure_theme/', { waitUntil: 'load' })
	check(new URL(visiteur.url()).pathname.endsWith('/login'), `sans session : page de connexion de Nextcloud (${visiteur.url()})`)
	await anonyme.close()
	// Adresses retirées : état de la page, choix du cadre, entrée du menu.
	await openSettings(user)
	const retirees = {
		'GET /api/status': await request(user, 'GET', '/api/status'),
		'PUT /cadre': await request(user, 'PUT', '/cadre', { cadre: 'papier' }),
		'PUT /cadre-default': await request(user, 'PUT', '/cadre-default', { cadre: 'papier' }),
		'PUT /cadre-enforced': await request(user, 'PUT', '/cadre-enforced', { enforced: true }),
		'PUT /app-menu': await request(user, 'PUT', '/app-menu', { shown: false }),
	}
	check(Object.values(retirees).every((s) => s === 404 || s === 405), `adresses retirées introuvables (${JSON.stringify(retirees)})`)
	check((await request(user, 'PUT', '/variant', { variant: '../../core/css/server' })) === 400, 'variante hors liste refusée (400)')
	check((await request(user, 'PUT', '/login-style', { enabled: false })) === 403, 'page de connexion : réservé aux administrateurs (403)')

	// Administrateur : en plus, le seul réglage d'instance (page de connexion). Rien n'est modifié.
	const adminPage = await login(browser, admin, adminPass)
	await openSettings(adminPage)
	const reglagesAdmin = await settingsStructure(adminPage)
	check(!reglagesAdmin.cadre, 'administrateur : ni cadre par défaut, ni cadre imposé, ni entrée du menu des applications')
	check(reglagesAdmin.cases.join() === 'azure_theme-enabled,azure_theme-login-style-enabled', `administrateur : activation et page de connexion (${reglagesAdmin.cases.join(', ')})`)
	check(reglagesAdmin.titresVides + reglagesAdmin.libellesVides + reglagesAdmin.libellesOrphelins + reglagesAdmin.aidesVides + reglagesAdmin.descriptionsManquantes === 0, `administrateur : aucun titre vide ni libellé orphelin (${JSON.stringify(reglagesAdmin)})`)

	check(user.errors.length === 0 && adminPage.errors.length === 0, `aucune erreur JavaScript du thème (${[...user.errors, ...adminPage.errors].join(' | ')})`)
	const others = [...new Set([...user.others, ...adminPage.others])]
	if (others.length > 0) {
		console.log(`(info) erreurs JavaScript hors thème : ${others.join(' | ')}`)
	}
	await user.context().close()
	await adminPage.context().close()
} finally {
	if (created) {
		const r = await ocs('cloud/users/' + encodeURIComponent(tempUser), 'DELETE', admin, adminPass)
		check(r.ok, `compte temporaire supprimé (${r.status})`)
	}
	await browser.close()
}
console.log(failures === 0 ? 'Tous les contrôles passent.' : `${failures} contrôle(s) en échec.`)
process.exit(failures === 0 ? 0 : 1)
