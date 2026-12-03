<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Azure Informatique
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\AzureTheme\Tests\Unit\Service;

use OCA\AzureTheme\Service\TitreMontage;
use OCP\Defaults;
use OCP\IConfig;
use OCP\IL10N;
use OCP\IURLGenerator;
use OCP\L10N\IFactory;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class TitreMontageTest extends TestCase {
	/** @param array<string, string> $traductions */
	private function titre(string $nom = 'Nextcloud', array $traductions = [], bool $formulaireMasque = false): TitreMontage {
		$l10n = $this->createStub(IL10N::class);
		$l10n->method('t')->willReturnCallback(static fn (string $texte): string => $traductions[$texte] ?? $texte);
		$factory = $this->createStub(IFactory::class);
		$factory->method('get')->willReturn($l10n);
		$defaults = $this->createStub(Defaults::class);
		$defaults->method('getName')->willReturn($nom);
		$config = $this->createStub(IConfig::class);
		$config->method('getSystemValueBool')->willReturnMap([['hide_login_form', false, $formulaireMasque]]);
		$url = $this->createStub(IURLGenerator::class);
		$url->method('linkToRoute')->willReturnCallback(static fn (string $route, array $p): string => '/apps/azure_theme/titre.css?' . http_build_query($p));
		return new TitreMontage($factory, $defaults, $config, $url);
	}

	public static function chaines(): array {
		return [
			'texte simple' => ['Se connecter à Nextcloud', '"Se connecter \0000E0 Nextcloud"'],
			'guillemets' => ['Le "nuage" d\'Azure', '"Le \000022nuage\000022 d\000027Azure"'],
			'antislash' => ['a\\b', '"a\00005Cb"'],
			'retours à la ligne' => ["a\nb\r\tc", '"a\00000Ab\00000D\000009c"'],
			'fin de balise style' => ['</style><script>', '"\00003C\00002Fstyle\00003E\00003Cscript\00003E"'],
			'fin de déclaration' => ['x;}body{color:red', '"x\00003B\00007Dbody\00007Bcolor\00003Ared"'],
			'NUL' => ["a\0b", '"a\00FFFDb"'],
			'octets invalides' => ["a\xC3b", '"a\00003Fb"'],
			'non ASCII gardé' => ['Café ☁', "\"Caf\u{E9} \u{2601}\""],
		];
	}

	#[DataProvider('chaines')]
	public function testChaineCss(string $texte, string $attendu): void {
		// « à » (U+00E0) est gardé tel quel : non ASCII. Seule l'entrée « texte simple » le contient.
		$attendu = str_replace('\0000E0', 'à', $attendu);
		self::assertSame($attendu, TitreMontage::chaineCss($texte));
	}

	public function testChaineCssNeContientJamaisDeCaractereDangereux(): void {
		$tous = implode('', array_map('chr', range(0, 127)));
		$css = TitreMontage::chaineCss($tous);
		$interieur = substr($css, 1, -1);
		self::assertSame(0, preg_match('/["\'<>;{}\n\r\0]/', $interieur));
		self::assertSame(0, preg_match('/\\\\(?![0-9A-F]{6})/', $interieur), 'tout antislash ouvre un échappement de 6 chiffres');
	}

	public function testTitreDeLaConnexionAvecLeNomDeLInstance(): void {
		$titre = $this->titre('Nuage "d\'Azure"', ['Log in to {productName}' => 'Se connecter à {productName}']);
		self::assertSame('Se connecter à Nuage "d\'Azure"', $titre->texte(TitreMontage::CONNEXION));
		self::assertSame('body#body-login{--az-titre-montage:' . TitreMontage::chaineCss('Se connecter à Nuage "d\'Azure"') . ';--az-montage-lignes:0}', $titre->css(TitreMontage::CONNEXION));
	}

	public function testFormulaireMasqueSansTitre(): void {
		$titre = $this->titre('Nextcloud', [], true);
		self::assertSame(TitreMontage::SANS_TITRE, $titre->pageConnexion());
		self::assertSame('body#body-login{--az-montage-lignes:0;--az-montage-remonte:var(--az-logo-marge)}', $titre->css(TitreMontage::SANS_TITRE));
		self::assertSame(TitreMontage::CONNEXION, $this->titre()->pageConnexion());
	}

	public static function pages(): array {
		return [
			'lien protégé' => ['publicshareauth', '/s/abc', 'GET', TitreMontage::PARTAGE],
			'flux : choix' => ['loginflow', '/login/v2/flow', 'GET', TitreMontage::FLUX_AUTH],
			'flux : jeton' => ['loginflow', '/login/v2/flow/abcdef', 'GET', TitreMontage::FLUX_AUTH],
			'flux : accès' => ['loginflow', '/login/v2/grant', 'GET', TitreMontage::FLUX_GRANT],
			'flux : terminé' => ['loginflow', '/login/v2/grant', 'POST', TitreMontage::FLUX_DONE],
			'flux : autre route' => ['loginflow', '/login/v2/apptoken', 'POST', null],
			'nouveau mot de passe (sans titre, géré par la feuille)' => ['login', '/lostpassword/reset/form/x/y', 'GET', null],
			'page d\'erreur' => ['404', '/apps/x', 'GET', null],
		];
	}

	#[DataProvider('pages')]
	public function testPage(string $gabarit, string $chemin, string $methode, ?string $attendu): void {
		self::assertSame($attendu, $this->titre()->page($gabarit, $chemin, $methode));
	}

	public function testPageInconnueSansFeuille(): void {
		self::assertNull($this->titre()->css('inconnue'));
		self::assertNull($this->titre()->adresse('inconnue'));
	}

	public function testAdresseAvecEmpreinteDuContenu(): void {
		$a = $this->titre('A')->adresse(TitreMontage::CONNEXION);
		$b = $this->titre('B')->adresse(TitreMontage::CONNEXION);
		self::assertNotNull($a);
		self::assertStringContainsString('page=connexion', $a);
		self::assertNotSame($a, $b, 'le nom change le contenu, donc l\'adresse (cache)');
	}
}
