<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Controller;

use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\RedirectResponse;
use OCP\IRequest;
use OCP\IURLGenerator;

/**
 * Ancienne adresse de l'app (/apps/azure_theme/) : jusqu'à la 1.1.x, l'entrée « Thème Azure » du menu
 * des applications y menait vers une page de présentation. L'entrée et la page n'existent plus ; les
 * favoris et habitudes arrivent sur les réglages du thème (Paramètres personnels > Apparence et
 * accessibilité) au lieu d'une page d'erreur. Simple redirection : aucun gabarit, aucune donnée lue.
 */
class RedirectController extends Controller {
	public function __construct(
		string $appName,
		IRequest $request,
		private IURLGenerator $urlGenerator,
	) {
		parent::__construct($appName, $request);
	}

	/**
	 * Lien suivi depuis un favori ou une autre page : pas de jeton CSRF possible, et la réponse ne
	 * modifie rien. Réservé aux comptes connectés (pas de #[PublicPage]) : sans session, Nextcloud
	 * renvoie d'abord vers la connexion.
	 */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	public function appearance(): RedirectResponse {
		return new RedirectResponse($this->urlGenerator->linkToRoute('settings.PersonalSettings.index', ['section' => 'theming']));
	}
}
