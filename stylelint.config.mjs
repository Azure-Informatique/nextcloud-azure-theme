/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// A theme overrides Nextcloud's own styles, so !important, IDs and deep selectors
// are part of the job. These rules start mild; tighten them as the SCSS is cleaned up.

// Règles de valeurs (docs/charte.md, section « Jetons ») : rayons, tailles de texte, graisses,
// espacements et transitions passent par les jetons de scss/jetons/. Elles sont en avertissement :
// l'existant en compte des centaines, que les lots de la 2.0.0 résorbent. `npm run stylelint` ne
// montre que les erreurs ; `npm run stylelint:valeurs` montre les avertissements ; scripts/budget.js
// les compte par famille (préfixe « [famille] » du message) et fait échouer la compilation si un
// compte augmente.
const famille = (prop) => {
	if (/radius/.test(prop)) {
		return 'rayon'
	}
	if (prop === 'font-size') {
		return 'taille'
	}
	if (prop === 'font-weight') {
		return 'graisse'
	}
	if (/^transition/.test(prop)) {
		return 'transition'
	}
	return 'espacement'
}
const message = (prop, value) => `[${famille(prop)}] « ${prop}: ${value} » : utiliser un jeton (scss/jetons/, docs/charte.md)`
// Grille de 4 px : toute longueur entière en px qui n'en est pas un multiple, sauf 1 et 2 px
// (filets, décalages d'un anneau), de 3 à 99 px.
const horsGrille = Array.from({ length: 97 }, (_, i) => i + 3).filter((n) => n % 4 !== 0)
const espacementHorsGrille = new RegExp(`(^|[^\\d.-])-?(${horsGrille.join('|')})px\\b`)
const valeurs = {
	'declaration-property-value-disallowed-list': [{
		'/^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/': [/\d(px|rem|em)\b/],
		'font-size': [/\d(px|rem|em)\b/],
		'font-weight': [/^\d+/, /^(bold|bolder|lighter)$/],
		'/^(gap|row-gap|column-gap|padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$/': [espacementHorsGrille],
	}, { severity: 'warning', message }],
	'declaration-property-value-allowed-list': [{
		transition: ['none', /transition-douce\(/, /var\(--az-transition\)/],
	}, { severity: 'warning', message }],
}

import azure from './scripts/stylelint-azure.mjs'

export default {
	extends: '@nextcloud/stylelint-config',
	plugins: azure,
	ignoreFiles: ['css/**', 'build/**', 'node_modules/**', 'js/**'],
	rules: {
		'selector-class-pattern': null,
		'selector-id-pattern': null,
		'declaration-no-important': null,
		'no-descending-specificity': null,
		'no-duplicate-selectors': true,
	},
	overrides: [
		{
			// Colours belong only in the theme variables.
			files: ['scss/**/*.scss'],
			rules: {
				'color-no-hex': true,
				...valeurs,
				// Règles propres au thème (scripts/stylelint-azure.mjs) : filtre écrit comme couleur (erreur, T6) ;
				// hauteur de contrôle en px qui échappe aux 44 px au doigt (avertissement « [tactile] », T3).
				'azure/filtre-hors-filter': true,
				'azure/tactile-px': [true, { severity: 'warning' }],
				'azure/palier': [true, { severity: 'warning' }],
			},
		},
		{
			// Les jetons sont le seul endroit où couleurs et valeurs s'écrivent en clair.
			files: ['scss/_themes.scss', 'scss/_variables.scss', 'scss/_palette.scss', 'scss/_fonts.scss', 'scss/jetons/**/*.scss'],
			rules: {
				'color-no-hex': null,
				'declaration-property-value-disallowed-list': null,
				'declaration-property-value-allowed-list': null,
			},
		},
	],
}
