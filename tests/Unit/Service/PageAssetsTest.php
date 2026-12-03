<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Service;

use OCA\AzureTheme\Service\PageAssets;
use PHPUnit\Framework\TestCase;

/**
 * Feuilles vides (sans aucune règle) : jamais demandées au navigateur, une requête de moins à cascade égale.
 */
final class PageAssetsTest extends TestCase {
	private string $dir;

	protected function setUp(): void {
		$this->dir = sys_get_temp_dir() . '/azure-theme-assets-' . bin2hex(random_bytes(4));
		mkdir($this->dir);
		file_put_contents($this->dir . '/vide.css', '');
		file_put_contents($this->dir . '/saut.css', "\n");
		file_put_contents($this->dir . '/blancs.css', " \n\t ");
		file_put_contents($this->dir . '/regle.css', 'a{b:c}');
		file_put_contents($this->dir . '/courte.css', "\n" . 'p{m:0}');
	}

	protected function tearDown(): void {
		array_map('unlink', glob($this->dir . '/*') ?: []);
		rmdir($this->dir);
	}

	public function testEmptySheetsAreDetected(): void {
		self::assertTrue(PageAssets::isEmptySheet('vide', $this->dir));
		self::assertTrue(PageAssets::isEmptySheet('saut', $this->dir));
		self::assertTrue(PageAssets::isEmptySheet('blancs', $this->dir));
	}

	public function testSheetsWithRulesAreKept(): void {
		self::assertFalse(PageAssets::isEmptySheet('regle', $this->dir));
		self::assertFalse(PageAssets::isEmptySheet('courte', $this->dir));
	}

	public function testMissingSheetIsNotTreatedAsEmpty(): void {
		// Feuille absente : demandée comme avant (Nextcloud la signale), jamais escamotée en silence.
		self::assertFalse(PageAssets::isEmptySheet('absente', $this->dir));
	}
}
