<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Listener;

use OCA\AzureTheme\Service\CoreTheming;
use OCA\AzureTheme\Service\LoginStyle;
use OCA\AzureTheme\Service\PageAssets;
use OCA\AzureTheme\Service\TitreMontage;
use OCP\AppFramework\Http\Events\BeforeLoginTemplateRenderedEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;

/**
 * @template-implements IEventListener<Event>
 */
class BeforeLoginTemplateRenderedListener implements IEventListener {
	public function __construct(
		private LoginStyle $loginStyle,
		private PageAssets $assets,
		private CoreTheming $coreTheming,
		private TitreMontage $titre,
	) {
	}

	public function handle(Event $event): void {
		if (!($event instanceof BeforeLoginTemplateRenderedEvent)) {
			return;
		}
		// Un administrateur peut désactiver l'apparence Azure de la page de connexion pour toute l'instance.
		if (!$this->loginStyle->isEnabled()) {
			return;
		}
		// Contraste élevé imposé (config.php « enforce_theme ») : l'habillage s'efface, comme pour un appareil
		// qui demande plus de contraste (@media prefers-contrast dans la feuille).
		$enforced = $this->coreTheming->enforcedTheme();
		if ($enforced !== '' && $this->coreTheming->usesHighContrast([$enforced])) {
			return;
		}

		$this->assets->addStyle('azure-login', true);
		// Logo choisi dans Theming : papier constant derrière lui (voir LoginStyle::logoStylesheet()).
		$logo = $this->loginStyle->logoStylesheet();
		if ($logo !== null) {
			$this->assets->addStyle($logo);
		}
		// Titre du formulaire, pour réserver sa place exacte avant le montage de Vue (Service\TitreMontage).
		$adresse = $this->titre->adresse($this->titre->pageConnexion());
		if ($adresse !== null) {
			$this->assets->addStylesheetUrl($adresse);
		}
	}
}
