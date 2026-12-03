<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Deux réglages, l'ancienne adresse de l'app redirigée vers ses réglages et la feuille du titre des pages
// invité : l'app n'a plus de page (ni d'entrée dans le menu des applications) et un seul cadre.
return [
	'routes' => [
		// Ancienne page de présentation (1.x) : redirection vers Paramètres personnels > Apparence et accessibilité.
		['name' => 'redirect#appearance', 'url' => '/', 'verb' => 'GET'],
		// Pages invité montées par Vue : le titre à venir (réservation de sa place avant le montage).
		['name' => 'titre#css', 'url' => '/titre.css', 'verb' => 'GET'],
		['name' => 'theme_settings#setVariant', 'url' => '/variant', 'verb' => 'PUT'],
		// Admin only: the Azure look on the login page, for the whole instance.
		['name' => 'theme_settings#setLoginStyle', 'url' => '/login-style', 'verb' => 'PUT'],
	],
];
