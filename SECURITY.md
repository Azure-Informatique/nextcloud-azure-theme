<!--
  - SPDX-FileCopyrightText: 2026 Nexeno contributors
  - SPDX-FileCopyrightText: 2026 Azure Informatique
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
# Security policy

*[Version française ci-dessous](#politique-de-sécurité)*

## Supported versions

| Version | Nextcloud  | Supported                     |
| ------- | ---------- | ----------------------------- |
| 2.0.x   | 34, 35, 36 | :white_check_mark:            |
| 1.1.x   | 34, 35, 36 | :x: (please upgrade to 2.0)   |
| 1.0.x   | 34, 35, 36 | :x: (please upgrade to 2.0)   |

Only the latest 2.0.x release receives security fixes.

## Reporting a vulnerability

Please do not report security issues in a public issue. Report them privately through GitHub's private vulnerability reporting (*Security* tab → *Report a vulnerability* on <https://github.com/Azure-Informatique/nextcloud-azure-theme>), or contact Azure Informatique through the contact form on <https://azure-informatique.fr>. Please include:

- the app version and the Nextcloud version;
- a description of the issue and its impact;
- the steps to reproduce it.

We will acknowledge your report, assess its impact and release a fix as soon as possible. The issue will be disclosed publicly once a fixed version is available.

## Scope

Azure Theme only adds stylesheets, a self-hosted font, a per-user appearance setting and an admin setting for the login page. It makes no external requests, stores no personal data beyond these settings, and requires no change to Nextcloud's Content Security Policy.

---

# Politique de sécurité

## Versions prises en charge

| Version | Nextcloud  | Prise en charge                  |
| ------- | ---------- | -------------------------------- |
| 2.0.x   | 34, 35, 36 | :white_check_mark:               |
| 1.1.x   | 34, 35, 36 | :x: (mettre à jour vers la 2.0)  |
| 1.0.x   | 34, 35, 36 | :x: (mettre à jour vers la 2.0)  |

Seule la dernière version 2.0.x reçoit les correctifs de sécurité.

## Signaler une faille

Merci de ne pas signaler de faille de sécurité dans un ticket public. Signalez-la en privé avec l'outil de signalement de failles de GitHub (onglet *Security* → *Report a vulnerability* du dépôt <https://github.com/Azure-Informatique/nextcloud-azure-theme>), ou contactez Azure Informatique par le formulaire de contact de <https://azure-informatique.fr>, en indiquant :

- la version de l'application et la version de Nextcloud ;
- une description de la faille et de son impact ;
- les étapes pour la reproduire.

Nous accuserons réception du signalement, évaluerons son impact et publierons un correctif dans les meilleurs délais. La faille sera divulguée publiquement une fois une version corrigée disponible.

## Périmètre

Azure Theme ajoute uniquement des feuilles de style, une police hébergée localement, un réglage d'apparence par utilisateur et un réglage administrateur pour la page de connexion. L'application ne fait aucun appel externe, ne stocke aucune donnée personnelle en dehors de ces réglages et ne demande aucune modification de la politique de sécurité du contenu (CSP) de Nextcloud.
