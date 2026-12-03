<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Migration;

use OCA\AzureTheme\Migration\RemoveObsoleteSettings;
use OCA\AzureTheme\ThemeConfig;
use OCP\Config\IUserConfig;
use OCP\IAppConfig;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

final class RemoveObsoleteSettingsTest extends TestCase {
	public function testRemovesTheObsoleteKeysAndNothingElse(): void {
		$appKeys = [];
		$appConfig = $this->createMock(IAppConfig::class);
		$appConfig->method('deleteKey')->willReturnCallback(static function (string $app, string $key) use (&$appKeys): void {
			$appKeys[] = $app . '/' . $key;
		});
		// Jamais toute l'app : ses autres réglages (page de connexion) et ceux de Nextcloud (version installée) restent.
		$appConfig->expects(self::never())->method('deleteApp');
		$userKeys = [];
		$userConfig = $this->createMock(IUserConfig::class);
		$userConfig->method('deleteKey')->willReturnCallback(static function (string $app, string $key) use (&$userKeys): void {
			$userKeys[] = $app . '/' . $key;
		});
		$userConfig->expects(self::never())->method('deleteApp');
		$userConfig->expects(self::never())->method('deleteUserConfig');

		(new RemoveObsoleteSettings($appConfig, $userConfig))->run($this->createStub(IOutput::class));

		self::assertSame(['azure_theme/app_menu', 'azure_theme/cadre_default', 'azure_theme/cadre_enforced'], $appKeys);
		self::assertSame(['azure_theme/cadre'], $userKeys);
	}

	public function testTheSettingsInUseAreNotObsolete(): void {
		foreach ([ThemeConfig::CONFIG_KEY_VARIANT, ThemeConfig::CONFIG_KEY_LAST_VARIANT] as $key) {
			self::assertNotContains($key, ThemeConfig::OBSOLETE_USER_CONFIG_KEYS);
		}
		self::assertNotContains(ThemeConfig::APP_CONFIG_KEY_LOGIN_STYLE, ThemeConfig::OBSOLETE_APP_CONFIG_KEYS);
	}

	public function testIsDeclaredAsAnUpgradeStep(): void {
		$info = simplexml_load_file(__DIR__ . '/../../../appinfo/info.xml');
		self::assertNotFalse($info);
		self::assertSame([RemoveObsoleteSettings::class], array_map('strval', $info->xpath('/info/repair-steps/post-migration/step') ?: []));
	}

	public function testHasAName(): void {
		self::assertNotSame('', (new RemoveObsoleteSettings($this->createStub(IAppConfig::class), $this->createStub(IUserConfig::class)))->getName());
	}
}
