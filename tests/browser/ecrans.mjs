/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Écrans du parcours de référence (non-régression visuelle de la 2.0.0) : les écrans clés de toutes les apps,
 * côté utilisateur et administration, leurs états ouverts (menus de l'en-tête, recherche, sélection, barre
 * latérale, fenêtres, visionneuse…) et les pages sans compte (connexion, lien public, erreur).
 *
 * Ce module ne fait que DÉCRIRE les écrans ; il est rejoué par un exécutant (contrat.mjs dans ce dossier, ou
 * l'outil de comparaison au pixel du banc de test). Format d'une entrée :
 *   { id, url, attendre?, pause?, prep?, versions?, admin?, anonyme?, mobile?, groupe }
 *   - url : chemin (« {user} » est remplacé par le compte connecté), ou fonction (ctx) => chemin | null
 *     (null : écran sans objet sur cette instance, ignoré) ;
 *   - attendre : sélecteur attendu avant capture ; pause : délai d'affichage (ms, 1 500 par défaut) ;
 *   - prep(page, ctx) : met l'écran dans l'état voulu par de vrais clics, SANS rien enregistrer sur le serveur
 *     (menus, fenêtres et formulaires sont ouverts puis abandonnés) ; ctx = { v, mode, theme, user, base, lienPublic } ;
 *   - versions : versions majeures de Nextcloud où l'écran existe (toutes par défaut) ;
 *   - admin : réservé à un compte administrateur ; anonyme : page vue sans session ;
 *   - mobile : false pour un écran sans objet au téléphone, true pour un écran propre au téléphone.
 * Règle : les préparations ne s'appuient que sur des classes publiques, des rôles et des attributs data-cy
 * stables, jamais sur un libellé traduit.
 */

async function attendreUn(page, sel, ms = 8000) {
	return page.waitForSelector(sel, { timeout: ms, state: 'visible' }).catch(() => null)
}
async function clic(page, sel, ms = 8000) {
	await page.locator(sel).first().click({ timeout: ms })
	await page.waitForTimeout(700)
}
async function ouvrirNavMobile(page, ctx) {
	if (ctx.mode === 'mobile') {
		await clic(page, '.app-navigation-toggle')
	}
}
// Identifiant d'un fichier de la liste (n-ième rangée), lu dans le DOM : aucune donnée en dur.
async function idFichier(page, n = 2) {
	return page.locator('.files-list__row[data-cy-files-list-row-fileid]').nth(n).getAttribute('data-cy-files-list-row-fileid', { timeout: 8000 })
}
// Créneau d'un nouvel évènement : après-demain, 10 h, une heure (heure locale du navigateur).
function creneau() {
	const j = new Date()
	j.setHours(10, 0, 0, 0)
	const s = Math.floor(j.getTime() / 1000) + 86400 * 2
	return `${s}/${s + 3600}`
}
async function ouvrirMenuEntete(page, sel, pause) {
	await clic(page, sel)
	await page.waitForTimeout(pause)
}

const reglagesPerso = ['personal-info', 'profile-contact', 'language-locale', 'security', 'notifications', 'sharing', 'theming', 'ai', 'availability', 'workflow', 'privacy', 'share_audit_dashboard', 'whiteboard', 'connected-accounts', 'migration', 'integration_immich', 'oidc_provider_personal']
const reglagesAdmin = ['overview', 'presets', 'support', 'server', 'sharing', 'security', 'externalstorages', 'music', 'oidc_provider', 'theming', 'ai', 'groupware', 'app_api', 'onlyoffice', 'admindelegation', 'activity', 'teams', 'external', 'notifications', 'workflow', 'libresign', 'talk', 'share_audit_dashboard', 'whiteboard', 'forms', 'bookmarks', 'connected-accounts', 'ownershiptransfer', 'survey_client', 'logging', 'serverinfo', 'additional']
const versionsSection = { 'personal-info': [34], 'profile-contact': [35], 'language-locale': [35], teams: [35] }

export default [
	// ───────── Apps
	{ groupe: 'apps', id: 'dashboard', url: '/apps/dashboard/', pause: 3000 },
	{ groupe: 'apps', id: 'files', url: '/apps/files/files', attendre: '.files-list__row', pause: 2000 },
	{ groupe: 'apps', id: 'files-favoris', url: '/apps/files/favorites', pause: 2000 },
	{ groupe: 'apps', id: 'files-recents', url: '/apps/files/recent', pause: 2000 },
	{ groupe: 'apps', id: 'files-partages', url: '/apps/files/sharingoverview', pause: 2000 },
	{ groupe: 'apps', id: 'files-corbeille', url: '/apps/files/trashbin', pause: 2000 },
	{ groupe: 'apps', id: 'files-tags', url: '/apps/files/tags', pause: 2000 },
	{ groupe: 'apps', id: 'files-vide', url: '/apps/files/deletedshares', pause: 2000 },
	{ groupe: 'apps', id: 'photos', url: '/apps/photos/', pause: 3000 },
	{ groupe: 'apps', id: 'photos-albums', url: '/apps/photos/albums', pause: 3000 },
	{ groupe: 'apps', id: 'activity', url: '/apps/activity/', pause: 2500 },
	{ groupe: 'apps', id: 'calendar-mois', url: '/apps/calendar/dayGridMonth/now', pause: 3500 },
	{ groupe: 'apps', id: 'calendar-semaine', url: '/apps/calendar/timeGridWeek/now', pause: 3500 },
	{ groupe: 'apps', id: 'calendar-liste', url: '/apps/calendar/listMonth/now', pause: 3000 },
	{ groupe: 'apps', id: 'contacts', url: '/apps/contacts/', pause: 3500 },
	{ groupe: 'apps', id: 'talk', url: '/apps/spreed/', pause: 3500 },
	{ groupe: 'apps', id: 'notes', url: '/apps/notes/', pause: 3000 },
	{ groupe: 'apps', id: 'tasks', url: '/apps/tasks/', pause: 3000 },
	{ groupe: 'apps', id: 'forms', url: '/apps/forms/', pause: 3000 },
	{ groupe: 'apps', id: 'bookmarks', url: '/apps/bookmarks/', pause: 3000 },
	{ groupe: 'apps', id: 'music', url: '/apps/music/', pause: 3500 },
	{ groupe: 'apps', id: 'libresign', url: '/apps/libresign/', pause: 3500 },
	{ groupe: 'apps', id: 'assistant', url: '/apps/assistant/', pause: 3000 },
	{ groupe: 'apps', id: 'profil', url: '/u/{user}', pause: 2500 },
	// Apps publiques (Deck, Mail, News, Livre de recettes, Cospend) : écrans vus par un compte sans données dans ces apps
	// (Mail sans compte : page d'accueil) ; les ancres liées aux données sont rangées dans « donnees » du contrat.
	{ groupe: 'apps', id: 'deck', url: '/apps/deck/upcoming', attendre: '.controls', pause: 2500 },
	{ groupe: 'apps', id: 'mail-accueil', url: '/apps/mail/setup', attendre: '.setup', pause: 2000 },
	{ groupe: 'apps', id: 'news', url: '/apps/news/', pause: 3000 },
	{ groupe: 'apps', id: 'cookbook', url: '/apps/cookbook/', pause: 3000 },
	{ groupe: 'apps', id: 'cospend', url: '/apps/cospend/', pause: 3000 },

	// ───────── États : en-tête (sur Fichiers)
	{ groupe: 'etats', id: 'e-menu-apps', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => clic(p, '#header .app-menu__waffle') },
	{ groupe: 'etats', id: 'e-menu-compte', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => clic(p, '#user-menu .header-menu__trigger') },
	{ groupe: 'etats', id: 'e-notifications', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => ouvrirMenuEntete(p, '#notifications .header-menu__trigger', 600) },
	{ groupe: 'etats', id: 'e-menu-contacts', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => ouvrirMenuEntete(p, '#contactsmenu .header-menu__trigger', 2000) },
	{
		groupe: 'etats',
		id: 'e-recherche',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p) => {
			const champ = await p.locator('#header .unified-search-input__input').first().click({ timeout: 2500 }).then(() => true).catch(() => false)
			if (!champ) {
				await clic(p, '#header .unified-search-menu button, #header .unified-search-input')
			}
			await p.waitForTimeout(600)
			await p.keyboard.type('rapport')
			await p.waitForTimeout(2500)
		},
	},
	// ───────── États : Fichiers
	{ groupe: 'etats', id: 'e-files-nav', url: '/apps/files/files', attendre: '.files-list__row', mobile: true, prep: (p) => clic(p, '.app-navigation-toggle') },
	{ groupe: 'etats', id: 'e-files-nouveau', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => clic(p, '.files-list__header-upload-button .action-item__menutoggle') },
	{ groupe: 'etats', id: 'e-files-actions', url: '/apps/files/files', attendre: '.files-list__row', prep: (p) => clic(p, '.files-list__row:nth-of-type(3) .files-list__row-actions .action-item__menutoggle, .files-list__row:nth-of-type(3) .files-list__row-actions .action-item button') },
	{
		groupe: 'etats',
		id: 'e-files-selection',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p) => {
			const cases = p.locator('.files-list__row .files-list__row-checkbox input')
			await cases.nth(1).check({ force: true, timeout: 4000 })
			await cases.nth(3).check({ force: true, timeout: 4000 })
			await p.waitForTimeout(500)
		},
	},
	{
		groupe: 'etats',
		id: 'e-files-deplacer',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p) => {
			await clic(p, '.files-list__row:nth-of-type(3) .files-list__row-actions .action-item__menutoggle, .files-list__row:nth-of-type(3) .files-list__row-actions .action-item button')
			await clic(p, '.v-popper__popper--shown [data-cy-files-list-row-action="move-copy"] button')
			await attendreUn(p, '.modal-container')
			await p.waitForTimeout(1500)
		},
	},
	{
		groupe: 'etats',
		id: 'e-files-reglages',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p, ctx) => {
			await ouvrirNavMobile(p, ctx)
			await p.locator('.app-navigation-entry__settings li').last().locator('a, button').first().click({ timeout: 4000 })
			await attendreUn(p, '.modal-container')
			await p.waitForTimeout(800)
		},
	},
	{
		groupe: 'etats',
		id: 'e-files-lateral',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p, ctx) => {
			const id = await idFichier(p, 2)
			await p.goto(`${ctx.base}/apps/files/files/${id}?dir=/&opendetails=true`, { waitUntil: 'load', timeout: 30000 })
			await attendreUn(p, '.app-sidebar')
			await p.waitForTimeout(2000)
		},
	},
	{
		groupe: 'etats',
		id: 'e-files-lateral-onglet',
		url: '/apps/files/files',
		attendre: '.files-list__row',
		prep: async (p, ctx) => {
			const id = await idFichier(p, 2)
			await p.goto(`${ctx.base}/apps/files/files/${id}?dir=/&opendetails=true`, { waitUntil: 'load', timeout: 30000 })
			await attendreUn(p, '.app-sidebar [role=tab]')
			await p.locator('.app-sidebar [role=tab]').nth(1).click({ timeout: 4000 })
			await p.waitForTimeout(1800)
		},
	},
	{
		groupe: 'etats',
		id: 'e-visionneuse',
		url: '/apps/files/files?dir=/Photos',
		attendre: '.files-list__row',
		prep: async (p, ctx) => {
			// Première image du dossier (fin du nom de fichier, non traduite), ouverte par son lien : aucun identifiant en dur.
			const id = await p.locator('.files-list__row[data-cy-files-list-row-name$=".jpg" i]').first().getAttribute('data-cy-files-list-row-fileid', { timeout: 8000 })
			await p.goto(`${ctx.base}/apps/files/files/${id}?dir=/Photos&openfile=true`, { waitUntil: 'load', timeout: 30000 })
			await attendreUn(p, '.viewer')
			await p.waitForTimeout(2500)
		},
	},
	// ───────── États : autres apps
	{
		groupe: 'etats',
		id: 'e-agenda-nouveau',
		url: () => `/apps/calendar/timeGridWeek/now/new/popover/0/${creneau()}`,
		attendre: '.event-popover',
		pause: 3000,
		mobile: false,
	},
	{
		groupe: 'etats',
		id: 'e-agenda-complet',
		url: () => `/apps/calendar/timeGridWeek/now/new/full/0/${creneau()}`,
		pause: 3500,
	},
	{
		groupe: 'etats',
		id: 'e-contacts-fiche',
		url: '/apps/contacts/',
		pause: 3000,
		prep: async (p) => {
			await p.locator('.contacts-list .list-item__anchor').nth(1).click({ timeout: 8000 })
			await p.waitForTimeout(1500)
		},
	},
	{
		groupe: 'etats',
		id: 'e-talk-conversation',
		url: '/apps/spreed/',
		pause: 3000,
		prep: async (p, ctx) => {
			const href = await p.locator('li.conversation a.list-item__anchor').nth(1).getAttribute('href', { timeout: 6000 })
			if (!href || !href.startsWith('/call/')) {
				throw new Error('lien de conversation inattendu : ' + href)
			}
			await p.goto(ctx.base + href, { waitUntil: 'load', timeout: 30000 })
			await attendreUn(p, '.new-message-form, .chat-view')
			await p.waitForTimeout(3500)
		},
	},
	{
		groupe: 'etats',
		id: 'e-notes-note',
		url: '/apps/notes/',
		pause: 3000,
		prep: async (p, ctx) => {
			// Lien de la 2e note lu dans la liste (repliée au téléphone), puis navigation directe.
			const href = await p.locator('a.list-item__anchor[href*="/apps/notes/note/"]').nth(1).getAttribute('href', { timeout: 8000 })
			await p.goto(ctx.base + href, { waitUntil: 'load', timeout: 30000 })
			await p.waitForTimeout(2500)
		},
	},
	{
		groupe: 'etats',
		id: 'e-dashboard-personnaliser',
		url: '/apps/dashboard/',
		pause: 2500,
		prep: async (p) => {
			await clic(p, '#app-dashboard > .footer > button')
			await attendreUn(p, '.modal-container')
			await p.waitForTimeout(800)
		},
	},
	{
		groupe: 'etats',
		id: 'e-dashboard-statut',
		url: '/apps/dashboard/',
		pause: 2500,
		prep: async (p) => {
			// Fenêtre de statut ouverte depuis le menu du compte (présente sur toutes les pages, que le tableau de
			// bord affiche ou non la pilule de statut). Entrée du statut : module CSS de user_status.
			await clic(p, '#user-menu .header-menu__trigger')
			await clic(p, '#user-menu [class*="_userStatusMenuItem_"] a')
			await attendreUn(p, '.set-status-modal')
			await p.waitForTimeout(800)
		},
	},
	{
		groupe: 'etats',
		id: 'e-deck-nouvelle-carte',
		url: '/apps/deck/upcoming',
		attendre: '.controls .board-title',
		pause: 2500,
		prep: async (p) => {
			// Fenêtre « Créer une nouvelle carte » (la même que celle du tableau de bord et de Talk), abandonnée.
			await clic(p, '.controls .board-title button')
			await attendreUn(p, '#modal-inner')
			await p.waitForTimeout(1200)
		},
	},
	{ groupe: 'etats', id: 'e-erreur-404', url: '/apps/files/inexistant-azure-parcours', pause: 1500 },

	// ───────── Réglages personnels
	...reglagesPerso.map((s) => ({ groupe: 'reglages-perso', id: `p-${s}`, url: `/settings/user/${s}`, versions: versionsSection[s] })),
	// ───────── Administration
	...reglagesAdmin.map((s) => ({ groupe: 'reglages-admin', id: `a-${s}`, url: `/settings/admin/${s}`, admin: true, versions: versionsSection[s] })),
	{ groupe: 'reglages-admin', id: 'x-comptes', url: '/settings/users', admin: true, pause: 3000 },
	{
		groupe: 'reglages-admin',
		id: 'x-comptes-nouveau',
		url: '/settings/users',
		admin: true,
		pause: 3000,
		prep: async (p, ctx) => {
			await ouvrirNavMobile(p, ctx)
			await attendreUn(p, '#new-user-button')
			// Le bouton est parfois signalé « recouvert » (en-tête de la liste en cours de calcul) : clic direct.
			await p.locator('#new-user-button').click({ timeout: 8000, force: true })
			await p.waitForTimeout(700)
			await attendreUn(p, '.modal-container')
			await p.waitForTimeout(800)
		},
	},
	{ groupe: 'reglages-admin', id: 'x-apps-decouvrir', url: '/settings/apps/discover', admin: true, pause: 3500 },
	{ groupe: 'reglages-admin', id: 'x-apps-installees', url: '/settings/apps/installed', admin: true, pause: 3000 },
	{ groupe: 'reglages-admin', id: 'x-apps-packs', url: '/settings/apps/bundles', admin: true, pause: 3000 },
	{ groupe: 'reglages-admin', id: 'x-apps-vedette', url: '/settings/apps/featured?grid', admin: true, pause: 3500 },
	{ groupe: 'reglages-admin', id: 'x-apps-fiche', url: '/settings/apps/installed/calendar', admin: true, pause: 3000 },

	// ───────── Pages sans session
	{ groupe: 'anonyme', id: 'n-connexion', url: '/login', anonyme: true, pause: 1500 },
	{ groupe: 'anonyme', id: 'n-mot-de-passe-perdu', url: '/login?direct=1#lost', anonyme: true, pause: 1500, prep: async (p) => { await clic(p, '.login-form .lost-password-container a, a#lost-password, .lost-password-container button').catch(() => {}) } },
	{ groupe: 'anonyme', id: 'n-lien-public', url: (ctx) => (ctx.lienPublic ? `/s/${ctx.lienPublic}` : null), anonyme: true, pause: 3000 },
	{ groupe: 'anonyme', id: 'n-erreur-404', url: '/s/inexistant-azure-parcours', anonyme: true, pause: 1500 },
]
