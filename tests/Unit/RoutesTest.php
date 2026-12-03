<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Les adresses de l'app : deux réglages, l'ancienne adresse de l'app (redirigée vers ses réglages) et la feuille
 * du titre des pages invité (publique, lecture seule : Service\TitreMontage).
 * Ni page de présentation (l'app n'a plus d'entrée dans le menu des applications), ni choix du cadre
 * (un seul cadre), ni état pour une page.
 */
final class RoutesTest extends TestCase {
	public function testOnlyTheSettingsRoutesTheRedirectAndTheTitleSheet(): void {
		$routes = require __DIR__ . '/../../appinfo/routes.php';
		self::assertSame(['routes'], array_keys($routes));
		$found = array_map(static fn (array $route): string => $route['verb'] . ' ' . $route['url'] . ' → ' . $route['name'], $routes['routes']);
		self::assertSame([
			'GET / → redirect#appearance',
			'GET /titre.css → titre#css',
			'PUT /variant → theme_settings#setVariant',
			'PUT /login-style → theme_settings#setLoginStyle',
		], $found);
	}

	public function testEveryRouteHasItsControllerMethod(): void {
		$routes = require __DIR__ . '/../../appinfo/routes.php';
		foreach ($routes['routes'] as $route) {
			[$controller, $method] = explode('#', $route['name']);
			$class = 'OCA\\AzureTheme\\Controller\\' . str_replace('_', '', ucwords($controller, '_')) . 'Controller';
			self::assertTrue(method_exists($class, $method), $route['name']);
		}
	}

	public function testNoNavigationEntry(): void {
		$info = simplexml_load_file(__DIR__ . '/../../appinfo/info.xml');
		self::assertNotFalse($info);
		self::assertSame([], $info->xpath('/info/navigations') ?: []);
		self::assertFileDoesNotExist(__DIR__ . '/../../lib/Controller/PageController.php');
		self::assertFileDoesNotExist(__DIR__ . '/../../templates/main.php');
	}
}
