<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Service;

use OCA\AzureTheme\Service\LoginStyle;
use OCA\AzureTheme\ThemeConfig;
use OCP\Exceptions\AppConfigTypeConflictException;
use OCP\IAppConfig;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class LoginStyleTest extends TestCase {
	private function appConfigReturning(string $stored): IAppConfig {
		$appConfig = $this->createStub(IAppConfig::class);
		$appConfig->method('getValueString')->willReturnCallback(
			static fn (string $app, string $key, string $default): string => $stored === '' ? $default : $stored,
		);
		return $appConfig;
	}

	public static function storedValues(): array {
		return [
			'not set yet' => ['', true],
			'yes' => ['yes', true],
			'no' => ['no', false],
			'mistyped value stays on' => ['off', true],
		];
	}

	#[DataProvider('storedValues')]
	public function testIsEnabled(string $stored, bool $expected): void {
		self::assertSame($expected, (new LoginStyle($this->appConfigReturning($stored)))->isEnabled());
	}

	public function testDefaultsToOn(): void {
		$appConfig = $this->createMock(IAppConfig::class);
		$appConfig->expects(self::once())->method('getValueString')
			->with(ThemeConfig::APP_ID, ThemeConfig::APP_CONFIG_KEY_LOGIN_STYLE, ThemeConfig::LOGIN_STYLE_ON)
			->willReturnArgument(2);

		self::assertTrue((new LoginStyle($appConfig))->isEnabled());
	}

	public static function savedValues(): array {
		return [[true, 'yes'], [false, 'no']];
	}

	#[DataProvider('savedValues')]
	public function testSetEnabled(bool $enabled, string $expected): void {
		$appConfig = $this->createMock(IAppConfig::class);
		$appConfig->expects(self::once())->method('setValueString')
			->with(ThemeConfig::APP_ID, ThemeConfig::APP_CONFIG_KEY_LOGIN_STYLE, $expected)
			->willReturn(true);

		(new LoginStyle($appConfig))->setEnabled($enabled);
	}

	/** @param array<string, string> $theming Valeurs de l'app theming (logoMime, background_color). */
	private function theming(array $theming): LoginStyle {
		$appConfig = $this->createStub(IAppConfig::class);
		$appConfig->method('getValueString')->willReturnCallback(
			static fn (string $app, string $key, string $default = ''): string => $app === ThemeConfig::THEMING_APP_ID ? ($theming[$key] ?? $default) : $default,
		);
		return new LoginStyle($appConfig);
	}

	public static function logos(): array {
		return [
			'aucun logo personnalisé' => [[], null],
			'image de fond seule (backgroundColor)' => [['logoMime' => 'backgroundColor'], null],
			'logo, couleur de fond par défaut de Nextcloud' => [['logoMime' => 'image/svg+xml'], LoginStyle::LOGO_STYLESHEET_DARK],
			'logo, fond foncé #00679e' => [['logoMime' => 'image/png', 'background_color' => '#00679e'], LoginStyle::LOGO_STYLESHEET_DARK],
			'logo, fond clair #ffffff' => [['logoMime' => 'image/png', 'background_color' => '#ffffff'], LoginStyle::LOGO_STYLESHEET_LIGHT],
			'logo, fond clair court #FFF' => [['logoMime' => 'image/png', 'background_color' => '#FFF'], LoginStyle::LOGO_STYLESHEET_LIGHT],
			'logo, ancien bleu #0082c9 (blanc à 4,3:1 : texte noir chez Nextcloud)' => [['logoMime' => 'image/png', 'background_color' => '#0082c9'], LoginStyle::LOGO_STYLESHEET_LIGHT],
			'logo, couleur invalide' => [['logoMime' => 'image/png', 'background_color' => 'red'], LoginStyle::LOGO_STYLESHEET_DARK],
		];
	}

	/** @param array<string, string> $theming */
	#[DataProvider('logos')]
	public function testLogoStylesheet(array $theming, ?string $expected): void {
		self::assertSame($expected, $this->theming($theming)->logoStylesheet());
	}

	public function testLogoStylesheetIgnoresUnreadableConfig(): void {
		$appConfig = $this->createStub(IAppConfig::class);
		$appConfig->method('getValueString')->willThrowException(new AppConfigTypeConflictException('conflit'));
		self::assertNull((new LoginStyle($appConfig))->logoStylesheet());
	}
}
