<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Service;

use OCP\Defaults;
use OCP\IConfig;
use OCP\IURLGenerator;
use OCP\L10N\IFactory;

/**
 * Titre des pages invité montées par Vue, connu du serveur avant le montage.
 *
 * Avant que Vue ne monte la connexion, le lien protégé ou le flux de connexion, leur point de montage est vide : la
 * page réserve la place du titre à venir (scss/login/_login.scss, $montage-titre). Pour que cette place ait EXACTEMENT
 * la hauteur du titre monté, quel que soit son nombre de lignes, le serveur donne son texte : la même chaîne de core,
 * traduite dans la même langue (IFactory, comme les traductions envoyées au navigateur), avec le même nom d'instance
 * (Defaults::getName(), qui est OC.theme.name côté navigateur). La feuille de la route « titre.css » la pose dans
 * --az-titre-montage ; une réserve invisible l'affiche avec l'affiche du titre. Si le texte manquait ou différait, la
 * page retomberait sur la réservation de deux lignes (pas de casse).
 */
class TitreMontage {
	/** Formulaire de connexion (core, LoginForm.vue). */
	public const CONNEXION = 'connexion';
	/** Formulaire de connexion masqué (config.php « hide_login_form ») : pas de titre une fois monté. */
	public const SANS_TITRE = 'sans-titre';
	/** Lien protégé par mot de passe (core, PublicShareAuth.vue). */
	public const PARTAGE = 'partage';
	/** Flux de connexion v2 (core, LoginFlowAuth / LoginFlowGrant / LoginFlowDone). */
	public const FLUX_AUTH = 'flux-auth';
	public const FLUX_GRANT = 'flux-grant';
	public const FLUX_DONE = 'flux-done';

	/** Chaînes de core, telles que les vues les passent à t(). */
	private const CHAINES = [
		self::CONNEXION => 'Log in to {productName}',
		self::PARTAGE => 'This share is password-protected',
		self::FLUX_AUTH => 'Connect to your account',
		self::FLUX_GRANT => 'Account access',
		self::FLUX_DONE => 'Account connected',
	];

	public function __construct(
		private IFactory $l10nFactory,
		private Defaults $defaults,
		private IConfig $config,
		private IURLGenerator $urlGenerator,
	) {
	}

	/**
	 * Page de la réservation pour une réponse de Nextcloud, ou null (page non montée par Vue, ou inconnue).
	 *
	 * @param string $template Gabarit rendu (TemplateResponse::getTemplateName()).
	 * @param string $path Chemin de la requête (IRequest::getPathInfo()).
	 * @param string $method Méthode HTTP.
	 */
	public function page(string $template, string $path, string $method): ?string {
		if ($template === 'publicshareauth') {
			return self::PARTAGE;
		}
		if ($template !== 'loginflow') {
			return null;
		}
		return match (true) {
			$method === 'GET' && preg_match('#^/login/v2/flow(?:/[^/]+)?$#', $path) === 1 => self::FLUX_AUTH,
			$method === 'GET' && $path === '/login/v2/grant' => self::FLUX_GRANT,
			$method === 'POST' && $path === '/login/v2/grant' => self::FLUX_DONE,
			default => null,
		};
	}

	/** Page de la réservation de la connexion : son titre, ou aucun si le formulaire est masqué. */
	public function pageConnexion(): string {
		return $this->config->getSystemValueBool('hide_login_form', false) ? self::SANS_TITRE : self::CONNEXION;
	}

	/** Texte du titre monté, ou null. */
	public function texte(string $page): ?string {
		if (!isset(self::CHAINES[$page])) {
			return null;
		}
		$texte = $this->l10nFactory->get('core')->t(self::CHAINES[$page]);
		return str_replace('{productName}', $this->defaults->getName(), $texte);
	}

	/** Feuille de la page (variables de la réservation), ou null pour une page inconnue. */
	public function css(string $page): ?string {
		if ($page === self::SANS_TITRE) {
			return 'body#body-login{--az-montage-lignes:0;--az-montage-remonte:var(--az-logo-marge)}';
		}
		$texte = $this->texte($page);
		return $texte === null ? null : 'body#body-login{--az-titre-montage:' . self::chaineCss($texte) . ';--az-montage-lignes:0}';
	}

	/**
	 * Adresse de la feuille de la page, avec l'empreinte de son contenu (cache), ou null pour une page inconnue.
	 */
	public function adresse(string $page): ?string {
		$css = $this->css($page);
		if ($css === null) {
			return null;
		}
		$adresse = $this->urlGenerator->linkToRoute('azure_theme.titre.css', ['page' => $page, 'v' => substr(hash('sha256', $css), 0, 12)]);
		return $adresse === '' ? null : $adresse;
	}

	/**
	 * Chaîne CSS sûre : entre guillemets, tout caractère ASCII autre qu'une lettre, un chiffre ou une espace est écrit
	 * par son échappement hexadécimal à six chiffres (guillemets, antislash, retours à la ligne, « < » de « </style> »,
	 * point-virgule, accolades…) ; NUL devient U+FFFD (interdit en CSS) ; une suite d'octets qui n'est pas de l'UTF-8 est
	 * remplacée par « ? » (mb_scrub), échappé lui aussi. Les caractères non ASCII restent tels quels (feuille en UTF-8).
	 */
	public static function chaineCss(string $texte): string {
		$texte = mb_scrub($texte, 'UTF-8');
		$sortie = '';
		foreach (mb_str_split($texte, 1, 'UTF-8') as $c) {
			if ($c === "\0") {
				$sortie .= '\\00FFFD';
			} elseif (strlen($c) === 1 && preg_match('/^[A-Za-z0-9 ]$/', $c) !== 1) {
				$sortie .= sprintf('\\%06X', ord($c));
			} else {
				$sortie .= $c;
			}
		}
		return '"' . $sortie . '"';
	}
}
