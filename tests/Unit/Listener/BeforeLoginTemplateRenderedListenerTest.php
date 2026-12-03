<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Listener;

use OCA\AzureTheme\Listener\BeforeLoginTemplateRenderedListener;
use OCA\AzureTheme\Service\CoreTheming;
use OCA\AzureTheme\Service\LoginStyle;
use OCA\AzureTheme\Service\PageAssets;
use OCA\AzureTheme\Service\TitreMontage;
use OCP\AppFramework\Http\Events\BeforeLoginTemplateRenderedEvent;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IConfig;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class BeforeLoginTemplateRenderedListenerTest extends TestCase {
	/** @var list<string> */
	private array $styles = [];
	private ?string $adresseTitre = null;

	private function listener(bool $loginStyle = true, string $enforcedTheme = '', ?string $logoSheet = null): BeforeLoginTemplateRenderedListener {
		$config = $this->createStub(IConfig::class);
		$config->method('getSystemValueString')->willReturnMap([['enforce_theme', '', $enforcedTheme]]);
		$login = $this->createStub(LoginStyle::class);
		$login->method('isEnabled')->willReturn($loginStyle);
		$login->method('logoStylesheet')->willReturn($logoSheet);
		$assets = $this->createStub(PageAssets::class);
		$assets->method('addStyle')->willReturnCallback(function (string $name): void {
			$this->styles[] = $name;
		});
		$assets->method('addStylesheetUrl')->willReturnCallback(function (string $url): void {
			$this->styles[] = $url;
		});
		$titre = $this->createStub(TitreMontage::class);
		$titre->method('pageConnexion')->willReturn(TitreMontage::CONNEXION);
		$titre->method('adresse')->willReturn($this->adresseTitre);
		return new BeforeLoginTemplateRenderedListener($login, $assets, new CoreTheming($config), $titre);
	}

	private function event(): BeforeLoginTemplateRenderedEvent {
		return new BeforeLoginTemplateRenderedEvent(new TemplateResponse('core', 'login', [], TemplateResponse::RENDER_AS_GUEST));
	}

	public static function enforcedThemes(): array {
		return [[''], ['light'], ['dark'], ['default'], ['opendyslexic']];
	}

	#[DataProvider('enforcedThemes')]
	public function testLoginPageGetsTheAzureLook(string $enforced): void {
		$this->listener(true, $enforced)->handle($this->event());
		self::assertSame(['azure-login'], $this->styles);
	}

	public function testAdminSwitchTurnsTheLookOff(): void {
		$this->listener(false)->handle($this->event());
		self::assertSame([], $this->styles);
	}

	public function testCustomLogoAddsItsVariantAfterTheLoginSheet(): void {
		$this->listener(true, '', LoginStyle::LOGO_STYLESHEET_LIGHT)->handle($this->event());
		self::assertSame(['azure-login', 'azure-login-logo-clair'], $this->styles);
	}

	public function testCustomLogoVariantNeverWithoutTheLoginSheet(): void {
		$this->listener(false, '', LoginStyle::LOGO_STYLESHEET_DARK)->handle($this->event());
		$this->listener(true, 'dark-highcontrast', LoginStyle::LOGO_STYLESHEET_DARK)->handle($this->event());
		self::assertSame([], $this->styles);
	}

	public function testTitleSheetAfterTheLoginSheets(): void {
		$this->adresseTitre = '/apps/azure_theme/titre.css?page=connexion&v=abc';
		$this->listener(true, '', LoginStyle::LOGO_STYLESHEET_DARK)->handle($this->event());
		self::assertSame(['azure-login', 'azure-login-logo-sombre', '/apps/azure_theme/titre.css?page=connexion&v=abc'], $this->styles);
	}

	public static function highContrastThemes(): array {
		return [['light-highcontrast'], ['dark-highcontrast']];
	}

	#[DataProvider('highContrastThemes')]
	public function testEnforcedHighContrastKeepsNextcloudLook(string $enforced): void {
		$this->listener(true, $enforced)->handle($this->event());
		self::assertSame([], $this->styles);
	}
}
