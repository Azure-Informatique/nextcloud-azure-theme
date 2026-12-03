<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Migration;

use OCA\AzureTheme\ThemeConfig;
use OCP\Config\IUserConfig;
use OCP\IAppConfig;
use OCP\Migration\IOutput;
use OCP\Migration\IRepairStep;

/**
 * Étape de mise à jour (appinfo/info.xml, post-migration) : efface les réglages qui n'existent plus,
 * l'entrée du menu des applications de la 1.x et le choix du cadre des versions de test de la 2.0
 * (ThemeConfig::OBSOLETE_*). Ils ne sont plus lus nulle part : cette étape ne fait que nettoyer.
 * Sans effet quand ils sont absents (installation neuve, mise à jour déjà faite) ; jamais les réglages
 * en usage (variante de chaque compte, page de connexion) ni ceux de Nextcloud pour l'app.
 */
class RemoveObsoleteSettings implements IRepairStep {
	public function __construct(
		private IAppConfig $appConfig,
		private IUserConfig $userConfig,
	) {
	}

	public function getName(): string {
		return 'Remove obsolete Azure theme settings (app menu entry, frame)';
	}

	public function run(IOutput $output): void {
		foreach (ThemeConfig::OBSOLETE_APP_CONFIG_KEYS as $key) {
			$this->appConfig->deleteKey(ThemeConfig::APP_ID, $key);
		}
		// Une seule requête par clé, pour tous les comptes à la fois.
		foreach (ThemeConfig::OBSOLETE_USER_CONFIG_KEYS as $key) {
			$this->userConfig->deleteKey(ThemeConfig::APP_ID, $key);
		}
		$output->info('Obsolete Azure theme settings removed.');
	}
}
