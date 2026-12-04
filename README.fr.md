<!--
  - SPDX-FileCopyrightText: 2026 Nexeno contributors
  - SPDX-FileCopyrightText: 2026 Azure Informatique
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
<div align="center">

<img src="docs/images/logo.png" width="84" height="84" alt="Logo du Thème Azure">

# Thème Azure pour Nextcloud

### Votre Nextcloud, en version augmentée.

Clair, sombre et rapide : tout change, rien ne ralentit.

[![Version](https://img.shields.io/github/v/release/Azure-Informatique/nextcloud-azure-theme?label=version&color=0078D4)](https://github.com/Azure-Informatique/nextcloud-azure-theme/releases/latest)
[![App Store Nextcloud](https://img.shields.io/badge/App%20Store-Azure%20Theme-0082C9?logo=nextcloud&logoColor=white)](https://apps.nextcloud.com/apps/azure_theme)
[![Nextcloud 34 · 35 · 36](https://img.shields.io/badge/Nextcloud-34%20%C2%B7%2035%20%C2%B7%2036-0082C9?logo=nextcloud&logoColor=white)](#compatibilité)
[![PHP 8.2–8.5](https://img.shields.io/badge/PHP-8.2%E2%80%938.5-777BB4?logo=php&logoColor=white)](#compatibilité)
[![Licence : AGPL-3.0-or-later](https://img.shields.io/badge/licence-AGPL--3.0--or--later-0B1A30)](LICENSE)
[![Conforme REUSE](https://img.shields.io/badge/REUSE-conforme-047857)](REUSE.toml)

[English](README.md) · **Français**

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/entete-sombre.webp">
  <img src="docs/images/galerie/entete-clair.webp" alt="Le Thème Azure dans Fichiers de Nextcloud : cadre bleu profond, grille de photos et navigation">
</picture>

**La version 2.0.0 est disponible.** Un nouveau cadre, une nouvelle page de connexion, un système de design unique et des feuilles de style 63 % plus légères qu'en 1.1.5 : voir [Nouveautés de la 2.0.0](#nouveautés-de-la-200). Pour en savoir plus sur le thème : [azure-informatique.fr/nextcloud-azure-theme](https://azure-informatique.fr/nextcloud-azure-theme/).

## Points forts

- **Clair, sombre ou système** : *Azure clair*, *Azure sombre* et *Thème du système*, qui suit l'appareil et ses changements. Chacun choisit sa variante dans *Paramètres personnels → Apparence et accessibilité* ; le changement est instantané, sans recharger la page. Un administrateur peut imposer une variante à tous avec le réglage `enforce_theme` de Nextcloud.
- **Un cadre aux couleurs de la marque** : l'en-tête et la navigation des applications sont dans le bleu profond d'Azure Informatique, avec une pastille blanche sur l'entrée active, en clair comme en sombre.
- **Toute l'interface** : en-tête, menu des applications, navigation, fenêtres, barres latérales, recherche unifiée, notifications, pages de paramètres et de profil, magasin d'applications, connexion et double authentification, partages publics, dépôt de fichiers, formulaires et rendez-vous publics, pages invité de Talk.
- **Léger à charger** : chaque page ne charge que les styles utiles, et les feuilles de style livrées sont 63 % plus légères qu'en 1.1.5 (voir [Performances](#performances)). Aucun sélecteur coûteux, aucune animation au chargement.
- **Pensé pour le téléphone** : chaque écran vérifié de 1440 à 360 px, en tactile au téléphone — aucun débordement, aucun mot coupé, aucune cible tactile sous 24 px, et des cibles de 44 px sur tout écran tactile, tablette comprise.
- **Accessible** : contrastes WCAG AA et focus clavier visible ; les thèmes à contraste élevé de Nextcloud et la police OpenDyslexic restent actifs, et le réglage de contraste renforcé de l'appareil est respecté.
- **Sûr** : API publiques de Nextcloud uniquement, aucun script en ligne, rien de chargé hors de votre serveur ; vos réglages d'apparence Nextcloud ne sont jamais modifiés, et désactiver l'app conserve tous les réglages.
- **Option d'administration** : page de connexion Azure ou standard.
- **Langues** : anglais et français.

## Nouveautés de la 2.0.0

- **Un nouveau cadre.** L'en-tête et la navigation des applications forment un même champ bleu profond ; l'entrée active est une pastille blanche et la feuille de contenu a un coin arrondi. Il est identique en clair et en sombre, et les pages publiques (partages, formulaires, rendez-vous) ont le même en-tête.
- **Une connexion repensée.** Le logo et un grand titre sur fond papier, une houle, puis un champ Azure en dessous, pour la page de connexion, la double authentification, les liens protégés par mot de passe, le flux de connexion et les pages d'erreur. La place du titre est réservée avant l'affichage de la page : plus rien ne saute. Le tableau de bord s'ouvre de la même façon : une salutation en grands caractères sur un bandeau Azure, que les cartes chevauchent.
- **Un système de design unique.** Les couleurs, une échelle de rayons de coins, une grille d'espacement de 4 px, les rôles typographiques, une seule transition et un seul anneau de focus clavier viennent désormais d'un même jeu de jetons. Boutons, champs, listes déroulantes, cases et interrupteurs, notes, badges, avatars, états vides, fenêtres, menus, bulles d'aide et notifications sont stylés une seule fois : ils ont le même aspect et le même comportement dans toutes les applications.
- **Mieux au doigt.** Les tailles tactiles dépendent désormais du pointeur, non de la largeur de l'écran : cibles de 44 px sur tout écran tactile, tablette comprise, et champs de saisie à 16 px pour que les iPhone ne zooment pas. Au téléphone, les fenêtres passent en plein écran et les petites confirmations restent des cartes.
- **Des applications retravaillées.** Mises en page nouvelles ou reprises pour Fichiers, Agenda, Talk, Contacts, Photos, Mail, Deck, Notes, Tâches, Formulaires, Favoris, Collectives, Activité, Musique, LibreSign, Assistant, Profil, le tableau de bord et les pages de paramètres, et règles plus légères et ciblées pour Tables, Maps, News, Livre de recettes et Cospend.
- **Des feuilles de style bien plus légères.** Le CSS livré passe de 6,74 Mo à 2,49 Mo, les déclarations `!important` de 8 158 à 2 680, et une requête est économisée sur chaque page connectée. La compilation échoue désormais si une feuille dépasse son budget.
- **Plus simple.** Il n'y a plus qu'un cadre, sans rien à choisir. L'entrée « Thème Azure » du menu des applications et la page de présentation disparaissent : l'ancienne adresse redirige vers *Apparence et accessibilité*, et les réglages devenus inutiles sont supprimés à la mise à jour.

Détail complet : [CHANGELOG.md](CHANGELOG.md).

## Tour d'horizon

<table>
  <tr>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/fichiers-sombre.webp"><img src="docs/images/galerie/fichiers-clair.webp" alt="Fichiers"></picture></td>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/tableau-de-bord-sombre.webp"><img src="docs/images/galerie/tableau-de-bord-clair.webp" alt="Tableau de bord"></picture></td>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/mail-sombre.webp"><img src="docs/images/galerie/mail-clair.webp" alt="Mail"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/agenda-sombre.webp"><img src="docs/images/galerie/agenda-clair.webp" alt="Agenda"></picture></td>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/talk-sombre.webp"><img src="docs/images/galerie/talk-clair.webp" alt="Talk"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/deck-sombre.webp"><img src="docs/images/galerie/deck-clair.webp" alt="Deck"></picture></td>
  </tr>
</table>

## Captures

Vraies captures de Nextcloud 34 avec le thème, en français, sur une instance de test aux données fictives.

| Clair | Sombre |
|---|---|
| ![Fichiers et barre latérale de partage, en clair](docs/images/apercu-clair-ordinateur.webp) | ![Fichiers et barre latérale de partage, en sombre](docs/images/apercu-sombre-ordinateur.webp) |

| | |
|---|---|
| ![Tableau de bord](docs/images/tableau-de-bord.webp) | ![Talk, en sombre](docs/images/talk-sombre.webp) |
| ![Agenda](docs/images/agenda-clair.webp) | ![Paramètres d'apparence](docs/images/parametres.webp) |
| ![Page de connexion, en clair et en sombre](docs/images/connexion.webp) | ![Téléphone, en clair](docs/images/telephone.webp) |

![Téléphone, en sombre](docs/images/telephone-sombre.webp)

## Compatibilité

| | Pris en charge |
|---|---|
| Nextcloud | 34, 35, 36 (vérifié sur 34 et 35) |
| PHP | 8.2 à 8.5 |
| Navigateurs | Navigateurs récents basés sur Chromium et Firefox ; Safari non testé |

**Applications testées** : Fichiers, Photos, Talk, Agenda (agendas d'abonnement compris), Contacts, Tâches, Deck, Notes, Formulaires, Favoris, Musique, Tableau blanc, Assistant, Context Chat, intégration OpenAI, intégrations GitHub et Immich, ONLYOFFICE, LibreSign, fournisseur OpenID Connect, Share Audit, Transfert de propriété, chiffrement de bout en bout, Text, Activité, tableau de bord, applications de double authentification et toutes les applications livrées avec Nextcloud 34. Les applications sans règle dédiée héritent du thème par les variables de design de Nextcloud.

## Installation

**Depuis l'App Store de Nextcloud** (recommandé) : dans *Applications → Personnalisation*, cherchez **Azure Theme** et choisissez *Télécharger et activer*, ou lancez :

```bash
sudo -u www-data php occ app:install azure_theme
```

Les mises à jour apparaissent ensuite dans la page *Applications* de Nextcloud, comme pour toute autre app.

**Depuis la version publiée sur GitHub :**

```bash
cd /chemin/vers/nextcloud/apps     # ou custom_apps
curl -LO https://github.com/Azure-Informatique/nextcloud-azure-theme/releases/download/v2.0.3/azure_theme-2.0.3.tar.gz
tar xzf azure_theme-2.0.3.tar.gz && rm azure_theme-2.0.3.tar.gz
chown -R www-data:www-data azure_theme
sudo -u www-data php ../occ app:enable azure_theme
```

Le thème est alors actif pour tout le monde et suit le réglage clair ou sombre de chaque appareil. Pour mettre à jour une installation manuelle, remplacez le dossier `azure_theme` par la nouvelle version, puis lancez `occ upgrade`.

**Depuis la 1.x :** rien à faire. La mise à jour supprime les réglages qui n'existent plus et conserve la variante choisie par chaque utilisateur ainsi que l'option de la page de connexion. L'entrée « Thème Azure » du menu des applications et sa page de présentation n'existent plus ; l'ancienne adresse (`/apps/azure_theme/`) redirige désormais vers *Apparence et accessibilité*.

**Commandes utiles :**

```bash
occ config:system:set enforce_theme --value=dark      # imposer Azure sombre (ou clair) à tous
occ config:app:set azure_theme login_style --value=no # page de connexion standard de Nextcloud
occ azure_theme:purge-settings --force                # effacer tous les réglages du thème avant de supprimer l'app
```

**Depuis les sources :** clonez dans `apps/azure_theme`, lancez `make build` (Node.js 22.14 ou plus), puis activez l'app. `make appstore` fabrique l'archive de version.

## Performances

Un thème complet, quasiment aucun impact sur la vitesse : des optimisations drastiques rendent les feuilles de style 2,7 fois plus légères qu'en 1.1.5, et les temps de chargement restent dans le bruit de mesure de Nextcloud sans thème — un peu plus rapides sur certaines pages.

Page entièrement chargée (médiane de 5 passages alternés, cache vide, ordinateur, Nextcloud 35 avec les mêmes données de démonstration pour les trois versions, navigateur et serveur sur des cœurs de processeur dédiés) :

| Page | Sans thème | Thème Azure 1.1.5 | **Thème Azure 2.0.0** | 2.0.0 face à sans thème |
|---|---|---|---|---|
| Page de connexion | 917 ms | 872 ms | **883 ms** | -4 % |
| Tableau de bord | 3,30 s | 3,32 s | **3,27 s** | -1 % |
| Fichiers | 4,52 s | 4,53 s | **4,55 s** | +1 % |
| Mail | 3,64 s | 3,68 s | **3,53 s** | -3 % |
| Agenda | 2,59 s | 2,58 s | **2,58 s** | -1 % |
| Talk | 4,14 s | 4,18 s | **4,25 s** | +3 % |

Des écarts de quelques pour cent, du même ordre que la variation d'un passage à l'autre : aucun n'est statistiquement significatif.

Ce que le thème envoie au navigateur, mesuré sur les feuilles de style compilées (`scripts/budget.js`) :

| | 1.1.5 | **2.0.0** |
|---|---|---|
| Ensemble des feuilles de style livrées | 6,74 Mo | **2,49 Mo** (−63 %) |
| Feuille commune, brute / gzip | 858 Ko / 56,1 Ko | **288 Ko / 27,7 Ko** |
| CSS du thème chargé sur Fichiers (Nextcloud 34), brut / gzip | 960 Ko / 66,9 Ko | **398 Ko / 41,3 Ko** |
| Plus grosse feuille d'application | 222 Ko | **95 Ko** |
| Déclarations `!important` | 8 158 | **2 680** |
| Déclarations `filter` servant à colorer les icônes | 724 | **83** |

Comment : la compilation résout chaque sélecteur `:has()` sur un ancêtre (qui fait recalculer à Chromium le style de pages entières à chaque modification) ; chaque section des paramètres a sa propre petite feuille de style, chargée sur sa seule page ; chaque composant est stylé une fois au lieu d'être recopié dans chaque application ; les icônes ne sont plus teintées par de longues chaînes de filtres ; et il n'y a qu'une seule transition, limitée aux couleurs, à l'opacité et aux transformations. La compilation échoue si une mesure dépasse son budget (`scripts/budget.json`). Détails : [CHANGELOG.md](CHANGELOG.md).

## Confidentialité

Le thème fonctionne entièrement dans votre Nextcloud et ne charge rien depuis des services externes. Il enregistre la variante choisie par chaque utilisateur (incluse dans la migration de compte de Nextcloud) et un réglage d'instance (page de connexion) — aucune donnée personnelle. Désactiver l'app conserve ces réglages ; `occ azure_theme:purge-settings --force` les efface avant de supprimer l'app.

## Développement

```bash
make install-deps   # npm + composer
npm run watch       # recompiler les feuilles de style à chaque modification
make lint           # ESLint, Stylelint, analyse PHP, style du code, Psalm
make test           # tests unitaires PHP
npm run budget      # budgets des feuilles de style (aussi lancé par npm run build)
```

Tests navigateur (Playwright, sur une instance de **test** uniquement) : `tests/browser/variantes.mjs`, `tests/browser/cadre.mjs`, `tests/browser/jetons.mjs`, `tests/browser/parcours.mjs`, ainsi que le contrat de sélecteurs vérifié sur Nextcloud 34 et 35 (`tests/browser/contrat.mjs`) et les écrans de référence (`tests/browser/ecrans.mjs`). La charte graphique est dans [docs/charte.md](docs/charte.md). Journal des modifications : [CHANGELOG.md](CHANGELOG.md).

## Sécurité

Merci de signaler toute faille en privé — voir [SECURITY.md](SECURITY.md).

## Licence

[AGPL-3.0-or-later](LICENSE). La police Ubuntu Sans, fournie sans modification dans `fonts/`, est sous [Ubuntu Font Licence 1.0](fonts/LICENCE-ubuntu-sans.txt) (Canonical Ltd.).

Ce projet est un fork de Nexeno Theme (AGPL-3.0-or-later), adapté et maintenu par Azure Informatique.
