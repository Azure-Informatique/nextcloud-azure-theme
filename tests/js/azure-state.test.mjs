/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * js/azure-state.js, seul script du thème sur les pages connectées et dans les réglages : exécuté dans un
 * environnement de navigateur réduit (node:vm, DOM factice limité à ce que le script lit), sans dépendance.
 * Vérifie la règle du rechargement après un changement de variante, l'échange de palette sur place, les
 * deux seuls réglages envoyés au serveur (variante, page de connexion) et qu'un message d'un onglet resté
 * sur une version antérieure (choix du cadre, retiré) est ignoré.
 * Lancé par `npm run test:js`.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const SOURCE = fs.readFileSync(new URL('../../js/azure-state.js', import.meta.url), 'utf8')

class Element {
	constructor(props = {}) {
		this.attrs = new Map()
		Object.assign(this, props)
	}

	setAttribute(name, value) {
		this.attrs.set(name, String(value))
	}

	removeAttribute(name) {
		this.attrs.delete(name)
	}

	hasAttribute(name) {
		return this.attrs.has(name)
	}

	getAttribute(name) {
		return this.attrs.has(name) ? this.attrs.get(name) : null
	}

	toggleAttribute(name, force) {
		if (force) {
			this.setAttribute(name, '')
		} else {
			this.removeAttribute(name)
		}
	}

	get attributes() {
		return [...this.attrs.keys()].map((name) => ({ name }))
	}
}

/**
 * Page factice : réglages du thème (interrupteur, trois variantes, interrupteur de la page de connexion)
 * et feuilles du thème chargées (ou non).
 *
 * @param {object} options Réglages de la page.
 * @param {string} options.variant Variante enregistrée (état initial fourni par le serveur).
 * @param {string[]} options.sheets Feuilles du thème présentes dans la page.
 */
function page({ variant, sheets }) {
	const calls = []
	const toasts = []
	const listeners = {}
	const channels = []
	let reloads = 0

	const toggle = new Element({ id: 'azure_theme-enabled', type: 'checkbox', checked: variant !== 'off' })
	const selected = variant === 'off' ? 'system' : variant
	const radios = ['system', 'light', 'dark'].map((value) => new Element({ type: 'radio', name: 'azure_theme-variant', value, checked: value === selected, disabled: false }))
	const login = new Element({ id: 'azure_theme-login-style-enabled', type: 'checkbox', checked: true, disabled: false })
	const links = sheets.map((name) => new Element({ rel: 'stylesheet', href: `http://nc.test/custom_apps/azure_theme/css/${name}.css?v=1`, disabled: false }))
	const state = { variant, saved_variant: variant, 'user-themes': ['default'] }

	const document = {
		readyState: 'complete',
		documentElement: new Element(),
		body: new Element(),
		head: { querySelectorAll: () => [] },
		addEventListener: (type, fn) => {
			listeners[type] = fn
		},
		getElementById: (id) => {
			const key = /^initial-state-azure_theme-(.+)$/.exec(id)?.[1]
			if (key) {
				return key in state ? { value: Buffer.from(JSON.stringify(state[key])).toString('base64') } : null
			}
			return [toggle, login].find((el) => el.id === id) ?? null
		},
		querySelectorAll: (selector) => {
			if (selector === 'link[rel="stylesheet"]') {
				return links
			}
			if (selector === 'input[name="azure_theme-variant"]') {
				return radios
			}
			return []
		},
		querySelector: (selector) => (selector === 'input[name="azure_theme-variant"]:checked' ? radios.find((r) => r.checked) ?? null : null),
	}
	document.body.setAttribute('data-themes', 'default')

	const context = {
		document,
		atob: (s) => Buffer.from(s, 'base64').toString('binary'),
		URL,
		matchMedia: () => ({ matches: false, addEventListener() {} }),
		location: { reload: () => reloads++ },
		BroadcastChannel: class {
			constructor() {
				channels.push(this)
			}

			postMessage() {}
		},
		OC: { generateUrl: (path) => path, requestToken: 'jeton' },
		OCP: { Toast: { success: (m) => toasts.push(['success', m]), error: (m) => toasts.push(['error', m]) } },
		t: (app, text) => text,
		fetch: (url, init) => {
			calls.push({ url, method: init.method, body: JSON.parse(init.body), token: init.headers.requesttoken })
			return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ enabledThemes: ['dark'] }) })
		},
	}
	context.window = context
	vm.runInNewContext(SOURCE, context)

	return {
		calls,
		toasts,
		links,
		document,
		toggle,
		radios,
		login,
		channels,
		get reloads() {
			return reloads
		},
		change(input) {
			listeners.change({ target: input })
		},
	}
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0))

