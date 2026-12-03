<!--
  - SPDX-FileCopyrightText: 2026 Azure Informatique
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
# Charte du Thème Azure

Le Thème Azure est un **dérivé direct de la charte d'azure-informatique.fr** : mêmes couleurs, même police, mêmes formes. Règle absolue : **rien d'inventé**. Chaque choix visuel reprend un précédent du site ou de son panel d'administration ; s'il n'y en a pas, on le signale au lieu d'improviser.

## Principes

- **À plat** : aucune ombre au repos, aucun dégradé sur les cartes, aucun flou ni effet de verre (`backdrop-filter` interdit). Les surfaces se distinguent par des **marches de ton** (paper → canvas → canvas-alt) et des **filets fins** (`line`).
- **Ombre « float » uniquement** pour ce qui flotte : menus, popovers, boîtes de dialogue, bulles.
- **Aucune animation d'arrivée** (cartes, listes). Transitions courtes sur `transform`/`opacity`/couleurs seulement ; repli `prefers-reduced-motion`.
- **Accessibilité** : texte ≥ 4,5:1, contours et éléments non textuels ≥ 3:1, focus clavier toujours visible, cibles tactiles ≥ 40 px (44 px au doigt quand la mise en page le permet). Les thèmes Nextcloud *contraste élevé* et *police dyslexie* restent prioritaires : choisis dans Nextcloud, ils mettent le thème en pause (aucune feuille Azure). La préférence « augmenter le contraste » de l'appareil (`prefers-contrast: more`), elle, est suivie par la palette Azure dans les trois variantes : jetons à contraste renforcé (texte ≥ 7:1, filets ≥ 4,5:1 ; `$az-renforce`, `scss/jetons/_couleurs.scss`), jamais des jetons vides.
- **« Au doigt »** = pointeur principal tactile (`(pointer: coarse)`), quelle que soit la largeur : téléphone ET tablette ; une souris, même sur un écran tactile, ne grossit rien. Seule la mise en page (place des boutons de l'en-tête…) dépend de la largeur du téléphone (≤ 640 px).
- **Mobile d'abord** : jamais de défilement horizontal de la page ; rangées d'onglets sur une seule ligne, sans barre défilante ; champs à 16 px minimum (pas de zoom iPhone).
- **Aucune ressource externe** : tout est servi par l'app.

## Couleurs

Le bleu de marque **`#0078D4` est fixe dans les deux thèmes** pour les fonds, contours et boutons (blanc dessus 4,53:1). Seule exception : le contraste renforcé de l'appareil en clair, où il devient `#005CAA` (blanc dessus 6,8:1) ; en sombre il reste `#0078D4` (contour et case cochée sur la nuit : 4,2:1). Le **texte bleu** passe par `azure-text` (lisible sur tous les fonds).

| Rôle | Clair | Sombre | Variable SCSS |
|---|---|---|---|
| Surface (paper) | `#FFFFFF` | `#0B0F1C` | `$colour-background`, `$main-page-bg` |
| Fond de page (canvas) | `#EEF2F7` | `#0F1626` | `$main-page-bg-dashboard`, `$colour-sidebar-bg` |
| Marche suivante (canvas-alt) | `#E4EAF2` | `#141D30` | `$colour-sidebar-link-bg` |
| Filet (line) | `#D9E1EB` | `#24304A` | `$theme-divider` |
| Texte (ink) | `#0B0F1C` | `#EDF2F9` | `$colour-forground` |
| Texte secondaire (muted) | `#485268` | `#AAB4CA` | `$colour-forground-1` |
| Contour de champ (ink/50) | `#85878E` | `#7C808A` | `--color-border-maxcontrast` |
| Texte bleu (azure-text) | `#0062AD` | `#3D9FF0` | `$colour-blue-600` |
| Bleu de marque | `#0078D4` | `#0078D4` | `$colour-brand` |
| Survol du bleu de marque | `#005CAA` | `#005CAA` | `$colour-brand-hover` |
| Teinte active (azure/10) | `#E6F2FB` | `#08294A` | `$colour-primary-50` |
| Erreur / succès / attention | `#B91C1C` / `#047857` / `#92400E` | `#F87171` / `#34D399` / `#F0A857` | `$colour-red-600`, `$colour-green-700`, `$colour-yellow` |

Les 115 variables de couleur de Nextcloud sont fixées par `scss/_palette.scss` (fichiers `css/azure-palette-*.css`) : **utiliser les variables Nextcloud (`var(--color-…)`) ou les jetons SCSS ci-dessus, jamais une couleur en dur**.

## Typographie

- **Ubuntu Sans** partout (titres compris), **quatre graisses : 400, 600, 700, 800**, plus la **500 pour un seul rôle, « nom en liste »** (voir ci-dessous). Corps 15 px (taille Nextcloud), 14 px seulement pour les tableaux denses ; aucune approche de lettres ajoutée, sauf l'affiche (`$az-a-affiche`, −0,025 em, comme les titres d'affiche du site).
- Titre de page : 24 px (jeton `$az-t-page`), aligné à gauche, sans césure. Titre de carte : 17 px (`$az-t-carte`). Section : 20 px (`$az-t-section`). Tailles et rôles : section « Jetons ».
- Libellés, boutons, éléments actifs, onglets, titres : graisse 600. Texte courant (y compris les entrées de menu et le libellé d'une case) : 400. Texte secondaire : `muted`, 13 px.
- **Rôle « nom en liste » : graisse 500** (jeton `$az-g-liste`, `--az-g-liste`). C'est le **nom principal d'un élément de liste** — contact, conversation, note, fichier, partage, version, résultat de recherche, tâche — comme dans le panel du site (`font-medium` des noms de ses listes). Le texte secondaire de la rangée (sous-titre, date, taille) reste en 400 ; un élément non lu ou actif passe en 600 ou plus. La 500 ne sert à rien d'autre : ni libellé, ni bouton, ni entrée de menu ou de navigation.
- **Jamais de capitales espacées** ni de petites capitales pour les étiquettes ou les titres de groupes : casse normale, 0,8125 rem, graisse 600, couleur `muted`.

## Formes

| Élément | Rayon |
|---|---|
| Boutons | pilule (`999px`) ; bouton d'icône seule : rond |
| Champs, onglets, éléments de liste, menus | 12 px |
| Cartes et panneaux | 16 px |
| Grands conteneurs, fenêtres | 24 px |

## Composants (modèle : panel du site)

- **Bouton principal** : pilule `#0078D4`, texte blanc 600, hauteur 40 px, survol `#005CAA`, appui `scale(.97)`.
- **Pages invité** (connexion, 2FA, mot de passe oublié, lien protégé, erreurs ; `scss/login/_login.scss`) — exception assumée, la mise en scène du héros de l'accueil du site : papier (blanc, `#0B0F1C` en sombre) en haut avec le logo et le titre en affiche de 32 à 56 px, houle, champ **azur** dessous ; bouton principal = bouton du site sur un champ bleu (pilule blanche au texte azur, 48 px, 16 px / 700), liens d'action blancs en 700 ; champs à fond transparent, survol au texte secondaire du champ, focus blanc de 2 px. Logo par défaut azur sur le papier clair, blanc sur le sombre ; un **logo choisi dans Theming** n'est jamais recoloré : le papier prend alors, dans les deux thèmes, la clarté de la couleur de fond de Theming pour laquelle il a été prévu (feuille `azure-login-logo-clair|sombre`, posée par le serveur).
- **Bouton secondaire** : pilule, filet `line`, fond paper, texte ink ; survol : contour bleu de marque.
- **Bouton de danger** : pilule rouge plein `#B91C1C`, texte blanc ; survol `#991B1B`.
- **Boutons de succès et d'attention** : les variantes douces de Nextcloud (fond et texte d'état de la palette), en pilule.
- **Bouton tertiaire et d'icône** : sans fond (peint par Nextcloud) ; bouton d'icône seule : rond.
- **Tous** : marge intérieure 16 px (12 px côté icône), icône 16 px à 8 px du texte (20 px pour un bouton d'icône seule), texte 15 px / 600,
  filet de 1 px, désactivé à 50 % d'opacité ;
  un seul focus clavier, l'anneau `--az-focus` de 2 px à 2 px de la forme (blanc dans un champ coloré).
- **Mise en œuvre** : `scss/composants/_bouton.scss`, une seule fois (voir « Composants une fois »).
- **Exception, barre d'outils dense de Fichiers** (« Nouveau », filtres Type / Modifié / Personnes, actions de la
  sélection multiple) : texte 13 px / 600 et icône de 18 px, pour que la barre tienne sur une ligne à côté du fil d'Ariane
  (`scss/files/_files.scss`). Mêmes couleurs, formes, hauteurs et focus que le composant.
