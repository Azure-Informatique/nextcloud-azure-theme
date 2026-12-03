/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { recommended } from '@nextcloud/eslint-config'

export default [
	{
		// js/azure-has.js is written by scripts/lower-has.js from src/azure-has.js (checked there); js/page/
		// is the old webpack bundle of the removed overview page, left by earlier builds. The other files
		// in js/ are hand-written and are checked.
		ignores: ['js/azure-has.js', 'js/page/**', 'css/**', 'l10n/**', 'vendor/**', 'build/**', 'node_modules/**'],
	},
	...recommended,
	{
		// The Nextcloud preset ignores all of js/ (usually build output); here only js/azure-has.js is built.
		ignores: ['!js/', 'js/azure-has.js', 'js/page/'],
	},
	{
		rules: {
			'jsdoc/require-jsdoc': 'off',
			'jsdoc/require-param-description': 'off',
			'jsdoc/require-param-type': 'off',
			'jsdoc/check-param-names': 'off',
			'jsdoc/no-undefined-types': 'off',
			'jsdoc/require-property-description': 'off',
		},
	},
	{
		// Plain browser scripts loaded by Nextcloud with Util::addScript, not modules.
		files: ['js/*.js', 'src/azure-has.js'],
		languageOptions: {
			sourceType: 'script',
			globals: {
				OC: 'readonly',
				t: 'readonly',
			},
		},
	},
	{
		files: ['scripts/**/*.js'],
		languageOptions: {
			sourceType: 'commonjs',
			globals: {
				__dirname: 'readonly',
				module: 'writable',
				process: 'readonly',
				require: 'readonly',
			},
		},
		rules: {
			'no-console': 'off',
		},
	},
]
