<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Settings;

use OCA\AzureTheme\Service\LoginStyle;
use OCA\AzureTheme\Settings\Personal;
use OCA\AzureTheme\ThemeConfig;
use OCP\Config\IUserConfig;
use OCP\IGroupManager;
use OCP\IUser;
use OCP\IUserSession;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class PersonalTest extends TestCase {
	public static function switches(): array {
		return [[true, true], [true, false], [false, true], [false, false]];
	}

	#[DataProvider('switches')]
	public function testPassesTheVariantTheLoginSwitchAndTheAdminFlag(bool $isAdmin, bool $loginStyle): void {
		$user = $this->createStub(IUser::class);
		$user->method('getUID')->willReturn('alice');
		$session = $this->createStub(IUserSession::class);
		$session->method('getUser')->willReturn($user);
		$userConfig = $this->createStub(IUserConfig::class);
		$userConfig->method('getValueString')->willReturnCallback(
			static fn (string $uid, string $app, string $key, string $fallback = ''): string => match ($key) {
				ThemeConfig::CONFIG_KEY_VARIANT => 'dark',
				// Préférence d'une version antérieure, restée en base : jamais lue.
				'cadre' => 'papier',
				default => $fallback,
			},
		);
		$groups = $this->createStub(IGroupManager::class);
		$groups->method('isAdmin')->willReturn($isAdmin);
		$login = $this->createStub(LoginStyle::class);
		$login->method('isEnabled')->willReturn($loginStyle);

		$params = (new Personal($session, $userConfig, $groups, $login))->getForm()->getParams();

		// Rien d'autre : ni cadre, ni entrée du menu des applications.
		self::assertSame([
			'variant' => 'dark',
			'lastVariant' => ThemeConfig::DEFAULT_LAST_VARIANT,
			'isAdmin' => $isAdmin,
			'loginStyleEnabled' => $loginStyle,
		], $params);
	}

	public function testWithoutAccountTheThemeShowsAsOff(): void {
		$session = $this->createStub(IUserSession::class);
		$session->method('getUser')->willReturn(null);

		$params = (new Personal($session, $this->createStub(IUserConfig::class), $this->createStub(IGroupManager::class), $this->createStub(LoginStyle::class)))->getForm()->getParams();

		self::assertSame(ThemeConfig::VARIANT_OFF, $params['variant']);
		self::assertFalse($params['isAdmin']);
	}
}