- **Champ** (saisie, zone de texte, liste déroulante, date) : hauteur de la zone cliquable, comme les boutons (34 px à la souris,
  44 px au doigt : une rangée champ + bouton est alignée), rayon 12 px, filet de 1 px `--color-border-maxcontrast`, fond paper,
  texte 15 px (16 px au doigt, sans zoom iPhone), 12 px de marge intérieure ; survol : filet ink ; focus (clavier ou souris) :
  contour de 2 px `--az-focus` (filet + ombre de 1 px, pas d'anneau décollé) ; erreur : contour `--az-err`, focus compris.
- **Liste déroulante ouverte** : un seul menu — paper, filet `line`, rayon 16 px, ombre float, options à rayon 12 px, survol canvas,
  choix courant teinte ; valeurs multiples en pastilles de 24 px (28 px au doigt) ; croix « effacer » et « retirer » : cibles de 24 px.
- **Carte** : fond paper, filet `line`, rayon 16 px, padding 16 à 24 px, aucune ombre.
- **Navigation d'app** : fond canvas ; élément actif = fond `azure/10` + **liseré intérieur gauche de 3 px `#0078D4`** (`box-shadow: inset 3px 0 0 #0078D4`), texte ink ; survol = canvas-alt.
- **Liste** : rangées séparées par des filets `line`, survol canvas, sélection `azure/10` + liseré.
- **Badge / compteur** (NcCounterBubble) : pilule de 20 px, 13 px en 600, chiffres tabulaires ; accent : teinte + texte bleu profond ; non lu : bleu de marque + blanc.
- **Case, radio, interrupteur** : case de 20 px à coins de 6 px, contour ink/50 ; cochée : bleu de marque et **coche blanche dans les deux thèmes** ; radio : anneau et point ; interrupteur du site : piste de 36 × 20 px (ink/50, puis bleu de marque), bouton de 16 px. Libellé en 400. Survol : fond canvas sur la rangée et contour ink sur la case. **Focus clavier : anneau de 2 px autour de la rangée, jamais neutralisé.** Cible : 24 px au moins à la souris, 44 px au doigt.
- **Note** (NcNoteCard) : encart du panel du site — fond d'état à 10 %, liseré de 3 px à la couleur d'état au bord de début, icône d'état de 18 px, texte ink de 13 px (titre 15 px en 700 à la couleur d'état), coins de 12 px, sans contour ; une note d'une ligne fait 35 px, comme en 1.x.
- **Avatar à initiales** : pastille pleine à la teinte de la personne (20 % de la teinte sur le fond), lettres à la même teinte tirée vers l'encre (≥ 4,5:1 dans les deux thèmes).
- **Boîte de dialogue** : fond paper, rayon 24 px, ombre float, voile `nuit/50` ; plein écran sur téléphone.
- **État vide** : médaillon du site (pastille pleine bleu de marque, icône blanche) quand l'icône est un SVG en ligne — 72 px et titre de page en 800 pour l'état vide d'une page, 48 px et titre de carte dans un panneau ; aide `muted` ; pas d'illustration colorée.

