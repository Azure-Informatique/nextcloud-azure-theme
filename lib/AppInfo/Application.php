<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\AppInfo;

use OCA\AzureTheme\Listener\BeforeLoginTemplateRenderedListener;
use OCA\AzureTheme\Listener\BeforeTemplateRenderedListener;
use OCA\AzureTheme\UserMigration\VariantMigrator;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\AppFramework\Http\Events\BeforeLoginTemplateRenderedEvent;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;

class Application extends App implements IBootstrap {
	public const APP_ID = 'azure_theme';

	public function __construct() {
		parent::__construct(self::APP_ID);
	}

	public function register(IRegistrationContext $context): void {
		$context->registerEventListener(
			BeforeTemplateRenderedEvent::class,
			BeforeTemplateRenderedListener::class,
		);
		$context->registerEventListener(
			BeforeLoginTemplateRenderedEvent::class,
			BeforeLoginTemplateRenderedListener::class,
		);
		$context->registerUserMigrator(VariantMigrator::class);
	}

	/**
	 * Rien à faire au démarrage : l'app n'a ni page ni entrée dans le menu des applications. Ses réglages
	 * sont dans Paramètres personnels > Apparence et accessibilité (Settings\Personal) ; son ancienne
	 * adresse y redirige (Controller\RedirectController).
	 */
	public function boot(IBootContext $context): void {
	}
}
