/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Règles stylelint propres au thème (revue v2 de la 2.0.0) :
 *  - azure/filtre-hors-filter (erreur, T6) : une variable de filtre ($filter-*, chaîne « brightness(0) invert(…) »)
 *    ne s'écrit que dans `filter:` ; ailleurs (color, fill…), la déclaration est invalide au calcul et la
 *    propriété prend une valeur héritée au hasard du contexte.
 *  - azure/tactile-px (avertissement « [tactile] », T3) : `--button-size`, `height` ou `min-height` de 25 à 43 px
 *    sur un contrôle (bouton, champ, liste, menu d'actions) hors d'un bloc `(hover: hover) and (pointer: fine)` :
 *    la valeur écrite en dur échappe à la zone cliquable de 44 px au doigt (`--default-clickable-area`, bloc
 *    tactile de azure-theme.scss). Écrire `var(--default-clickable-area)` (ou `max(<px>, var(…))`). Compté par
 *    scripts/budget.js (famille « tactile ») : l'existant est résorbé par les lots, le compte ne peut que baisser.
 *  - azure/palier (avertissement « [palier] », T8) : requête média sur un palier hors de la table de
 *    scss/_variables.scss (chevauchement à 1024 ou 640 px exactement, anciens paliers 511/512/513). Compté par
 *    scripts/budget.js (famille « palier »). Requête de conteneur (`@container`) : mêmes chevauchements, et aucune
 *    largeur écrite en dur (la largeur d'une barre, d'une carte ou d'une grille vient de la table de conteneurs de
 *    scss/_variables.scss, avec sa raison, interpolée : `#{$bp-…}`).
 */
import stylelint from 'stylelint'

const { createPlugin, utils: { report, ruleMessages } } = stylelint

const FILTRE = 'azure/filtre-hors-filter'
const msgFiltre = ruleMessages(FILTRE, {
	rejected: (prop) => `« ${prop} » reçoit une variable de filtre ($filter-*) : seulement dans « filter: » (revue v2, T6)`,
})
const filtre = createPlugin(FILTRE, (actif) => (root, result) => {
	if (!actif) {
		return
	}
	root.walkDecls((decl) => {
		if (/\$filter-/.test(decl.value) && !/^(-webkit-)?filter$/.test(decl.prop) && !decl.prop.startsWith('$')) {
			report({ ruleName: FILTRE, result, node: decl, message: msgFiltre.rejected(decl.prop) })
		}
	})
})

const TACTILE = 'azure/tactile-px'
const msgTactile = ruleMessages(TACTILE, {
	rejected: (prop, value) => `[tactile] « ${prop}: ${value} » sur un contrôle : var(--default-clickable-area) ou max(…, var(--default-clickable-area)) (44 px au doigt, revue v2 T3)`,
})
// Contrôles visés (sélecteur de la règle ou d'un ancêtre) ; pas les icônes, avatars, pastilles.
const CONTROLE = /button|\.button-vue|input|select\b|textarea|__main-wrapper|action-item|menutoggle|__trigger/
// 24 px = minimum WCAG 2.5.8 (croix « retirer » de la charte) : permis. Les icônes, avatars et pastilles d'un
// contrôle (sujet de la règle) ne sont pas des cibles.
const PX = /(^|[^\w.-])(2[5-9]|3\d|4[0-3])px\b/
const ICONE = /(__icon|icon-vue|avatardiv|material-design-icon|\bsvg|\bimg)[^\s,>+~]*$/
function souris(node) {
	for (let p = node.parent; p; p = p.parent) {
		if (p.type === 'atrule' && p.name === 'media' && /hover:\s*hover/.test(p.params) && /pointer:\s*fine/.test(p.params)) {
			return true
		}
	}
	return false
}
function selecteurs(node) {
	const s = []
	for (let p = node.parent; p; p = p.parent) {
		if (p.type === 'rule') {
			s.push(p.selector)
		}
	}
	return s.join(' ')
}
const tactile = createPlugin(TACTILE, (actif) => (root, result) => {
	if (!actif) {
		return
	}
	root.walkDecls((decl) => {
		if (!/^(--button-size|height|min-height)$/.test(decl.prop) || !PX.test(decl.value) || /clickable-area/.test(decl.value)) {
			return
		}
		const sujet = decl.parent && decl.parent.type === 'rule' ? decl.parent.selector : ''
		if (souris(decl) || ICONE.test(sujet) || !(decl.prop === '--button-size' || CONTROLE.test(selecteurs(decl)))) {
			return
		}
		report({ ruleName: TACTILE, result, node: decl, message: msgTactile.rejected(decl.prop, decl.value), severity: 'warning' })
	})
})

const PALIER = 'azure/palier'
const msgPalier = ruleMessages(PALIER, {
	rejected: (params) => `[palier] « @media ${params} » : paliers $bp-1023 / $bp-1024 (tiroir) et $bp-640 / $bp-640 + 1 (téléphone) seulement (scss/_variables.scss, revue v2 T8)`,
	conteneur: (params) => `[palier] « @container ${params} » : largeur en dur ; palier de conteneur de la table de scss/_variables.scss, interpolé (#{$bp-…})`,
	intervalle: (params) => `[palier] « @container ${params} » : syntaxe d'intervalle (width < N, width <= N, width > N) ; un couple max-width: N / min-width: N + 1 laisse un trou aux largeurs fractionnaires`,
})
// Largeur écrite en dur dans une requête de conteneur (nombre suivi d'une unité de longueur, hors interpolation #{…}).
const LARGEUR_EN_DUR = /(^|[^\w$#{-])\d+(\.\d+)?(px|em|rem|ch|ex|lh|vw|vh|vi|vb|vmin|vmax|cq[iwbh]|cqmin|cqmax)\b/
// Valeur d'un palier : variable Sass, interpolée (obligatoire dans un @container) ou non, ou valeur en dur.
const P1024 = String.raw`(?:\$bp-1024\b|#\{\s*\$bp-1024\s*\}|1024px)`
const P640 = String.raw`(?:\$bp-640\b(?!\s*\+)|#\{\s*\$bp-640\s*\}|640px)`
// Chevauchements (largeur ≤ 1024 et largeur ≥ 640 : les deux mises en page à 1024 / 640 px exactement), en syntaxe
// min-/max-width comme en syntaxe d'intervalle, et anciens paliers de la 1.x (511, 512, 513).
// Aussi : les mêmes paliers écrits en dur, et une taille « au doigt » bornée à la largeur du téléphone
// ((pointer: coarse) and (max-width: …)) : au doigt, la taille suit le pointeur, tablette comprise.
const PALIER_FAUX = new RegExp([
	String.raw`max-width:\s*${P1024}`,
	String.raw`width\s*<=\s*${P1024}`,
	String.raw`${P1024}\s*>=\s*width`,
	String.raw`min-width:\s*${P640}`,
	String.raw`width\s*>=\s*${P640}`,
	String.raw`${P640}\s*<=\s*width`,
	String.raw`\$bp-51[123]\b`,
	String.raw`\b51[123]px\b`,
	String.raw`pointer:\s*coarse\)\s*and\s*\((max-width|width\s*<)`,
].join('|'))
// Requête de conteneur en min-width / max-width (au lieu de la syntaxe d'intervalle).
const CONTENEUR_MIN_MAX = /\((min|max)-width\s*:/
const palier = createPlugin(PALIER, (actif) => (root, result) => {
	if (!actif) {
		return
	}
	root.walkAtRules(/^(media|container)$/, (at) => {
		if (PALIER_FAUX.test(at.params)) {
			report({ ruleName: PALIER, result, node: at, message: msgPalier.rejected(at.params), severity: 'warning' })
		} else if (at.name === 'container' && LARGEUR_EN_DUR.test(at.params)) {
			report({ ruleName: PALIER, result, node: at, message: msgPalier.conteneur(at.params), severity: 'warning' })
		} else if (at.name === 'container' && CONTENEUR_MIN_MAX.test(at.params)) {
			report({ ruleName: PALIER, result, node: at, message: msgPalier.intervalle(at.params), severity: 'warning' })
		}
	})
})

export default [filtre, tactile, palier]