## Durabilité (règles de code)

Le thème doit traverser les mises à jour de Nextcloud sans casser :

1. **Variables officielles d'abord** (`--color-*`, `--border-radius-*`, `--default-clickable-area`…) : toute app qui respecte Nextcloud hérite du thème sans règle propre. Une surcharge ciblée n'est qu'un dernier recours, et elle est commentée.
2. **Sélecteurs courts et stables** : classes publiques des composants Nextcloud (`.app-navigation-entry`, `.button-vue--primary`…), jamais `data-v-…`, jamais de longue chaîne qui épouse la structure d'un écran, spécificité minimale, `!important` seulement contre une valeur en dur de Nextcloud.
3. **Une règle propre à une version** va dans le fichier `-vNN` correspondant, jamais dans la base.
4. **CSS plutôt que JavaScript** : un script ne se justifie que si le CSS ne peut pas le faire (ou ne le peut qu'à un coût d'affichage inacceptable, voir 7), et il doit être sans effet de bord et tolérer l'absence de l'élément visé.
5. **Aucune dépendance cachée** : ni ressource externe, ni classe interne de Nextcloud (`OC\…`), ni script en ligne.
6. **Vérifié automatiquement** : tests unitaires, test navigateur, Psalm, REUSE, matrice de captures 34/35/36 rejouable à chaque nouvelle version.
7. **Performance d'affichage** : le thème ne doit pas rendre Nextcloud perceptiblement plus lent que sans lui.
   - `:has()` s'écrit librement dans les sources (fonctions `reglage()`, `$fenetres`…), mais aucune feuille livrée ne garde un `:has()` hors de l'élément ciblé : dans Chromium, une seule règle « `X:has(…) … cible` » fait recalculer le style de tous les éléments qui ressemblent à sa cible à chaque modification du DOM. La compilation (`scripts/lower-has.js`) évalue ce que le serveur sait déjà (feuille de l'app, section des réglages) et confie le reste à des jetons posés par `js/azure-has.js` ; ne pas contourner cette étape.
   - Un `:has()` sur l'élément ciblé ne doit pas citer l'attribut `class` ou `style` (`[class*="_module_"]` des modules CSS, `[style*=…]`) : Chromium tiendrait alors chaque changement de classe de la page pour un changement possible de `:has()` (toutes les icônes recalculées à chaque fois). La compilation les confie aux jetons quand l'élément de départ porte une classe ou un identifiant, et signale les autres (« attention, :has() sujet qui cite class/style »), à réécrire.
   - Pas de `:is()` à plusieurs classes comme dernier composé (« `:is(.a, .b, .c) { … }` ») : Chromium ne sait pas ranger une telle règle et l'essaie sur chaque élément ; une liste simple (`.a, .b, .c`) a le même poids quand les classes pèsent autant.
   - Transitions : une seule forme, `transition: var(--az-transition)` (`transition-douce()` dans les sources) : couleurs, fond, bordure, contour, remplissage en 100 ms, opacité et transformation en 160 ms, courbe d'appui du site ; « none » sous `prefers-reduced-motion`, jamais `all`, jamais d'ombre, de filtre ni de dimension animés, aucun `will-change` permanent.
   - Une règle propre à une app va dans sa feuille (`azure-app-<app>.scss`), une règle propre à une section des réglages derrière `reglage()` : elles ne sont alors chargées que là où elles servent.

## Composants stylés une fois (2.0.0)

Un composant de Nextcloud est stylé **une seule fois**, dans `scss/composants/`, sur ses classes publiques, et inclus dans la base (`azure-theme.scss`), la feuille publique et, pour les cases, la page de connexion. Une page n'inclut plus de mixin pour le restyler : **une variation de contexte passe par une variable** posée sur l'élément ou sur un conteneur (elle s'hérite).

| Composant | Fichier | Variables de contexte |
|---|---|---|
| Bouton (NcButton 8 et 9) | `_bouton.scss` | `%az-aspect-<variante>` (n'émet que les variables `--az-btn-*`) : voir « Composants une fois » ci-dessous |
| Champ (NcInputField, NcTextField, NcPasswordField, NcTextArea, dates, champs natifs de `#content`) | `_champ.scss` | `--az-champ-contour`, `-contour-survol`, `-focus`, `-fond`, `-texte` ; gabarits `%az-champ-*` : voir « Composants une fois » ci-dessous |
| Liste déroulante (NcSelect, vue-select) | `_selection.scss` | gabarits `%az-liste-*` : voir « Composants une fois » ci-dessous |
| Case, radio, interrupteur (NcCheckboxRadioSwitch, `input.checkbox + label`) | `_case.scss` | `--az-case-dense: 1` : rangée compacte (hauteur de son texte, 24 px au moins, sans marge ni fond de survol, glyphe de 20 px à 8 px du libellé) ; absente : rangée de Nextcloud (hauteur de la zone cliquable, fond de survol) |
| Choix segmenté (NcCheckboxRadioSwitch variante bouton, NcRadioGroup + NcRadioGroupButton) | `_segment.scss` | — (cadre de 1 px `--color-border`, pavés de la zone cliquable cadre compris, 4 × 16 px de marge, 12 px côté icône, texte 15/20 centré, écart de 2 px ; choisi : `--color-primary-element`) ; les onglets de la barre latérale n'en sont pas |
| État désactivé (boutons, cases, champs, listes, choix segmentés) | `_desactive.scss` | jetons `$az-desactive-*` et `--az-desactive` (une valeur par thème et par champ de couleur) : état « éteint » — surface canvas, texte et icône à 3–4:1, contour discret (1,7–1,9:1 ; filet de la page pour un bouton), marque cochée ou pavé choisi en gris plein, jamais bleu ; opacité 1, curseur « interdit », ni survol ni focus. Jamais pris pour un contrôle utilisable. Chaque composant l'applique ; une page ne le redessine pas |
| Note (NcNoteCard) | `_notecard.scss` | `--az-note-marge` (marge verticale, 16 px), `--az-note-largeur` (`fit-content` ; `100%` pour une note pleine largeur) |
| Badge, compteur (NcCounterBubble) | `_badge.scss` | — (couleurs par les variables de Nextcloud) |
| Avatar à initiales (NcAvatar) | `_avatar.scss` | `--az-avatar-teinte` (part de la teinte dans les lettres, 40 %) |
| État vide (NcEmptyContent) | `_etat-vide.scss` | `--az-vide-pastille` (diamètre du médaillon), `--az-vide-icone` (côté de l'icône), `--az-vide-ecart` (espace sous le médaillon) |
| Nom en liste (NcListItem) | `_liste.scss` | — (les listes qui ne sont pas des NcListItem citent `$az-g-liste`) |
| Fenêtre (NcModal, NcDialog) | `_fenetre.scss` | — ; deux mixins : `fenetre` (croix ronde de 40 px, titre « titre de carte » 17 px en 700, aligné au début, en tête du bloc des fenêtres de la base) et `fenetre-cadre` (voile nuit/50 unique, rayon 24 px, filet `line`, ombre float, pied qui passe à la ligne ; sous 640 px, petite fenêtre (`.modal-wrapper--small` : confirmations) en carte centrée à 16 px des bords, rayon 24, boutons en bas, fenêtre normale ou grande en plein écran ; dans la feuille finale `azure-cadre.css`). Contenu (`.dialog__content`) et pied (`.dialog__actions`) de **toutes** les fenêtres à 16 px des bords, alignés sur le titre : une fenêtre ne pose pas sa propre marge latérale (sinon 16 + la sienne), elle règle seulement le haut et le bas |
| Menu, popover (NcActions, NcPopover) | `_menu.scss` | — (feuille finale) ; l'entrée qui a le focus (`li.active`, posée dès l'ouverture) a le fond du survol, la teinte est réservée à l'entrée enfoncée (`.action-button--active`) |
| Bulle d'aide (v-tooltip) | `_bulle.scss` | — (feuille finale ; les bulles natives `title` ne se stylent pas) |
| Toast (@nextcloud/dialogs) | `_toast.scss` | — (feuille finale ; nouveau composant de Nextcloud 35 : `azure-theme-v35.scss`) |

Règles : couleurs par les **variables de Nextcloud** (dans un champ de couleur, le composant suit le champ) ; poids juste suffisant pour passer devant la règle injectée du composant (`body` devant la classe), `:where()` quand Nextcloud donne déjà la valeur ; jamais d'`outline: 0` sur `:focus-visible` ; le dessin d'une case est porté par `.checkbox-radio-switch__icon` (le glyphe de Nextcloud reste dans la page, invisible, et revient sous `forced-colors`).

## Jetons (2.0.0)

**Un jeton = un rôle = une valeur par thème.** Les jetons sont la seule source des valeurs : couleurs, rayons, espacements, tailles, graisses, durées. Ils vivent dans `scss/jetons/` et existent sous deux formes :

- **à la compilation** : `$az-*` (transmis par `@use '../variables' as *`), ou `az-couleur(<rôle>, <thème>)` / `az-champ(<champ>, <rôle>)` quand il faut la valeur d'une couleur (palette, page de connexion) ;
- **à l'exécution** : propriétés CSS `--az-*`, posées par la palette (`scss/_palette.scss`) partout où elle pose les variables de Nextcloud (page entière et sous-arbres que Nextcloud force dans un thème). Un champ de couleur les redéfinit localement : une règle qui écrit `var(--az-ink)` suit le champ sans rien ajouter.

Ordre de préférence dans une règle : **variable officielle de Nextcloud** (`--color-*`, `--border-radius-*`, `--default-clickable-area`…) → **jeton** (`var(--az-*)`, `$az-*`) → jamais une valeur en dur. Les variables de Nextcloud qui ont un rôle sont elles-mêmes alimentées par les jetons (palette).

### Couleurs (`scss/jetons/_couleurs.scss`)

| Jeton | Clair | Sombre | Variable Nextcloud alimentée |
|---|---|---|---|
| `--az-paper` | `#FFFFFF` | `#0B0F1C` | `--color-main-background` |
| `--az-canvas` | `#EEF2F7` | `#0F1626` | `--color-background-hover` |
| `--az-canvas-alt` | `#E4EAF2` | `#141D30` | `--color-background-dark` |
| `--az-rail` (fond de la navigation des apps) | `#EEF2F7` | `#0F1626` | — (fond du champ dans le cadre Profond) |
| `--az-line` | `#D9E1EB` | `#24304A` | `--color-border` |
| `--az-line-fort` (contours de champ, ≥ 3:1) | `#85878E` | `#7C808A` | `--color-border-maxcontrast` |
| `--az-ink` | `#0B0F1C` | `#EDF2F9` | `--color-main-text` |
| `--az-muted` | `#485268` | `#AAB4CA` | `--color-text-maxcontrast` |
| `--az-azure` (fonds, boutons ; fixe) | `#0078D4` | `#0078D4` | `--color-primary-element` |
| `--az-azure-hover` | `#005CAA` | `#005CAA` | `--color-primary-element-hover` |
| `--az-azure-text` (liens, icônes d'accent) | `#0062AD` | `#3D9FF0` | — |
| `--az-azure-deep-text` | `#00509E` | `#8CC8F8` | `--color-primary-element-light-text` |
| `--az-teinte` (azure/10, actif) | `#E6F2FB` | `#08294A` | `--color-primary-element-light` |
| `--az-teinte-forte` (azure/18, sélection) | `#D1E7F7` | `#0C2845` | — (Nextcloud : `#0B2E52` en sombre) |
| `--az-focus` | `#0062AD` | `#3D9FF0` | — (blanc dans un champ coloré) |
| `--az-err` / `--az-err-fond` | `#B91C1C` / `#F8E8E8` | `#F87171` / `#231924` | — |
| `--az-ok` / `--az-ok-fond` | `#047857` / `#E6F2EE` | `#34D399` / `#0F2328` | — |
| `--az-attention` / `--az-attention-fond` | `#92400E` / `#F4ECE7` | `#F0A857` / `#221E22` | — |
| `--az-danger` / `--az-danger-hover` (bouton plein, fixe) | `#B91C1C` / `#991B1B` | idem | — |
| `--az-float` (ce qui flotte : menus, fenêtres, toasts) | ombre float claire | ombre float sombre | — |
| `--az-voile` (fenêtres) | `rgba(11, 26, 48, .5)` | idem | — |

**Jetons de compatibilité** (valeurs du thème 1.x sans rôle de la liste ci-dessus, à résorber par les lots de la 2.0.0) : `--az-marche` (canvas en clair, canvas-alt en sombre), `--az-line-bouton`, `--az-ink-80`, `--az-defil-piste`, `--az-bleu-25`, `--az-sur-azure`, `--az-sur-etat`, `--az-bulle-ok|alerte|erreur`, `--az-appel-surface|line`, `--az-blanc`, `--az-voile-20`, `--az-ombre-nulle`, `--az-degrade-vertical`, `--az-ruban`, `--az-filtre-*` (filtres de coloration d'icône, à remplacer par `currentColor`).

**Anciens noms** (`$colour-forground`, `$main-page-bg`, `$theme-divider`…, hérités de Nexeno) : des **alias** dans `scss/_themes.scss` (`$colour-forground: var(--az-ink)`), gardés le temps de la migration. Ne plus en écrire. Les propriétés `--colour-*` de la 1.x ne sont plus émises.

### Champs de couleur (`scss/jetons/_champs.scss`)

Trois champs du site, identiques en clair et en sombre : **profond** `#004687` (cadre), **azur** `#0067B5` (chapitres, sélection, bas des pages invité), **nuit** `#0B1A30` (bulles, visionneuse). Un champ est un **bloc de variables** posé sur un conteneur : `@include champ(<nom>)` redéfinit localement la liste fermée des variables de Nextcloud (`--color-main-background`, `--color-main-text`, `--color-text-maxcontrast`, `--color-background-hover|dark|darker`, `--color-border*`, `--color-primary*`, `--color-primary-element*`, `--color-placeholder-*`, `--color-text-error|success|warning`, `--color-border-error|success`, `--color-loading-*`, `--background-invert-if-dark|bright`) et les jetons `--az-*` correspondants ; `champ(<nom>, $entete: true)` ajoute `--color-background-plain*`. Tout ce que le conteneur contient suit, composants de Nextcloud et apps tierces compris, sans règle par app.

| Rôle dans le champ profond | Valeur | Contraste sur le fond |
|---|---|---|
| fond (`--az-fond-champ-couleur`, `--az-rail`, `--color-main-background`) | `#004687` | — |
| texte (`--az-ink`) | `#FFFFFF` | 9,4:1 |
| texte secondaire (`--az-muted`) | `#B9D3EE` | 6,1:1 |
| marche de ton des champs de saisie (`--az-paper`) | `#003A72` | — |
| survol (`--az-canvas`, `--az-canvas-alt`) | `#00366A` | — |
| filet (`--az-line`) | `#2869A5` | décoratif |
| contour de champ et de bouton (`--az-line-fort`, `--az-line-bouton`) | `#6FA3D4` | 3,5:1 |
| texte d'accent (`--az-azure-text`) | `#8CC4EE` | 5,1:1 |
| bouton principal (`--az-azure` / `--az-sur-azure`, `--color-primary-element` / `-text`) | `#FFFFFF` / `#004687` | 9,4:1 |
| teinte : compteur, bouton secondaire, sélection (`--az-teinte`) | blanc à 14 % | texte blanc 6,5:1 |
| survol d'un bouton d'icône (`--az-survol-icone`) | blanc à 12 % | — |
| focus clavier (`--az-focus`) | `#FFFFFF` | 9,4:1 |
| erreur / succès / attention | `#FECACA` / `#86EFAC` / `#F0A857` | 6,9 / 7,1 / 4,9:1 |

Règles d'un champ :
- **Le bleu de marque s'y inverse** : bouton principal, case cochée et anneau de focus sont blancs (`--btn-fond` / `--btn-texte` du site). Un bouton lit `--color-primary-element*` (ou `--az-azure` / `--az-sur-azure`) : il s'inverse sans règle propre.
- **`--color-main-background` reste le fond du champ**, pas sa marche de ton : ce que Nextcloud ou une app peint « à la couleur du fond » (bloc collant, cache de défilement) s'y fond sans couture.
- **Élément actif** : pastille blanche, texte du champ (`@include champ-pastille(<nom>)` inverse localement les variables : compteur, icône et boutons de l'entrée suivent).
- **Couleur donnée par l'utilisateur** (pastille d'agenda ou de liste) : anneau de 1 px à la couleur du texte, pour qu'elle se détache du champ quelle qu'elle soit.
- **Flottant ancré dans un champ** (menus de l'en-tête, résultats de la recherche) : feuille « papier » ; la palette lui rend les variables de la page (`scss/_palette.scss`, sélecteurs `#header .header-menu__wrapper` et `#header .unified-search-modal-root`).

### Cadre (`scss/cadre/`)

Un seul cadre, **Profond**, l'apparence du thème en clair comme en sombre (aucun choix, ni pour les comptes ni pour l'administrateur) :

| Cadre | En-tête | Navigation des apps | Feuille de contenu |
|---|---|---|---|
| **Profond** | champ profond | champ profond, élément actif en pastille blanche | coin haut de début arrondi (24 px) au creux du « L » ; deux coins sur une page sans navigation |

Les pages publiques (partages par lien, formulaires…) ont l'en-tête en champ profond, sans navigation, et la feuille aux deux coins hauts arrondis (`scss/azure-public.scss`, mêmes briques).

- Les coins de la feuille sont **dessinés par le cadre** (quart de disque évidé à la couleur du champ, pseudo-élément `::after` de `#header` et de la navigation), jamais découpés dans le contenu : aucune dépendance à l'ossature d'une app. À plat sous 1024 px.
- Le champ ne va qu'à la **navigation de la page** : une navigation imbriquée dans le contenu ou dans une fenêtre (historique de l'Assistant) garde les couleurs de la page.
- Sous 1024 px la navigation est un **tiroir** : même champ, et un voile (`--az-voile`) sur le contenu resté visible.
- Aucun filet entre un champ et la feuille : la couleur sépare.
- Le logo de l'en-tête est blanc dans le champ (variable de Nextcloud `--background-image-invert-if-bright`) ; un logo personnalisé (Theming) est affiché tel quel : prévoir sa version claire.

### Formes, espacements, typographie, mouvement

| Famille | Jetons |
|---|---|
| Rayons (`_formes.scss`) | `$az-r-xs` 6 px (cases, vignettes, étiquettes) · `$az-r-md` 12 px (champs, menus, navigation, onglets) · `$az-r-lg` 16 px (cartes, panneaux, menus flottants) · `$az-r-xl` 24 px (fenêtres, grands conteneurs) · `$az-r-pill` 999 px (boutons, badges) ; rien d'autre ; un seul rayon dérivé, `$az-r-case-coeur` (4,2 px) : le rayon de la case du composant ramené à la case de 14 px des gabarits du cœur |
| Espacements (`_espaces.scss`) | grille de 4 px : `$az-s-1` 4 · `$az-s-2` 8 · `$az-s-3` 12 · `$az-s-4` 16 · `$az-s-5` 24 · `$az-s-6` 32 · `$az-s-7` 48 · `$az-s-8` 64 |
| Graisses (`_typo.scss`) | `$az-g-normal` 400 (texte) · `$az-g-liste` 500 (rôle « nom en liste », rien d'autre) · `$az-g-semi` 600 (libellés, boutons, actif) · `$az-g-gras` 700 (titres de carte) · `$az-g-affiche` 800 (titres de page et de section) |
| Tailles (`_typo.scss`) | `$az-t-meta` 13 px · `$az-t-dense` 14 px (tableaux denses) · `$az-t-corps` 15 px (= Nextcloud) · `$az-t-carte` 17 px · `$az-t-section` 20 px · `$az-t-page` 24 px · `$az-t-affiche` 28 à 40 px · `$az-t-affiche-connexion` 32 à 56 px (pages invité seulement) ; en px (la racine de Nextcloud est à 15 px) |
| Mouvement (`_mouvement.scss`) | `$az-duree-vive` 100 ms · `$az-duree` 160 ms · `$az-duree-pose` 220 ms · `$az-ease` `cubic-bezier(.23, 1, .32, 1)` · `$az-ease-pose` `cubic-bezier(.16, 1, .3, 1)` |

Toutes existent aussi en `--az-r-md`, `--az-s-4`, `--az-g-semi`, `--az-t-meta`, `--az-duree`… Les anciens noms (`$rounded-*`, `$text-*`, `$leading-*`, `$font-*`) sont des alias ; leurs noms mentent (`$rounded-8` = 12 px, `$text-12` = 13 px).

### Normalisation (2.0.0)

Les valeurs hors charte héritées de la 1.x ont été ramenées sur les jetons, partout :

- **Rayons** : 3 et 4 px → 6 px (`$az-r-xs`), 10 px → 12 px (`$az-r-md`), 28 px → 24 px (`$az-r-xl`).
- **Tailles** : 14 px → 15 px (corps), sauf cellules et rangées de tableau, compteurs, détails et sous-titres de liste (14 px, `$az-t-dense`) ; 18 et 16 px → 17 px (titre de carte) ; 30 px → 24 px (titre de page) ; 10 px → 13 px ; `0.9375rem` → 15 px, `0.875rem` → 13 px (la racine de Nextcloud est à 15 px : un rem du site n'y vaut pas la même chose).
- **Graisses** : la 500 devient 600 quand la règle désigne en majorité un bouton, un libellé, un titre (y compris le titre d'un état vide), un élément actif, sélectionné ou non lu, un onglet, un badge, un compteur ou le fil d'Ariane ; 400 sinon (texte, entrées de menu, textes indicatifs). Les noms principaux des éléments de liste ont ensuite reçu leur rôle propre, en 500 (« nom en liste », section « Typographie »).
- **Espacements** (gap, padding, margin) : 3, 5, 6, 7, 9, 10, 11, 13, 14 et 15 px → multiple de 4 le plus proche, à égalité celui de la grille de 8 (6 → 8, 10 → 8, 14 → 16). Les grandes valeurs d'alignement (26, 30, 34 px…) sont laissées aux lots des composants.
- **Transitions** : une seule forme (voir « Durabilité ») ; **approche de lettres** de 0,005 em retirée.

### Composants une fois (2.0.0)

Un composant est stylé **une seule fois**, sur ses classes publiques ; une variation de contexte passe par une **variable**, jamais par une recopie du style.

- **Bouton** (`scss/composants/_bouton.scss`, inclus en tête de `azure-theme.scss` et de `azure-public.scss`) : les variantes de
  @nextcloud/vue 8 (`.button-vue--vue-<type>`) et 9 (`.button-vue--<variante>`) reçoivent chacune un **aspect** (`--az-btn-fond`,
  `-filet`, `-texte`, et leurs `-survol`), posé avec une spécificité nulle (`:where`) ; une règle unique de **couleurs** et une de
  **forme** les lisent (spécificité (0,3,0) au repos, (0,5,0) au survol : juste au-dessus des règles du composant de Nextcloud,
  injectées après nos feuilles ; une règle d'app, chargée après, l'emporte à poids égal).
- Le bouton principal prend ses couleurs dans `--color-primary-element`, `-hover` et `-text` : un champ de couleur qui redéfinit ces
  variables (navigation du cadre Profond) l'inverse sans règle propre. Aucune couleur en dur.
- **Autre aspect dans un contexte** (« Annuler » tertiaire cerclé dans une fenêtre, action principale d'une navigation) :
  `@extend %az-aspect-<primaire|secondaire|danger|succes|attention|danger-contour|attention-contour|sur-image>` (n'émet que les
  variables) ; un élément qui n'est pas un bouton en boîte (tertiaire, ancien `<button>`) prend aussi `%az-bouton-couleurs` et
  `%az-bouton-forme`. Chaque gabarit n'est écrit qu'une fois par feuille, avec la liste des sélecteurs qui l'étendent. Dans une
  requête média (où `@extend` ne passe pas), déclarer les variables `--az-btn-*`.
- **Champs et listes déroulantes** (`scss/composants/_champ.scss`, `_selection.scss`, inclus en tête de `azure-theme.scss`) :
  NcInputField / NcTextField / NcPasswordField (`.input-field`), NcTextArea (`.textarea`), NcSelect / vue-select (`.v-select`),
  dates (`.mx-input`, `.dp__input`, NcDateTimePickerNative) et champs natifs de `#content`. Aspect = variables `--az-champ-*`
  (contour, contour au survol, focus, fond, texte) posées sur la boîte avec une spécificité nulle (`:where`) ; l'erreur et le
  succès ne font que les redéfinir. Le survol et le focus changent la variable du contour : un contexte de poids plus fort les garde.
- **Autre contexte** où une app redessine le champ : `@extend %az-champ-saisie` (NcInputField), `%az-champ-zone` (NcTextArea),
  `%az-champ-date`, `%az-liste-boite` et `%az-liste-valeur` (liste fermée et sa valeur) ; mise en page propre au contexte :
  `%az-champ-colle` (sans la marge haute de @nextcloud/vue 9), `%az-zone-quatre-lignes`, `%az-liste-colle` (ni largeur minimale
  ni marge), `%az-liste-libelle` (libellé au-dessus, à 8 px), `%az-liste-sans-marge`. Dans une requête média, écrire la déclaration.
- Les mixins de champ de la 1.x (`input`, `textarea-field`, `datepicker`, `single-select`, `select-field`, `select-box`,
  `select-dropdown-menu`) n'existent plus.
- Les mixins de case et de note de la 1.x (`secondary-checkbox`, `checkbox-radio-switch`, `checkbox-radio-switch-icon`,
  `notecard`) n'existent plus (composants `_case.scss` et `_notecard.scss`, section « Composants stylés une fois »).
- Les mixins de bouton de la 1.x (`outline-button`, `primary-button`, `white-button`, `error-button`, `warning-button`,
  `error-outline-button`) n'existent plus.

### Contrôles à la compilation

- `scripts/budget.js` (fin de `npm run build`) : poids des feuilles, `!important`, profondeur et spécificité des sélecteurs, filtres de coloration, sélecteurs `[class*=…]`, valeurs distinctes (rayons, tailles, graisses, transitions), jetons de `azure-has.js`, signalements stylelint, focus clavier neutralisé sur une case (`outline: 0` sur `:focus-visible` ou `:focus-within` : seuil 0). Les seuils de `scripts/budget.json` sont des **garde-fous contre toute hausse** : la compilation échoue si une mesure dépasse le sien ; un lot qui fait baisser une mesure abaisse son seuil. La cible 2.0.0 est imprimée à côté.
- stylelint, règles de valeurs (en avertissement tant que l'existant n'est pas résorbé, comptées par le budget) : rayon, taille ou graisse écrits en dur, espacement hors de la grille de 4 px, transition hors jeton. `npm run stylelint:valeurs` les liste ; `color-no-hex` est une erreur partout sauf dans `scss/jetons/`, `_themes.scss`, `_variables.scss` et `_palette.scss`.
- `tests/browser/contrat.mjs` : contrat de sélecteurs (`contrat.json`) vérifié sur 34 et 35 ; `tests/browser/ecrans.mjs` : écrans du parcours de référence (non-régression visuelle).

## Structure du code

- `scss/jetons/` : jetons (couleurs, champs, formes, espacements, typographie, mouvement) ; seul endroit où une valeur s'écrit en clair.
- `scss/_palette.scss` : variables Nextcloud par thème, alimentées par les jetons, et propriétés `--az-*` (ne pas modifier sans raison).
- `scss/_themes.scss` et `scss/_variables.scss` : anciens noms (`$colour-*`, `$rounded-*`, `$text-*`, `$font-*`), alias des jetons.
- `scss/composants/` : composants stylés une seule fois sur leurs classes publiques (boutons, champs, listes déroulantes, cases, notes, badges, avatars, états vides, nom en liste, fenêtres, menus, bulles, toasts) ; variations par variables.
- `scss/ui/_modal.scss` : fenêtres **transverses** seulement (sélecteur de fichiers, paramètres d'app, recherche unifiée, mot de passe, fenêtres « secondaires », popovers, carte de profil). Une fenêtre qui ne s'ouvre que dans une app va dans la feuille de cette app (`scss/<app>/…-fenetres.scss` ou un mixin de l'app, inclus en tête de `azure-app-<app>.scss`) ; celle d'une page de réglages porte la condition de sa page (`reglage-lien()`), `lower-has.js` ne la garde que dans la variante de sa section. Un contenu reconnu à sa propre classe n'a pas besoin de la condition de sa fenêtre (`$fenetres`) : `&:is(.modal-container)` en garde le poids sans la recopier dans chaque sélecteur.
- `scss/settings/_mixins.scss` : derniers gabarits partagés de la 1.x (avis de développement, carte, titre de carte, aide) ; les contrôles (boutons, champs, listes, cases, notes) sont tous dans `scss/composants/`.
- `scss/<zone>/_<zone>.scss` : règles par app ; `_<zone>-v35.scss` etc. pour une version précise de Nextcloud.
- `scss/azure-theme.scss` : base commune, chargée sur toutes les pages connectées (composants partagés et tout ce qu'une app affiche hors de ses pages).
- `scss/azure-app-<app>.scss` : règles chargées sur les seules pages de l'app `<app>` (identifiant Nextcloud) ; en cas de doute, la règle va dans la base.
- `scss/azure-cadre.scss` : règles communes finales (cadre, colonne des réglages), chargées après la feuille de l'app.
- `scss/cadre/` : le cadre Profond, à la fin de `azure-cadre.scss` (feuille à part jusqu'au lot performances de la 2.0.0, chargée après les compléments -ncNN ; fondue pour une requête de moins par page, même cascade, contrôlée à chaque compilation par `scripts/cadre-cascade.js` et sa liste relue `scripts/cadre-cascade.json`) ; c'est d'abord un bloc de variables (`champ(profond)` de `scss/jetons/_champs.scss`) posé sur `#header` et sur la navigation de la page, complété par les briques de `cadre/_champ.scss` (pastille de l'élément actif, compteurs, coins de la feuille, tiroir), que reprend aussi l'en-tête des pages publiques.
- `scripts/lower-has.js` : retire des feuilles compilées les `:has()` hors de l'élément ciblé, sans changer la spécificité (vérifié à chaque compilation) ; écrit les variantes par section de la feuille des réglages et `js/azure-has.js` (moteur `src/azure-has.js` + table des jetons).
- `scripts/optimize-css.js` : allège chaque feuille compilée sans changer la cascade (vérifié à chaque compilation).
- Requêtes : une feuille vide (variante de section ou complément sans règle) n'est jamais demandée (`PageAssets::isEmptySheet`). (Les traductions du script, elles, restent demandées sur chaque page : Nextcloud les ajoute d'office avec tout script d'app, `OCP\Util::addScript`.)
