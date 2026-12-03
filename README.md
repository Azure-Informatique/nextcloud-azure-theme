<!--
  - SPDX-FileCopyrightText: 2026 Nexeno contributors
  - SPDX-FileCopyrightText: 2026 Azure Informatique
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
<div align="center">

<img src="docs/images/logo.png" width="84" height="84" alt="Azure Theme logo">

# Azure Theme for Nextcloud

### Nextcloud, upgraded by design.

Light, dark and fast — a whole new look, zero slowdown.

[![Release](https://img.shields.io/github/v/release/Azure-Informatique/nextcloud-azure-theme?label=release&color=0078D4)](https://github.com/Azure-Informatique/nextcloud-azure-theme/releases/latest)
[![Nextcloud App Store](https://img.shields.io/badge/App%20Store-Azure%20Theme-0082C9?logo=nextcloud&logoColor=white)](https://apps.nextcloud.com/apps/azure_theme)
[![Nextcloud 34 · 35 · 36](https://img.shields.io/badge/Nextcloud-34%20%C2%B7%2035%20%C2%B7%2036-0082C9?logo=nextcloud&logoColor=white)](#compatibility)
[![PHP 8.2–8.5](https://img.shields.io/badge/PHP-8.2%E2%80%938.5-777BB4?logo=php&logoColor=white)](#compatibility)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-0B1A30)](LICENSE)
[![REUSE compliant](https://img.shields.io/badge/REUSE-compliant-047857)](REUSE.toml)

**English** · [Français](README.fr.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/entete-sombre.webp">
  <img src="docs/images/galerie/entete-clair.webp" alt="Azure Theme in Nextcloud Files: deep blue frame, photo grid and navigation">
</picture>

**Version 2.0.0 is out.** A new frame, a new login page, one consistent design system and stylesheets 63 % lighter than in 1.1.5 — see [What's new in 2.0.0](#whats-new-in-200). More about the theme: [azure-informatique.fr/nextcloud-azure-theme](https://azure-informatique.fr/nextcloud-azure-theme/).

## Highlights

- **Light, dark or system** — *Azure Light*, *Azure Dark* and *System default*, which follows the device and its changes. Each user picks a variant in *Personal settings → Appearance and accessibility*; switching is instant, without reloading the page. Admins can impose one variant to everyone with Nextcloud's own `enforce_theme` setting.
- **A brand frame** — the header and the app navigation sit in the deep blue of the Azure Informatique brand, with a white pill on the active entry, in light and in dark.
- **The whole interface** — header, app menu, navigation, dialogs, sidebars, unified search, notifications, settings and profile pages, app store, login and two-factor pages, public shares, file drop, public forms and appointments, Talk guest pages.
- **Light on the wire** — each page only loads the styles it needs, and the stylesheets delivered are 63 % lighter than in 1.1.5 (see [Performance](#performance)). No costly selectors, no load animations.
- **Mobile-ready** — every screen checked from 1440 to 360 px, with touch emulation on phones: no horizontal overflow, no cut words, no touch target under 24 px, and 44 px targets on touch screens, tablets included.
- **Accessible** — WCAG AA contrasts and visible keyboard focus; Nextcloud's high-contrast themes and the OpenDyslexic font keep working, and the device's increased-contrast setting is honoured.
- **Safe** — public Nextcloud APIs only, no inline script, nothing loaded from outside your server; your own Nextcloud appearance settings are never changed, and disabling the app keeps every setting.
- **Admin option** — keep or remove the Azure login page.
- **Languages** — English and French.

## What's new in 2.0.0

- **A new frame.** The header and the app navigation share one deep-blue field; the active entry is a white pill and the content sheet has a rounded corner. It is the same in light and dark, and public pages (shares, forms, appointments) use the same header.
- **A redesigned login.** Logo and large title on paper, a wave, and an Azure field below, for the login page, two-factor, password-protected links, the login flow and error pages. The title's space is reserved before the page mounts, so nothing jumps. The dashboard opens the same way: a greeting in large type on an Azure band, with the cards overlapping it.
- **One design system.** Colours, a corner-radius scale, a 4 px spacing grid, type roles, one transition and one keyboard focus ring now come from a single set of tokens. Buttons, fields, dropdowns, checkboxes and switches, notes, badges, avatars, empty states, dialogs, menus, tooltips and toasts are each styled once, so they look and behave the same in every app.
- **Better on touch.** Touch sizes now depend on the pointer, not on the screen width: 44 px targets on any touch screen, tablets included, and text fields at 16 px so that iPhones do not zoom. On phones, dialogs go full screen and small confirmations stay cards.
- **Apps reworked.** New or reworked layouts for Files, Calendar, Talk, Contacts, Photos, Mail, Deck, Notes, Tasks, Forms, Bookmarks, Collectives, Activity, Music, LibreSign, Assistant, Profile, the dashboard and the settings pages, and lighter, targeted rules for Tables, Maps, News, Cookbook and Cospend.
- **Much lighter stylesheets.** The CSS delivered drops from 6.74 MB to 2.49 MB, `!important` declarations from 8,158 to 2,680, and one request is saved on every signed-in page. The build now fails if a stylesheet grows beyond its budget.
- **Simpler.** There is a single frame and nothing to choose. The "Azure Theme" entry in the app menu and the presentation page are gone: the old address redirects to *Appearance and accessibility*, and the obsolete settings are removed on upgrade.

Full details: [CHANGELOG.md](CHANGELOG.md).

## A look around

<table>
  <tr>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/fichiers-sombre.webp"><img src="docs/images/galerie/fichiers-clair.webp" alt="Files"></picture></td>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/tableau-de-bord-sombre.webp"><img src="docs/images/galerie/tableau-de-bord-clair.webp" alt="Dashboard"></picture></td>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/mail-sombre.webp"><img src="docs/images/galerie/mail-clair.webp" alt="Mail"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/agenda-sombre.webp"><img src="docs/images/galerie/agenda-clair.webp" alt="Calendar"></picture></td>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/talk-sombre.webp"><img src="docs/images/galerie/talk-clair.webp" alt="Talk"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/galerie/deck-sombre.webp"><img src="docs/images/galerie/deck-clair.webp" alt="Deck"></picture></td>
  </tr>
</table>

## Screenshots

Real captures of Nextcloud 34 with the theme, in English, on a test instance with fictitious data.

| Light | Dark |
|---|---|
| ![Files with the sharing sidebar, light](docs/images/apercu-en-clair.webp) | ![Files with the sharing sidebar, dark](docs/images/apercu-en-sombre.webp) |

More screenshots (dashboard, Talk, Calendar, settings, login page, mobile) are in the [French README](README.fr.md#captures).

## Compatibility

| | Supported |
|---|---|
| Nextcloud | 34, 35, 36 (verified on 34 and 35) |
| PHP | 8.2 to 8.5 |
| Browsers | Current Chromium-based browsers and Firefox; Safari not tested |

**Tested apps**: Files, Photos, Talk, Calendar (including subscribed calendars), Contacts, Tasks, Deck, Notes, Forms, Bookmarks, Music, Whiteboard, Assistant, Context Chat, OpenAI integration, GitHub and Immich integrations, ONLYOFFICE, LibreSign, OpenID Connect provider, Share Audit, Ownership transfer, end-to-end encryption, Text, Activity, Dashboard, two-factor apps and all apps shipped with Nextcloud 34. Apps without dedicated rules inherit the theme through Nextcloud's design variables.

## Installation

**From the Nextcloud App Store** (recommended): in *Apps → Customization*, find **Azure Theme** and choose *Download and enable*, or run:

```bash
sudo -u www-data php occ app:install azure_theme
```

Updates then appear in Nextcloud's *Apps* page like any other app.

**From the GitHub release:**

```bash
cd /path/to/nextcloud/apps        # or custom_apps
curl -LO https://github.com/Azure-Informatique/nextcloud-azure-theme/releases/download/v2.0.1/azure_theme-2.0.1.tar.gz
tar xzf azure_theme-2.0.1.tar.gz && rm azure_theme-2.0.1.tar.gz
chown -R www-data:www-data azure_theme
sudo -u www-data php ../occ app:enable azure_theme
```

The theme is then active for everyone, following each device's light or dark setting. To update a manual installation, replace the `azure_theme` folder with the new release and run `occ upgrade`.

**Upgrading from 1.x:** nothing to do. The upgrade removes the settings that no longer exist, and keeps each user's chosen variant and the login page option. The "Azure Theme" entry of the app menu and its presentation page no longer exist; the old address (`/apps/azure_theme/`) now redirects to *Appearance and accessibility*.

**Useful commands:**

```bash
occ config:system:set enforce_theme --value=dark      # impose Azure Dark (or light) to everyone
occ config:app:set azure_theme login_style --value=no # standard Nextcloud login page
occ azure_theme:purge-settings --force                # erase all theme settings before removing the app
```

**From source:** clone into `apps/azure_theme`, run `make build` (Node.js 22.14+), then enable the app. `make appstore` builds the release archive.

## Performance

A complete redesign with virtually no impact on speed: drastic optimisations make the stylesheets 2.7× smaller than in 1.1.5, and page loads stay within the measurement noise of stock Nextcloud — a little faster on some pages.

Page fully loaded (median of 5 alternating runs, empty cache, desktop, Nextcloud 35 with the same demo data for the three versions, browser and server on dedicated CPU cores):

| Page | No theme | Azure Theme 1.1.5 | **Azure Theme 2.0.0** | 2.0.0 vs no theme |
|---|---|---|---|---|
| Login page | 917 ms | 872 ms | **883 ms** | -4 % |
| Dashboard | 3.30 s | 3.32 s | **3.27 s** | -1 % |
| Files | 4.52 s | 4.53 s | **4.55 s** | +1 % |
| Mail | 3.64 s | 3.68 s | **3.53 s** | -3 % |
| Calendar | 2.59 s | 2.58 s | **2.58 s** | -1 % |
| Talk | 4.14 s | 4.18 s | **4.25 s** | +3 % |

Differences of a few percent are of the same order as the run-to-run variation: none is statistically significant.

What the theme sends to the browser, measured on the compiled stylesheets (`scripts/budget.js`):

| | 1.1.5 | **2.0.0** |
|---|---|---|
| All stylesheets delivered | 6.74 MB | **2.49 MB** (−63 %) |
| Common stylesheet, raw / gzip | 858 kB / 56.1 kB | **288 kB / 27.7 kB** |
| Theme CSS loaded on Files (Nextcloud 34), raw / gzip | 960 kB / 66.9 kB | **398 kB / 41.3 kB** |
| Largest app stylesheet | 222 kB | **95 kB** |
| `!important` declarations | 8,158 | **2,680** |
| `filter` declarations used to colour icons | 724 | **83** |

How: the build resolves every ancestor `:has()` selector (which makes Chromium restyle whole pages on each DOM change); each settings section gets its own small stylesheet, loaded only on its page; components are styled once instead of being copied into every app; icons are no longer tinted with long chains of filters; and there is a single transition, limited to colour, opacity and transform. The build fails when a measure goes above its budget (`scripts/budget.json`). Details: [CHANGELOG.md](CHANGELOG.md).

## Privacy

The theme runs entirely inside your Nextcloud and loads nothing from external services. It stores each user's chosen variant (included in Nextcloud account migration) and one instance-wide setting (login page) — no personal data. Disabling the app keeps these settings; `occ azure_theme:purge-settings --force` erases them before you remove the app.

## Development

```bash
make install-deps   # npm + composer
npm run watch       # rebuild stylesheets on change
make lint           # ESLint, Stylelint, PHP lint, code style, Psalm
make test           # PHP unit tests
npm run budget      # stylesheet budgets (also run by npm run build)
```

Browser tests (Playwright, on a **test** instance only): `tests/browser/variantes.mjs`, `tests/browser/cadre.mjs`, `tests/browser/jetons.mjs`, `tests/browser/parcours.mjs`, plus the selector contract checked on Nextcloud 34 and 35 (`tests/browser/contrat.mjs`) and the reference screens (`tests/browser/ecrans.mjs`). The design charter is in [docs/charte.md](docs/charte.md) (French). Changes: [CHANGELOG.md](CHANGELOG.md).

## Security

Please report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## License

[AGPL-3.0-or-later](LICENSE). The Ubuntu Sans font, bundled unmodified in `fonts/`, is under the [Ubuntu Font Licence 1.0](fonts/LICENCE-ubuntu-sans.txt) (Canonical Ltd.).

This project is a fork of Nexeno Theme (AGPL-3.0-or-later), adapted and maintained by Azure Informatique.