test('changer de variante : enregistrée, palette échangée sur place, sans rechargement', async () => {
	const p = page({ variant: 'light', sheets: ['azure-palette-light', 'azure-theme', 'azure-cadre'] })
	assert.ok(p.document.documentElement.hasAttribute('data-azure-light'))

	p.radios.forEach((r) => (r.checked = r.value === 'dark'))
	p.change(p.radios[2])
	await settled()

	assert.deepEqual(p.calls, [{ url: '/apps/azure_theme/variant', method: 'PUT', body: { variant: 'dark' }, token: 'jeton' }])
	assert.match(p.links[0].href, /azure-palette-dark\.css/)
	assert.ok(p.document.documentElement.hasAttribute('data-azure-dark'))
	assert.ok(!p.document.documentElement.hasAttribute('data-azure-light'))
	assert.equal(p.reloads, 0)
})

test('désactiver le thème : enregistré puis page rechargée', async () => {
	const p = page({ variant: 'dark', sheets: ['azure-palette-dark', 'azure-theme', 'azure-cadre'] })
	p.toggle.checked = false
	p.change(p.toggle)
	await settled()

	assert.deepEqual(p.calls.map((c) => c.body), [{ variant: 'off' }])
	assert.equal(p.reloads, 1)
	assert.ok(p.radios.every((r) => r.disabled), 'variantes inactives, thème désactivé')
})

test('activer le thème sur une page chargée sans ses feuilles : page rechargée', async () => {
	const p = page({ variant: 'off', sheets: [] })
	p.toggle.checked = true
	p.change(p.toggle)
	await settled()

	assert.deepEqual(p.calls.map((c) => c.body), [{ variant: 'system' }])
	assert.equal(p.reloads, 1)
})

test('page de connexion (administrateurs) : un seul réglage d\'instance', async () => {
	const p = page({ variant: 'light', sheets: ['azure-palette-light', 'azure-theme'] })
	p.login.checked = false
	p.change(p.login)
	await settled()

	assert.deepEqual(p.calls, [{ url: '/apps/azure_theme/login-style', method: 'PUT', body: { enabled: false }, token: 'jeton' }])
	assert.equal(p.toasts.length, 1)
	assert.equal(p.reloads, 0)
})

test('plus de choix du cadre ni d\'entrée du menu des applications', async () => {
	assert.doesNotMatch(SOURCE, /\/cadre|\/app-menu|azure-cadre-(?:bandeau|papier)/)
	const p = page({ variant: 'light', sheets: ['azure-palette-light', 'azure-theme', 'azure-cadre'] })
	// Contrôles d'une page de réglages servie par une version antérieure : rien n'est envoyé.
	p.change(new Element({ type: 'radio', name: 'azure_theme-cadre', value: 'papier', checked: true }))
	p.change(new Element({ type: 'checkbox', id: 'azure_theme-app-menu-shown', checked: false }))
	await settled()
	assert.deepEqual(p.calls, [])
})

test('message d\'un onglet resté sur une version antérieure (cadre) : ignoré', () => {
	const p = page({ variant: 'light', sheets: ['azure-palette-light', 'azure-theme', 'azure-cadre'] })
	const avant = p.links.map((l) => l.href).join()
	assert.equal(p.channels.length, 1)
	p.channels[0].onmessage({ data: { cadre: 'papier', sheets: ['azure-cadre-papier'] } })
	assert.equal(p.links.map((l) => l.href).join(), avant)
	assert.ok(p.document.documentElement.hasAttribute('data-azure-light'))
})

test('autre onglet : la variante suit, sans requête', () => {
	const p = page({ variant: 'light', sheets: ['azure-palette-light', 'azure-theme'] })
	p.channels[0].onmessage({ data: { variant: 'dark', themes: ['dark'] } })
	assert.match(p.links[0].href, /azure-palette-dark\.css/)
	assert.equal(p.document.body.getAttribute('data-themes'), 'dark')
	assert.deepEqual(p.calls, [])
})
