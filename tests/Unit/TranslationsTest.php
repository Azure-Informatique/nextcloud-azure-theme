<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Chaque texte traduisible de l'app (PHP, gabarits, scripts) a sa traduction française, identique
 * dans l10n/fr.json et l10n/fr.js : un réglage ajouté sans traduction s'afficherait en anglais.
 */
final class TranslationsTest extends TestCase {
	private const ROOT = __DIR__ . '/../..';

	/**
	 * @return list<string>
	 */
	private static function sources(): array {
		$files = [...(glob(self::ROOT . '/templates/*.php') ?: []), self::ROOT . '/js/azure-state.js'];
		$iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(self::ROOT . '/lib', \FilesystemIterator::SKIP_DOTS));
		foreach ($iterator as $file) {
			if ($file instanceof \SplFileInfo && $file->getExtension() === 'php') {
				$files[] = $file->getPathname();
			}
		}
		return $files;
	}

	public function testEveryStringHasAFrenchTranslation(): void {
		$json = json_decode((string)file_get_contents(self::ROOT . '/l10n/fr.json'), true, 512, JSON_THROW_ON_ERROR);
		$js = (string)file_get_contents(self::ROOT . '/l10n/fr.js');
		$found = 0;
		foreach (self::sources() as $file) {
			preg_match_all('/(?:->t\(|\bt\(\s*[\'"]azure_theme[\'"]\s*,\s*)([\'"])((?:\\\\.|(?!\1).)*)\1/', (string)file_get_contents($file), $matches);
			foreach ($matches[2] as $key) {
				$key = str_replace("\\'", "'", $key);
				$found++;
				self::assertArrayHasKey($key, $json['translations'], basename($file) . ' : « ' . $key . ' » sans traduction');
				self::assertStringContainsString(
					json_encode($key, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . ': ' . json_encode($json['translations'][$key], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
					$js,
					'fr.js diffère de fr.json pour « ' . $key . ' »',
				);
			}
		}
		// Garde-fou : le relevé trouve bien les textes (réglages, messages, migration des données).
		self::assertGreaterThan(20, $found);
		self::assertArrayHasKey('Use Azure look on the login page', $json['translations']);
	}

	/**
	 * Aucune traduction orpheline : chaque texte de l10n/fr.json est encore employé par l'app (une page,
	 * un réglage ou un message retirés emportent leurs traductions), et fr.js a les mêmes textes.
	 */
	public function testNoOrphanTranslation(): void {
		$json = json_decode((string)file_get_contents(self::ROOT . '/l10n/fr.json'), true, 512, JSON_THROW_ON_ERROR);
		$used = [];
		foreach (self::sources() as $file) {
			preg_match_all('/(?:->t\(|\bt\(\s*[\'"]azure_theme[\'"]\s*,\s*)([\'"])((?:\\\\.|(?!\1).)*)\1/', (string)file_get_contents($file), $matches);
			foreach ($matches[2] as $key) {
				$used[str_replace("\\'", "'", $key)] = true;
			}
		}
		$orphans = array_values(array_diff(array_keys($json['translations']), array_keys($used)));
		self::assertSame([], $orphans, 'Traductions sans texte dans l\'app');

		$js = (string)file_get_contents(self::ROOT . '/l10n/fr.js');
		self::assertSame(1, preg_match('/OC\.L10N\.register\(\s*"azure_theme",\s*(\{.*\}),\s*"[^"]*"\s*\);/s', $js, $m));
		$jsKeys = array_keys(json_decode($m[1], true, 512, JSON_THROW_ON_ERROR));
		self::assertSame(array_keys($json['translations']), $jsKeys, 'fr.js et fr.json n\'ont pas les mêmes textes');
	}
}
