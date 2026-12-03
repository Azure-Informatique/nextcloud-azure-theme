<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nexeno contributors
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Service;

use OCA\AzureTheme\ThemeConfig;
use OCP\Exceptions\AppConfigException;
use OCP\IAppConfig;

/**
 * The site-wide switch for the Azure look on the login page. It is one value for the whole instance,
 * because the login page is shown before anyone signs in. Admins can also set it with
 * `occ config:app:set azure_theme login_style --value=no`.
 */
class LoginStyle {
	public function __construct(
		private IAppConfig $appConfig,
	) {
	}

	/**
	 * Anything other than an explicit "no" counts as on, so a mistyped occ value never silently
	 * removes the styling admins expect.
	 */
	public function isEnabled(): bool {
		return $this->appConfig->getValueString(
			ThemeConfig::APP_ID,
			ThemeConfig::APP_CONFIG_KEY_LOGIN_STYLE,
			ThemeConfig::DEFAULT_LOGIN_STYLE,
		) !== ThemeConfig::LOGIN_STYLE_OFF;
	}

	/** Variantes des pages invité pour un logo choisi dans Theming (css/azure-login-logo-*.css). */
	public const LOGO_STYLESHEET_LIGHT = 'azure-login-logo-clair';
	public const LOGO_STYLESHEET_DARK = 'azure-login-logo-sombre';

	/**
	 * Feuille à charger après azure-login quand un logo de connexion est choisi dans Theming, ou null.
	 *
	 * Le haut des pages invité est un papier clair ou sombre selon le thème ; un logo personnalisé n'est jamais
	 * recoloré : posé tel quel, il disparaissait dans l'un des deux thèmes. Nextcloud dessine ce logo sur la couleur
	 * de fond de Theming et choisit d'après elle le texte posé dessus (noir si le blanc y fait moins de 4,5:1,
	 * Util::invertTextColor() de Theming) : l'administrateur a donc prévu son logo pour ce fond. Le papier en prend la
	 * clarté, le même dans les deux thèmes. Sans couleur de fond valide : celle de Nextcloud par défaut (#00679e,
	 * texte blanc), papier sombre.
	 */
	public function logoStylesheet(): ?string {
		try {
			$mime = $this->appConfig->getValueString(ThemeConfig::THEMING_APP_ID, 'logoMime', '');
			$background = $this->appConfig->getValueString(ThemeConfig::THEMING_APP_ID, 'background_color', '');
		} catch (AppConfigException) {
			return null;
		}
		// Même test que Theming (ImageManager::hasImage) : « backgroundColor » ne vaut que pour l'image de fond.
		if ($mime === '' || $mime === 'backgroundColor') {
			return null;
		}
		return self::isBright($background) ? self::LOGO_STYLESHEET_LIGHT : self::LOGO_STYLESHEET_DARK;
	}

	/**
	 * Vrai si le texte blanc fait moins de 4,5:1 sur cette couleur (#rgb ou #rrggbb), comme Theming.
	 */
	public static function isBright(string $color): bool {
		if (preg_match('/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $color, $m) !== 1) {
			return false;
		}
		$hex = strlen($m[1]) === 3 ? $m[1][0] . $m[1][0] . $m[1][1] . $m[1][1] . $m[1][2] . $m[1][2] : $m[1];
		$luminance = 0.0;
		foreach ([0.2126, 0.7152, 0.0722] as $i => $weight) {
			$c = (float)hexdec(substr($hex, $i * 2, 2)) / 255.0;
			$luminance += $weight * ($c <= 0.03928 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4);
		}
		return 1.05 / ($luminance + 0.05) < 4.5;
	}

	public function setEnabled(bool $enabled): void {
		$this->appConfig->setValueString(
			ThemeConfig::APP_ID,
			ThemeConfig::APP_CONFIG_KEY_LOGIN_STYLE,
			$enabled ? ThemeConfig::LOGIN_STYLE_ON : ThemeConfig::LOGIN_STYLE_OFF,
		);
	}
}
