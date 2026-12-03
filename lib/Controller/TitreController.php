<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Controller;

use OCA\AzureTheme\Service\TitreMontage;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\IRequest;

/**
 * Feuille des pages invité montées par Vue : le titre à venir, pour réserver sa place avant le montage
 * (Service\TitreMontage). Publique (pages sans session) ; l'adresse porte l'empreinte du contenu (paramètre v) :
 * mise en cache longue sans risque.
 */
class TitreController extends Controller {
	public function __construct(
		string $appName,
		IRequest $request,
		private TitreMontage $titre,
	) {
		parent::__construct($appName, $request);
	}

	#[PublicPage]
	#[NoCSRFRequired]
	public function css(string $page = ''): DataDisplayResponse {
		$css = $this->titre->css($page);
		$response = new DataDisplayResponse($css ?? '', $css === null ? Http::STATUS_NOT_FOUND : Http::STATUS_OK, ['Content-Type' => 'text/css; charset=utf-8']);
		if ($css !== null) {
			$response->cacheFor(31536000);
		}
		return $response;
	}
}
