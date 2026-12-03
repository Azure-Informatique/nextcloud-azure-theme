<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Controller;

use OCA\AzureTheme\Controller\RedirectController;
use OCA\AzureTheme\ThemeConfig;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\IRequest;
use OCP\IURLGenerator;
use PHPUnit\Framework\TestCase;

final class RedirectControllerTest extends TestCase {
	public function testOldAppPageRedirectsToTheAppearanceSettings(): void {
		$urls = $this->createMock(IURLGenerator::class);
		$urls->expects(self::once())->method('linkToRoute')
			->with('settings.PersonalSettings.index', ['section' => 'theming'])
			->willReturn('/settings/user/theming');

		$response = (new RedirectController(ThemeConfig::APP_ID, $this->createStub(IRequest::class), $urls))->appearance();

		self::assertSame('/settings/user/theming', $response->getRedirectURL());
		self::assertSame(Http::STATUS_SEE_OTHER, $response->getStatus());
	}

	/** Comptes connectés seulement (pas de page publique), tous les comptes, lien suivi sans jeton CSRF. */
	public function testAttributes(): void {
		$method = new \ReflectionMethod(RedirectController::class, 'appearance');
		$names = array_map(static fn (\ReflectionAttribute $a): string => $a->getName(), $method->getAttributes());
		sort($names);
		self::assertSame([NoAdminRequired::class, NoCSRFRequired::class], $names);
		self::assertNotContains(PublicPage::class, $names);
	}
}
