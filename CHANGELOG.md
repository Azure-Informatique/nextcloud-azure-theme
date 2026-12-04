<!--
  - SPDX-FileCopyrightText: 2026 Nexeno contributors
  - SPDX-FileCopyrightText: 2026 Azure Informatique
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
# Journal des modifications

Les changements notables de ce projet sont consignés dans ce fichier.

## 2.0.3

Version corrective de la 2.0.2 : défauts d'affichage signalés en production, surtout au téléphone (Formulaires, partage de Fichiers, Contacts, barres latérales), sans autre changement.

### Corrections
- **Formulaires, titre des résultats** : il passe à la ligne dans l'écran. Formulaires donne à l'en-tête des résultats toute la largeur plus un retrait de 40 px ; au téléphone (ou à côté d'une barre latérale), l'en-tête dépassait de 20 px à droite et un titre long était coupé au bord. Le titre garde sa place à gauche et 20 px d'air à droite ; rien ne change quand la colonne tient (tablette, ordinateur).
- **Formulaires, « Résumé / Réponses »** : tant qu'un formulaire n'a aucune réponse, Formulaires désactive ce choix ; le thème peignait le pavé choisi en gris plein (3,5:1). Le pavé choisi d'un choix segmenté désactivé prend la teinte Azure pâle, texte Azure (7:1 en clair, 8,2:1 en sombre) : on lit le choix en cours sans le confondre avec un choix actif.
- **Formulaires, « Créer une feuille de calcul »** : passé à la ligne au téléphone, le bouton collait aux pavés « Résumé / Réponses » (0 px) ; 8 px les séparent, rien ne change quand tout tient sur une ligne.
- **Formulaires, « Envoyer »** : le bouton finissait à 5 px du bord de l'écran au téléphone, 39 px au-delà des champs ; il s'arrête sur le bord droit des champs, au téléphone comme sur ordinateur, formulaires publics compris.
- **Formulaires, barre latérale › Partage** : « Lien interne » et sa description touchaient la rangée suivante (2 px) ; 17 à 22 px séparent désormais les textes de deux rangées, tous les libellés ont le même interligne (20 px), et les icônes sont centrées dans leurs pastilles (6 px trop à droite au doigt, l'icône « personnes » sortait du rond). Les boutons de copie restent où Formulaires les place (deux sur le lien de partage, un sur le lien interne).
- **Fichiers, barre latérale › Partage** : au doigt, la ligne d'un partage retrouve ses proportions. La cible de 44 px de « Peut modifier » passait par la hauteur du bouton : le nom remontait 15 px au-dessus de l'avatar, 12 px de vide le séparaient de « Peut modifier ». La cible garde ses 44 px, autour d'un bouton dessiné à 28 px : nom 7 px au-dessus de l'avatar, 4 px d'écart, comme à la souris. « Peut modifier » est aligné sur le nom (5 px de décalage auparavant, partout).
- **Contacts, nouveau contact au téléphone** : l'avatar passe au-dessus, Nom, Fonction et Société prennent toute la largeur. Contacts fige la case de l'avatar à 150 px sous 1 024 px ; les champs tenaient dans la moitié droite de l'écran, à plus de 100 px de l'avatar. La fiche en lecture et les écrans larges ne changent pas.
- **Barres latérales en plein écran au téléphone** : plus de liseré clair le long du bord gauche. Le filet qui sépare la barre du contenu restait quand la barre occupe tout l'écran (jusqu'à 512 px, comme Nextcloud).

### Non modifié
- **Contacts, « Nom » dans le champ Nom d'un nouveau contact** : c'est la vraie valeur du contact. Contacts crée chaque nouveau contact avec ce nom provisoire ; l'étiquette remonte dans le cadre parce que le champ est rempli. Identique sans le thème.

### Mise à jour
- Aucune action particulière : mettre à jour depuis l'App Store, ou remplacer le dossier de l'application puis lancer `occ upgrade`.

## 2.0.2

Version corrective de la 2.0.1 : trois défauts d'affichage signalés en production, sans autre changement.

### Corrections
- **Partage, vue détaillée d'un partage** : « Mettre à jour le partage » est aligné sur « Annuler », au-dessus de lui, à gauche comme à droite, sur ordinateur comme au téléphone. Files_sharing écarte chaque bouton du précédent par une marge de 16 px, prévue pour une seule rangée ; le bouton passé seul à la ligne la gardait et commençait 16 px plus loin. Les boutons ne sont plus espacés que par l'écart de 8 px du thème.
- **Tableau de bord, widget Notes** : plus de barre de défilement quand les notes tiennent dans la carte. Notes ajoutait 8 px au-dessus de son bouton « Nouvelle note » : avec six notes, le contenu dépassait la carte de 2 px. Le bouton est posé comme celui des autres widgets, 12 px sous la liste. Une carte vraiment trop remplie défile toujours.
- **En-tête, application courante** : la pastille de survol, de focus et du menu ouvert laisse le même air avant l'icône et après le nom : 6 et 7 px mesurés, au lieu de 15 et 7 (20 et 7 sur une tablette tactile). Nextcloud centre l'icône dans un carré plus large qu'elle, dont le vide s'ajoutait au retrait de gauche. Les boutons ronds de l'en-tête (menu des applications, recherche, notifications, contacts, compte), déjà centrés, ne changent pas.

### Mise à jour
- Aucune action particulière : mettre à jour depuis l'App Store, ou remplacer le dossier de l'application puis lancer `occ upgrade`.

## 2.0.1 — HotFix

Version corrective de la 2.0.0, sans aucun changement visuel : les feuilles de style et les scripts livrés sont identiques à ceux de la 2.0.0.

### Corrections
- **Le titre des pages invité retrouve sa place dès le chargement** (connexion, double authentification, liens protégés par mot de passe, pages d'erreur). Sur un serveur Apache aux adresses réécrites (sans `index.php`), la petite feuille qui réserve la place du titre répondait 404 : son adresse se terminait par `.css`, et Apache la servait comme un fichier statique sans passer par Nextcloud. La route devient `/titre`. La feuille est servie, le titre s'affiche à sa place exacte, et le serveur n'enregistre plus un 404 à chaque page invité.

### Sécurité
- `SECURITY.md` en anglais et en français. Seule la branche 2.0.x est prise en charge ; le périmètre de l'application est précisé (feuilles de style, police locale, deux réglages, aucun appel externe, CSP de Nextcloud inchangée).

### Mise à jour
- Aucune action particulière : mettre à jour depuis l'App Store, ou remplacer le dossier de l'application puis lancer `occ upgrade`.

## 2.0.0

### Ajouts
- **Cadre bleu profond** : l'en-tête et la navigation des applications forment un même champ bleu profond, avec une pastille blanche sur l'entrée active et une feuille de contenu au coin arrondi. Il est identique en clair et en sombre, et les pages publiques (partages, formulaires, rendez-vous) ont le même en-tête.
- **Connexion et pages invité repensées** (connexion, double authentification, liens protégés par mot de passe, flux de connexion, pages d'erreur) : logo et grand titre sur fond papier, une houle, puis un champ Azure en dessous. La place du titre est réservée avant l'affichage de la page : plus rien ne saute.
- **Ouverture du tableau de bord** : la salutation en grands caractères sur un bandeau Azure, que la première rangée de cartes chevauche. Dans Fichiers, cocher des éléments transforme la rangée d'en-tête en bandeau Azure.
- **Jetons de design** : couleurs, échelle de rayons, grille d'espacement de 4 px, rôles typographiques, mouvement et anneau de focus clavier viennent d'un même jeu de jetons `--az-*` ; les anciens noms restent des alias.
- **États communs** : un état désactivé qu'on ne peut pas prendre pour un contrôle actif, des états vides avec le médaillon de la marque, et un trait d'état sur chaque type de notification (Nextcloud 34 et 35).
- **Contrôles à la compilation** : budgets de feuilles de style qui font échouer la compilation s'ils sont dépassés (`scripts/budget.js`), contrat de sélecteurs vérifié sur Nextcloud 34 et 35, contrôle de l'ordre de cascade de la feuille du cadre, et règles stylelint contre les rayons, tailles, graisses, espacements et transitions écrits en dur.

### Modifications
- **Composants stylés une fois** : boutons, champs, listes déroulantes, cases, radios et interrupteurs, choix segmentés, notes, badges, avatars, états vides, fenêtres, menus, bulles d'aide et notifications ont chacun une définition unique sur les classes publiques de Nextcloud ; les variations de contexte passent par des variables, non par des règles recopiées.
- **Valeurs normalisées** : tailles de texte distinctes 19 → 14, formes de transition 17 → 1, espacements en dur hors de la grille de 4 px 689 → 44.
- **Les tailles tactiles suivent le pointeur, non la largeur de l'écran** : cibles de 44 px sur tout écran tactile (tablettes comprises), champs à 16 px, boutons d'icône ronds dans la rangée sous l'en-tête. Au téléphone, les fenêtres passent en plein écran et les petites confirmations restent des cartes centrées.
- **Applications retravaillées** : Fichiers, Agenda, Talk, Contacts, Photos, Tableau de bord, Notes, Tâches, Formulaires, Favoris, Activité, Musique, LibreSign, Assistant, Profil et les pages de paramètres ; les feuilles de Mail, Deck et Collectives sont réécrites ; Tables, Maps, News, Livre de recettes et Cospend ne gardent que des règles ciblées.
- **Focus clavier** : un seul anneau, jamais supprimé (cases avec `outline: 0` : 24 → 0), y compris sur les cartes de Deck, Tâches, Contacts, les rangées de Fichiers et les en-têtes de tri d'Équipes.
- **Retraits** : l'entrée « Thème Azure » du menu des applications, la page de présentation et l'option d'administration `app_menu`. L'ancienne adresse (`/apps/azure_theme/`) redirige vers *Apparence et accessibilité* ; une étape de mise à jour supprime les réglages devenus inutiles et conserve la variante de chaque utilisateur et l'option de la page de connexion.

### Corrections
- **Agenda** : en vue Mois, les barres de plusieurs jours ne recouvrent plus l'évènement suivant ; « Trouver un horaire », la vue Année et la fenêtre d'un évènement tiennent dans l'écran au téléphone.
- **Contacts** : le bouton « retour » du téléphone ne chevauche plus la fiche.
- **Talk** : la barre du haut d'une conversation est lisible au téléphone, avec des cibles de 44 px.
- **Fichiers** : plus de bande vide au-dessus du tableau dans un dossier sans Readme ni recommandations ; le nom de la vue n'est plus réduit à « D.. » à côté d'un long bouton d'action au téléphone.
- **Fenêtres au téléphone** : la croix de fermeture est visible et cliquable, et l'en-tête prend la couleur de la fenêtre.
- **Notifications** : le bouton « Annuler » garde son libellé entier au téléphone (Nextcloud 34).
- **Deck** : les étiquettes restent reconnaissables en thème sombre (pastilles teintées, contraste d'au moins 12:1).
- **Connexion** : plus de saut de mise en page à l'affichage ; code de double authentification à la taille du champ.
- **Retours de production** : notifications (toasts) sobres et colorées selon leur nature, lisibles en clair comme en sombre ; boutons du message de statut espacés et centrés ; cartes du tableau de bord centrées ; recherche unifiée : bouton des services connectés entier ; textes des champs de connexion centrés ; politiques de mots de passe espacées ; page Système (serverinfo) réorganisée (réseaux, disques, extensions PHP, pool FPM) ; bloc de quota de Fichiers aligné ; boutons des barres latérales de Notes, Contacts et Favoris espacés ; icônes des listes de Tâches ; filet de la barre latérale de Musique ; loupe de la barre latérale de Talk centrée ; onglets Partage et Activité en cases ; barre de conflit de l'éditeur de texte aérée et centrée ; barre du haut de Talk au téléphone qui contient toutes ses commandes (Nextcloud 34).

### Performances
- **Feuilles de style livrées : 6,74 Mo → 2,49 Mo (−63 %)** ; feuille commune 858 → 288 Ko (gzip 56,1 → 27,7 Ko) ; CSS du thème sur Fichiers (Nextcloud 34) 960 → 398 Ko (gzip 66,9 → 41,3 Ko).
- Déclarations `!important` 8 158 → 2 680 ; déclarations `filter` servant à colorer les icônes 724 → 83 ; sélecteurs `[class*=…]` 4 154 → 1 053 ; blocs de déclarations recopiés 419 → 53 Ko.
- Une requête de moins sur chaque page connectée (la feuille du cadre est fondue dans une autre feuille), et les feuilles vides ne sont plus demandées.
- Feuilles d'application réécrites : Mail 157 → 4 Ko, Deck 120 → 1,5 Ko, Collectives 41 → 0,8 Ko, Photos 118 → 43 Ko ; l'ancienne feuille de Cospend (92 Ko) est supprimée.

## 1.1.5

### Corrections
- **Sites externes, fenêtre « Configurer le site »** et **Stockages externes, fenêtre « Ajouter un stockage »** : les champs étaient collés au bord gauche de la fenêtre alors que le titre et les boutons avaient une marge. Contenu et boutons sont désormais alignés sur le titre, à 16 px de chaque bord. Dans « Ajouter un stockage », le libellé du premier champ ne chevauche plus le filet sous le titre. Ordinateur et téléphone.
- **Tableau de bord au téléphone** : le statut et la météo étaient sur une même ligne, et une météo au libellé long débordait de l'écran à droite. Ils sont de nouveau l'un sous l'autre, centrés ; un libellé très long se termine par « … ». Rien ne change sur ordinateur.
- **Sélecteur de fichiers en thème sombre** (Assistant, Fichiers › Déplacer ou copier…) : le « + » du bouton « Nouveau » était noir sur le bleu du bouton ; il est blanc, comme le texte, dans les deux thèmes.
- **Agenda, éditeur complet d'un événement (« Plus de détails »)** sur ordinateur : la croix de fermeture touchait presque le coin arrondi de la fenêtre, ce qui se voyait surtout au survol. Elle est placée comme dans les autres fenêtres (10 px du haut, 16 px de la droite). Rien ne change au téléphone, où l'éditeur est en plein écran.
- **Contacts, en-tête de la fiche** : en modification, le bloc Nom / Fonction / Société était 13 px plus haut que le centre de l'avatar, à cause d'une zone d'actions vide sous les champs. Cette zone est masquée quand elle ne contient aucune action : le bloc est centré sur l'avatar, en modification comme pour un contact sans e-mail ni téléphone. Ordinateur et téléphone.
- **Fichiers, onglet Partage en thème sombre** : dans les pastilles bleues « Lien interne » et « Créer un lien de partage public » (puis « Lien de partage »), le dessin de l'icône était noir. Il est blanc, comme en thème clair, grâce à la variante d'origine fournie par Nextcloud. La pastille grise « Autres utilisateurs ayant accès » ne change pas.
- **LibreSign, listes de révocation des certificats** : les avatars de la première colonne étaient coupés à droite. La cellule retrouve la marge prévue par LibreSign (défaut de l'app, présent sans le thème) et l'avatar y est centré.
- **Réglages d'administration, Flux** : dans les cartes des flux disponibles, l'icône était collée en haut de la carte (13 px) mais à 32 px de son titre. Les marges sont équilibrées (20 px au-dessus, 12 px jusqu'au titre, 16 px sur les côtés et en bas), identiques pour toutes les cartes, y compris « Plus de flux » ; même chose dans les réglages personnels.
- **Réglages personnels, Disponibilités** : chaque créneau empilait l'heure de début, « à », l'heure de fin et la corbeille sur quatre lignes. Un créneau tient maintenant sur une ligne : le jour à gauche, puis « [début] à [fin] [corbeille] », et le « + » à droite (hauteur d'un jour : 157 → 60 px sur ordinateur, 241 → 121 px au téléphone). Au téléphone, les deux champs se partagent la largeur, sans débordement à 360 px, et la corbeille garde sa cible tactile de 44 px. Le bloc **Absence** occupe toute la largeur de la carte (600 px auparavant).

### Non-régression, sécurité et performances
- **Sécurité** : seules des feuilles de style changent ; aucun code PHP, JavaScript ou gabarit modifié, aucune dépendance ajoutée, aucune ressource externe. Le script d'accompagnement du thème est régénéré par la compilation avec une seule condition de plus (la fenêtre des Sites et Stockages externes). Psalm (y compris l'analyse des flux de données) et gitleaks : aucun signalement.
- **CSS compilé** comparé au paquet 1.1.4 règle par règle : seules les règles des corrections ci-dessus changent, dans les feuilles des écrans concernés.
- **Non-régression au pixel sur Nextcloud 34 et 35** (ordinateur et téléphone tactile, clair et sombre), 1.1.4 et 1.1.5 comparées dans les mêmes conditions : les écrans corrigés ne changent que dans les zones visées, et les écrans voisins (autres fenêtres, pages sans fenêtre, tableau de bord sur ordinateur, autres vues de LibreSign, flux configurés, fiche de contact en lecture, onglet Partage en clair) sont identiques.
- **Performances** mesurées en passes alternées 1.1.4 / 1.1.5 sur Nextcloud 34 et 35 (tableau de bord au téléphone, Disponibilités, Flux, Contacts, Fichiers) : aucune mesure en défaveur de la 1.1.5.

## 1.1.4

### Corrections
- **Tâches, fiche d'une tâche** : l'indication « Sélectionner un statut » n'apparaissait pas quand aucune valeur n'était encore choisie — le champ qui la porte était rétréci à zéro pixel par le thème ; il reprend sa largeur (elle était intacte sans le thème). Les listes qui affichent déjà une valeur ne changent pas.
- **Talk, nouvelle conversation au téléphone** : dans la fenêtre de création, les deux choix (conversation publique ou privée) débordaient de la fenêtre vers la droite de 32 à 35 px ; ils s'empilent désormais l'un au-dessus de l'autre et tiennent dans l'écran.
- **Talk au téléphone, actions sur un message** : la rangée de boutons qui apparaît au survol ou à l'appui débordait de l'écran à droite (le troisième bouton était coupé) ; ses boutons reviennent à la taille de Nextcloud au téléphone (24 px) et la rangée tient entièrement dans l'écran. La conversation au repos ne change pas, et le décalage de la liste qui survenait à l'ouverture du menu des actions disparaît.
- **Contacts au téléphone, croix d'effacement** : la croix qui efface une valeur (téléphone, adresse…) offrait une zone tactile de 18 px de côté ; elle monte à 24 px, sans occuper davantage de place à l'écran.
- **Notes, liste des notes** : chaque ligne ne pouvait être saisie que sur la bande de son texte (20 px de haut) ; la zone qui réagit au doigt couvre désormais toute la ligne, sans changer son aspect.
- **Tableau de bord (Nextcloud 35), fenêtre de statut** : le champ « Effacer le statut après » était écrasé à 18 px de haut (34 px sans le thème) ; il reprend la hauteur des autres champs.
- **Réglages, chevrons et croix des listes déroulantes au téléphone** (Langue et paramètres régionaux, fiche Tâches…) : leur zone tactile passe de 20 à 24 px, l'aspect à l'écran ne change pas (la marge compense).
- **Réglages d'administration, Équipes (Nextcloud 35) au téléphone** : les en-têtes de tri des colonnes offrent une zone tactile de 24 px de haut, au lieu de 20, sans changer l'aspect de la ligne.
- **Réglages d'administration, audit des partages en sombre** : l'icône de la carte « Total » retrouvait un contraste suffisant (elle passait sous le seuil de lisibilité des éléments d'interface en thème sombre).

### Présentation du projet
- **Fiche de l'app (App Store)** : huit captures en PNG (le magasin d'applications ne sert pas les captures WebP) — aperçu clair, aperçu sombre, Fichiers, Agenda, Talk, tableau de bord, téléphone et page de connexion.

### Non-régression, sécurité et performances
- **Sécurité** : seules des feuilles de style changent ; aucun code PHP, JavaScript ou gabarit modifié, aucune dépendance ajoutée, aucune ressource externe. Psalm (y compris l'analyse des flux de données) et gitleaks : aucun signalement.
- **CSS compilé** comparé au paquet 1.1.3 règle par règle : seules les règles des corrections ci-dessus changent ; le script d'accompagnement du thème est inchangé octet par octet.
- **Parcours complet 1.1.3 / 1.1.4 comparé au pixel sur Nextcloud 34 et 35** (4802 paires d'écrans : toutes les applications du parcours d'audit, ordinateur, tablette et téléphone tactile, clair et sombre) : aucun écart en dehors des éléments corrigés, aucune régression ; les 234 écarts relevés sont cantonnés aux zones des correctifs.
- **Performances mesurées sur Nextcloud 34** (12 passes alternées 1.1.3 / 1.1.4, 264 mesures, 11 écrans en ordinateur et téléphone) : aucune plage de mesures en défaveur de la 1.1.4 ; quatre plages vont dans son sens (jusqu'à 9,9 % plus vite vers l'élément utile).
- **Feuilles de style plus légères** : les règles dupliquées du menu des listes déroulantes, émises jusqu'ici une fois par feuille de réglages, ne sont plus produites qu'une fois (158 Ko de CSS en moins).

## 1.1.3

### Corrections
- **Agenda, événement en lecture seule** (agenda auquel on est abonné, par exemple un agenda Google) : l'icône du calendrier flottait seule au-dessus des dates, au milieu de la fenêtre sur ordinateur ; l'Agenda empilait l'icône et les dates. Elle est désormais dans la colonne des icônes, sur la ligne de la première date, et la ligne « Ne se répète pas » est alignée de même. Ordinateur et téléphone.
- **Agenda, champ Catégories de l'éditeur** : son libellé, posé dans le champ, collait à la bordure (2 px) ; il est aligné sur le texte des listes voisines (Statut, Lors du partage, Afficher comme).
- **Agenda au téléphone, barre du haut de l'éditeur** : la croix à gauche et *Enregistrer* à droite sur la même ligne, comme dans les applications mobiles, le titre en dessous, aligné sur les champs. Avant : *Enregistrer* seul en haut à gauche, croix et titre sur la ligne suivante.
- **Agenda au téléphone, haut de l'éditeur** : le titre, les dates (« De », « À », fuseau horaire) et la case « Journée entière » étaient décalés de 6 à 7 px vers la droite par rapport aux champs du dessous (lieu, description…) ; ils sont alignés sur le bord des champs. Le titre d'un événement modifiable reste toujours sur sa propre ligne, sur toute la largeur, sous la croix et le bouton (il venait à côté du bouton sur les téléphones de 390 px et plus).
- **Agenda, « Abandonner les modifications ? » depuis l'éditeur complet** (téléphone et ordinateur) : la fenêtre reçoit le cadre des autres confirmations ; son texte collait au bord gauche (la correction de la 1.1.1 ne couvrait que la fenêtre ouverte depuis la popup).
- **Paramètres, Intégration GitHub** (administration et personnel) : le contenu occupe toute la largeur de la carte ; le thème lui-même le bridait à 600 px.
- **Paramètres, Intégration Immich** : le formulaire occupe toute la largeur de la carte (bridé à 600 px par l'app).
- **Paramètres, Transfert de propriété** : le bloc « Transfert de fichiers » occupe toute la largeur de la carte (bridé à 450 px) ; sur ordinateur, les deux listes de comptes se partagent la largeur et la flèche est centrée sur les champs (elle était 15 px trop basse). Rien ne change au téléphone.

### Présentation du projet
- **Slogan** : « Nextcloud, upgraded by design » / « Votre Nextcloud, en version augmentée », repris dans le résumé de la fiche de l'app (App Store).
- **README** en deux fichiers, anglais (`README.md`) et français (`README.fr.md`), avec la mosaïque de l'app en visuel d'accueil (clair ou sombre selon le visiteur), une vitrine des écrans et les vraies captures de chaque langue.
- **Image de partage** du dépôt renouvelée (1280 × 640) ; **soutien** au projet par Ko-fi et Liberapay (`.github/FUNDING.yml`).

### Non-régression, sécurité et performances
- **Sécurité** : seules des feuilles de style changent ; aucun code PHP, JavaScript ou gabarit modifié, aucune dépendance ajoutée. Psalm (y compris l'analyse des flux de données) et gitleaks : aucun signalement.
- **CSS compilé** comparé au paquet 1.1.2 règle par règle : règles ajoutées uniquement dans la feuille de l'Agenda et dans celles des sections Comptes connectés, Immich et Transfert de propriété ; dans la feuille commune, une seule condition ajoutée au cadre des confirmations, vraie uniquement sur les pages de l'Agenda.
- **Parcours complet 1.1.2 / 1.1.3 comparé au pixel** (266 paires d'écrans : tableau de bord, Fichiers, Deck, Talk, Agenda dont un agenda Google en abonnement, Tâches, Formulaires, recherche, fenêtres, 46 pages de paramètres ; clair et sombre ; ordinateur et téléphone tactile) : seuls les éléments corrigés changent.
- **Nextcloud 34 et 35** : mêmes mesures au pixel près.
- **Performances identiques à la 1.1.2** (6 passes alternées) : éditeur d'Agenda 142,7 → 143,6 ms, page de paramètres GitHub 111,4 → 113,7 ms sur 20 chargements, défilement inchangé.

## 1.1.2

### Corrections
- **Agenda, éditeur complet d'un événement** (*Plus de détails*, ou création d'un événement quand l'Agenda ouvre directement l'éditeur complet) : sur ordinateur (1024 px et plus), fenêtre centrée aux coins arrondis, à la hauteur de son contenu (au plus la hauteur de l'écran, contenu défilant), au lieu d'occuper tout l'écran ; la mise en page sur deux colonnes de l'Agenda est conservée. Au téléphone, l'éditeur reste en plein écran, sans les 64 px vides au-dessus des boutons.
- **Agenda au téléphone, agenda de l'événement** (pastille de couleur et nom, par exemple « Personnel ») : la pastille est alignée sur la colonne des icônes et le nom sur le bord des champs ; elle tombait 33 à 38 px plus à droite. Rien ne change sur ordinateur.
- **Tableau de bord au téléphone** : Statut et Météo sur une seule ligne ; chaque pilule rétrécit au besoin et son texte se termine par « … ». Rien ne change sur ordinateur.
- **Fenêtres au téléphone (écran tactile)** : la croix de fermeture, agrandie à 44 px pour le doigt, est recentrée dans l'en-tête ; elle touchait la ligne sous le titre (recherche unifiée et autres fenêtres). Rien ne change à la souris.

### Publication
- Fiche de l'app (`info.xml`) : site du projet et quatre captures d'écran pour le Nextcloud App Store.

### Non-régression et performances
- CSS compilé comparé au paquet 1.1.1 : seules les règles ci-dessus changent.
- Parcours complet 1.1.1 / 1.1.2 comparé au pixel, en clair et en sombre, sur ordinateur et téléphone : seuls les éléments corrigés changent.
- Performances mesurées identiques à la 1.1.1.

## 1.1.1

### Corrections
- **Icônes des onglets de barre latérale** (Fichiers : Partage, Activité… ; Deck : Détails, Pièces jointes, Commentaires, Activité) : l'icône prend désormais exactement la couleur de son libellé. En clair, l'icône de l'onglet sélectionné restait noire sur le fond bleu, sous un libellé blanc ; elle est maintenant blanche. Les onglets non sélectionnés ont une icône du même gris que leur libellé, comme dans Talk, Formulaires et Tâches. Nextcloud imposait la couleur du texte principal à ces icônes (ancienne génération d'onglets).
- **Tableau de bord, fenêtre « Modifier les widgets »** (bouton *Personnaliser*) : les coins du haut sont arrondis comme ceux du bas ; le bandeau de titre, collant et à fond plein, les masquait.
- **Tableau de bord, message d'accueil** (« Bonjour… ») : 32 px d'espace sous l'en-tête sur ordinateur, 24 px au téléphone, au lieu de 15 px ; une règle de Nextcloud chargée après le thème annulait la marge prévue.
- **Agenda, « Abandonner les modifications ? »** (fermeture d'un nouvel événement non enregistré) : la fenêtre reçoit le cadre des autres confirmations ; son texte collait au bord gauche.
- **Transfert de propriété, « Confirmer le transfert »** : même cadre ; le bouton *Annuler* et l'encadré d'avertissement touchaient le bord gauche, et une bande vide restait sous les boutons.

### Non-régression et performances
- CSS et scripts compilés comparés au paquet 1.1.0 : seules les règles ci-dessus changent (vérifié règle par règle après normalisation des noms de jetons).
- Parcours complet 1.1.0 / 1.1.1 comparé au pixel, en clair et en sombre, sur ordinateur et téléphone : seuls les éléments corrigés changent.
- Aucune condition `:has()` coûteuse ajoutée ; performances mesurées identiques à la 1.1.0 (passes alternées, écarts sous 4 % dans les deux sens).

## 1.1.0

### Performances

Avec le thème, les pages de Nextcloud sont utilisables aussi vite que sans lui, voire plus vite, et défilement, menus, barre latérale et recherche réagissent aussi vite (la version 1.0.0 doublait ou triplait le travail de mise en forme du navigateur).

- **Plus de `:has()` hors de l'élément ciblé dans les feuilles livrées.** Dans Chromium, chacune de ces règles faisait recalculer le style de tous les éléments ressemblant à sa cible à chaque modification de la page (défilement de Fichiers à 8 images/s, ouverture de la barre latérale ou d'un menu plusieurs fois plus lente). La compilation résout les conditions connues du serveur et remplace les autres par des attributs `data-azure-has` posés par un petit script (`js/azure-has.js`) ; la spécificité de chaque sélecteur est vérifiée identique.
- **Un attribut par condition (`data-azure-has-<jeton>`)** au lieu d'une liste dans un attribut commun : Chromium range ses invalidations et son filtre des ancêtres par nom d'attribut, si bien que poser une seule condition (ouverture de la visionneuse…) faisait recalculer tous les éléments visés par n'importe quelle règle conditionnelle. Les `:has()` sur l'élément ciblé dont l'argument cite l'attribut `class` (classes de modules CSS) passent aussi par ces attributs : un seul suffisait pour que chaque changement de classe de la page recalcule toutes ses icônes. Ouverture d'un document Markdown dans Text : 38 % d'éléments recalculés en trop ramenés à 5 %.
- **Feuille des réglages par section** : chaque page de réglages ne charge que les règles de sa section (environ 80 Ko au lieu de 1 Mo).
- **Transitions** limitées aux couleurs, fonds, bordures, opacité et transformations, en 200 ms, jamais `all`, coupées quand le système demande moins d'animations.
- La feuille d'une app n'est plus chargée sur les pages de cette app sans mise en page Nextcloud (pages invité ou d'erreur, qui gardent l'apparence de la connexion).
- Nouveau test navigateur `tests/browser/jetons.mjs`.

### Nouveautés
- **Entrée du menu des applications** : un interrupteur réservé aux administrateurs (*Apparence et accessibilité*) retire l'icône Thème Azure du menu pour tout le monde ; le choix de variante reste dans les paramètres, la page de l'app reste accessible. Aussi par `occ config:app:set azure_theme app_menu --value=no`.
- **Commande `occ azure_theme:purge-settings --force`** : efface toutes les préférences du thème avant de supprimer l'app.

### Corrections
- **Désactiver l'app ne perd plus rien.** Nextcloud joue les étapes de désinstallation à chaque désactivation : la 1.0.0 effaçait alors la variante de chaque compte et les réglages de l'app. L'effacement passe désormais par la commande ci-dessus, explicite.
- **Affichage revu sur tout Nextcloud 34**, après un audit complet (ordinateur et téléphone, clair et sombre, cinq largeurs, 90 applications) : connexion et double authentification, pages publiques, en-tête et barre de recherche (contour lisible, champ de 40 px), menus d'actions, fenêtres et sélecteur de fichiers, Fichiers, Photos, Text (tableaux), Talk, Agenda, Tâches, Signets, tableau de bord centré, paramètres personnels et d'administration (pastilles de groupe, Partage, Paramètres de base, Sécurité, Disponibilités, Share Audit, OpenID Connect, LibreSign, Flux…), chiffrement de bout en bout, notes d'avertissement, profil public. Aucun débordement, aucun mot coupé, textes d'au moins 13 px, cibles tactiles de 44 px au téléphone.
- **Nextcloud 36** : pages de réglages remises en cartes (nouvelle structure de Nextcloud 36).
- Désactiver le thème depuis sa carte recharge la page pour rétablir aussitôt l'apparence de Nextcloud.
- Plus aucune règle ne dépend d'un libellé traduit (interface identique dans toutes les langues).
- Entrée du thème traduite dans la migration de compte.
- Changement de variante sur place (sans rechargement) aussi quand l'app est installée dans `custom_apps/` (image Docker officielle, magasin d'applications).
- Tableau de bord : boutons de statut et de météo centrés sous le titre.
- Menu de gauche : de l'air au-dessus et au-dessous du filet du bloc du bas (quota, réglages, corbeille).

### Langues
- Anglais et français uniquement (les autres traductions sont retirées).


## 1.0.0

Première version.

- **Identité Azure Informatique** : couleurs, police Ubuntu Sans et formes du site azure-informatique.fr, à plat, sans effet de verre ni ombre au repos.
- **Variantes** Thème du système, Azure clair et Azure sombre, choisies par chaque utilisateur, ou thème désactivé ; actif par défaut en variante « Thème du système ». Changement de variante sans rechargement de la page.
- **Tout Nextcloud** : en-tête, navigation, menus, fenêtres, réglages, magasin d'applications, et les applications courantes (Fichiers, Photos, Talk, Agenda, Contacts, Tâches, Deck, Notes, Mail, Formulaires, Signets…), pour Nextcloud 34, 35 et 36. Les applications sans règle dédiée héritent du thème par les variables de Nextcloud.
- **Pages invité et publiques** : connexion, double authentification, erreurs, partages par lien, formulaires et rendez-vous publics. Les administrateurs peuvent désactiver l'apparence de la page de connexion.
- **Accessibilité** : contrastes WCAG AA ; les thèmes contraste élevé, la préférence de contraste renforcé de l'appareil et la police pour la dyslexie restent prioritaires ; focus clavier visible.
- **Administration** : respect du thème imposé (`enforce_theme`) et de la restriction de l'application à des groupes ; suppression propre de l'application.
- **Sécurité et durabilité** : uniquement l'API publique de Nextcloud, aucun script en ligne, aucune ressource externe ; une seule feuille commune légère et une feuille par application.
- **Page de l'application** avec aperçu des variantes ; variante incluse dans la migration de compte.
- **Traductions** : anglais, allemand (tutoiement et vouvoiement), français, néerlandais, italien, espagnol, suédois, danois, norvégien, finnois, tchèque et portugais (Brésil).
