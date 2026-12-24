# Cahier des charges : app de jeux de soirée (Undercover + Loup-Garou)

Ce document est la référence du projet. Si un prompt et ce document se contredisent, ce document gagne.

## 1. But

Une web app en français pour jouer à deux jeux entre amis, en soirée, avec **un seul téléphone** qui passe de main en main et sans matériel.

**Réussi quand :**
- on lance une partie à 8 joueurs en moins de 3 minutes ;
- personne ne voit par accident la carte d'un autre ;
- le narrateur du Loup-Garou n'a rien à retenir : l'app lui dit quoi dire et calcule les conséquences ;
- tout marche en mode avion une fois l'app installée.

**Hors périmètre :** jeu à plusieurs téléphones, comptes, serveur, classement en ligne, publicité, autres langues.

## 2. Technique

- Next.js (App Router) et TypeScript strict, en export statique (`output: 'export'`). Tout s'exécute dans le navigateur.
- App installable (PWA), entièrement hors ligne après la première ouverture. Aucune police, image ou ressource chargée depuis un autre site.
- iPhone (Safari) et Android (Chrome), en portrait, à partir de 360 px de large.
- Hébergement statique en HTTPS. Aucune donnée de joueur ne quitte le téléphone.

### Organisation

| Partie | Rôle | Dépend de |
|---|---|---|
| `engine/undercover` | Règles de l'Undercover, fonctions pures | rien |
| `engine/werewolf` | Règles du Loup-Garou, fonctions pures | rien |
| `engine/werewolf/roles` | Une fiche par rôle | types du moteur |
| `data/words` | Paires de mots par thème | rien |
| `storage` | Lecture et écriture locale | IndexedDB |
| `ui/shared` | Passage du téléphone, carte secrète, joueurs | rien |
| `app/` | Écrans | tout le reste |

**Règle stricte :** `engine/` n'importe ni React, ni le navigateur, ni le stockage.

### Moteur par événements

L'état d'une partie se recalcule à partir d'une liste d'événements : `état = événements.reduce(appliquer, étatInitial)`.
- **Annuler** = retirer la dernière action du narrateur et tout ce qu'elle a provoqué.
- **Reprendre** = relire la liste sauvegardée.
- Les tirages au sort sont enregistrés dans les événements : rejouer la liste donne toujours le même résultat.
- Hasard : `crypto.getRandomValues` et mélange de Fisher-Yates. Jamais `sort(() => Math.random())`.

### Données gardées sur le téléphone

- Joueurs : nom, avatar, ordre autour de la table.
- Partie en cours de chaque jeu, sauvegardée après chaque action.
- Réglages, paires de mots ajoutées, paires déjà jouées.

Demander `navigator.storage.persist()`. Prévoir un bouton « Tout effacer ».

### Pièges connus

- **iPhone, écran allumé :** l'API Wake Lock ne marche dans une app installée qu'à partir d'iOS 18.4. Avant, afficher un conseil : désactiver le verrouillage automatique.
- **iPhone, installation :** Safari et l'app installée peuvent avoir des stockages séparés. Proposer l'installation avant la saisie des joueurs.
- **Appui long :** bloquer la sélection de texte et le menu contextuel sur les cartes.
- **Avatar :** 32 têtes dessinées. L'app en propose une libre ; on la change en ajoutant un joueur, ou plus tard. Pas de photo : les anciennes sont effacées du téléphone.
- **Service worker :** la documentation de Serwist ne confirme pas la compatibilité avec `output: 'export'`. Vérifier que `sw.js` et toutes les pages sont bien dans `out/`. Sinon, écrire un petit service worker à la main.

## 3. Éléments communs

### Joueurs
- Les noms sont saisis **dans l'ordre de la table**, dans le sens des aiguilles d'une montre, et se réordonnent par glisser ou avec des flèches. Cet ordre sert au sens du tour et à plusieurs rôles (Renard, Montreur d'ours, Chevalier).
- Noms uniques, non vides, 16 caractères maximum.
- La liste est commune aux deux jeux. On peut décocher un absent sans le supprimer.

### Distribution des cartes
Le téléphone passe dans un **ordre tiré au sort** à chaque distribution, pas dans l'ordre de la liste. L'ordre de la table, lui, ne change pas.

1. Écran neutre : « Passe le téléphone à **Léa** », bouton « Je suis Léa ».
2. Des cartes face cachée : Léa en touche une. Le choix est réellement aléatoire.
3. **Appui maintenu** pour voir la carte. Elle se cache dès qu'on lâche, qu'on change d'app ou que l'écran se verrouille.
4. « J'ai vu, au suivant » n'apparaît qu'après avoir vu la carte une fois.

Aucun indice ne doit trahir le rôle vu de loin : même fond, même durée d'animation, pas de son ni de vibration propres à un rôle. Les cartes secrètes et la nuit sont muettes ; seule une berceuse, toujours la même, annonce que le village s'endort. Le bouton retour ne montre jamais la carte d'avant.

### Pendant la partie
- « Revoir ma carte », protégé par le même écran de passage.
- Le geste « retour » du téléphone fait comme la flèche de l'écran : il ne quitte jamais une partie sans demander.
- L'accueil montre « Partie en cours » sur l'affiche du jeu concerné. La distribution montre « 3 sur 8 ».
- Téléphone couché dans un navigateur : l'app demande de le remettre droit.
- « Quitter » et l'abandon d'une partie sauvegardée demandent une confirmation.
- « Annuler » dans les deux jeux, sauf pour une carte déjà vue.
- Au lancement : « Reprendre la partie » s'il y en a une en cours.
- « Rejouer » garde les joueurs et les réglages, puis redistribue.

### Style
Papier découpé : grandes feuilles de couleur, coins de travers, ombre nette. Tout est dans `docs/charte-graphique.md`.
- **Accueil et joueurs :** rose, deux grandes affiches vers les jeux.
- **Undercover :** vermillon ; chapeau d'espion et col relevé.
- **Loup-Garou :** aubergine la nuit, pour ne pas éclairer la pièce ; paille le jour.
- **Animations :** image par image, comme du papier déplacé à la main, moins d'une seconde ; deux pour les grandes scènes. Un appui les termine et compte normalement. Affiches de l'accueil (en boucle), passage du téléphone, cartes lancées, carte qui s'ouvre, joueur choisi, village qui s'endort, lever du jour, élimination propre à chaque mort, explosion du compte à rebours, victoire.
- **Musiques :** une pour l'accueil, une autre dans chaque jeu pendant les réglages. Silence dès que la partie commence.
- **Sons :** village endormi, cloches du matin, éliminations, compte à rebours, fanfare de victoire. Tous composés dans l'app, donc sans droits à payer ni fichier à charger. « Couper le son » coupe aussi la musique ; il est sur l'accueil et dans « Quitter la partie ? » ; le choix est gardé.
- « Pour toi seulement » reste sombre : le jour se lève quand le narrateur réveille le village.
- Gros boutons (48 px minimum), texte lisible à bout de bras et dans le noir, bon contraste, animations réduites si le téléphone le demande.

### Avant la partie
- Sans assez de joueurs, le jeu s'ouvre sur la saisie des noms.
- Les réglages tiennent en un écran court : les joueurs, ce qu'il y a dans la partie, « Distribuer ». Tout le reste est replié dans « Personnaliser ».
- « Règles » explique le jeu en quatre phrases, et les rôles de la partie au Loup-Garou.

## 4. Undercover

### Rôles
- **Civil :** reçoit le mot principal.
- **Undercover :** reçoit un mot proche.
- **Mister White :** ne reçoit pas de mot, sa carte le lui dit.

Un Civil et un Undercover voient **exactement le même écran**, avec seulement leur mot. L'app ne leur dit jamais leur rôle.

### Réglages
De 3 à 20 joueurs. Répartition conseillée, modifiable :

| Joueurs | Civils | Undercovers | Mister White |
|---|---|---|---|
| 3 | 2 | 1 | 0 |
| 4 | 3 | 1 | 0 |
| 5 | 3 | 1 | 1 |
| 6 | 4 | 1 | 1 |
| 7 | 4 | 2 | 1 |
| 8 | 5 | 2 | 1 |
| 9 | 5 | 3 | 1 |
| 10 | 6 | 3 | 1 |
| 11 et plus | le reste | un tiers des joueurs, arrondi à l'inférieur (6 maximum) | 1, puis 2 dès 14 joueurs |

Contraintes : au moins 1 infiltré, et plus de Civils que d'infiltrés (Undercovers + Mister White).

Options :
- **Nouveau mot à chaque manche :** désactivé par défaut.
- **Révéler le rôle des éliminés :** activé par défaut.
- **Thèmes de mots :** tous par défaut.

### Déroulement
1. Distribution des cartes.
2. L'app tire le premier joueur et le sens (horaire ou antihoraire). Mister White ne commence jamais, sauf s'il ne reste que des Mister White. L'ordre de parole complet est affiché.
3. Chacun donne un indice à l'oral.
4. Vote à main levée. On touche le joueur désigné, puis on confirme. Les joueurs se voient sans défiler, même pendant le compte à rebours. En cas d'égalité, on revote ; « Personne n'est éliminé » passe à la manche suivante.
5. Mister White éliminé : son rôle est toujours annoncé et il tente de deviner (voir plus bas).
6. Test de victoire. Sinon, manche suivante avec un nouveau premier joueur et un nouveau sens.

**Avec « Nouveau mot à chaque manche » :** les rôles ne bougent pas, une nouvelle paire est tirée et le téléphone refait le tour des joueurs vivants. Rappeler à l'écran que les rôles sont les mêmes.

### Mister White devine
- Il tape sa réponse. L'app compare avec le mot des Civils de la manche, sans tenir compte des majuscules, accents, articles, pluriels simples et petites fautes.
- **Juste :** il gagne, la partie s'arrête.
- **Faux :** l'app dit seulement « raté », sans montrer le mot aux autres. Mister White peut le voir en privé et toucher « C'était la même chose » si l'app a été trop stricte.

### Victoire
Testée après chaque élimination, dans cet ordre :
1. Mister White a deviné : il gagne seul.
2. Plus aucun infiltré vivant : les Civils gagnent.
3. Un seul Civil vivant ou moins : les infiltrés vivants gagnent ensemble.

L'écran de fin montre tous les rôles et tous les mots joués.

### Mots
- Au moins 300 paires, 30 par thème : nourriture, animaux, objets, lieux, métiers, films et séries, sport, musique, vie quotidienne, soirée.
- Une bonne paire partage plusieurs indices possibles sans être synonyme (Café / Thé : oui ; Vélo / Bicyclette : non).
- Pour chaque manche, l'app tire au sort lequel des deux mots va aux Civils.
- Une paire jouée ne revient pas avant épuisement des thèmes choisis.
- « Mes mots » : ajouter, modifier, supprimer, choisir si elles sont incluses. Avertir que l'auteur d'une paire la reconnaîtra.

## 5. Loup-Garou

### Principe
De 6 à 24 joueurs, plus **un narrateur qui ne joue pas** et garde le téléphone après la distribution. Il voit tous les rôles.

La carte d'un joueur contient : son nom, son rôle, le dessin, son camp, son pouvoir en une phrase, quand il est appelé, un conseil de jeu.

### Composition

| Joueurs | Loups (tous types compris) |
|---|---|
| 6 | 1 |
| 7 à 11 | 2 |
| 12 à 16 | 3 |
| 17 à 21 | 4 |
| 22 à 24 | 5 |

Le Loup-Garou Blanc compte dans ce nombre. L'Enfant sauvage et le Chien-Loup n'y comptent pas.

**Mode automatique**, avec trois styles :
- **Découverte :** rôles marqués « Base ».
- **Équilibré** (par défaut) : base et quelques rôles d'extension.
- **Chaos :** tous les rôles.

Règles du tirage :
- Au moins un Loup-Garou simple.
- Au moins la Voyante ou la Sorcière ; dès 8 joueurs, les deux en Découverte et Équilibré.
- Au moins 20 % de Villageois simples (arrondi à l'inférieur) en Découverte et Équilibré.
- Un seul rôle solitaire jusqu'à 17 joueurs, deux au maximum ensuite.
- Respecter le minimum de joueurs de chaque rôle.
- La somme des poids doit être entre **−3 et +5**. Sinon, retirer au sort.

**Mode manuel :** on ajoute ou enlève chaque rôle, avec un indicateur « avantage loups / équilibré / avantage village ». Un total hors de −3 à +5 affiche une alerte sans bloquer. On bloque seulement si le nombre de cartes est faux, s'il n'y a aucun loup, ou si les Sœurs ou Frères sont incomplets.

Les poids sont une estimation de départ, à ajuster après de vraies parties. Ils sont tous dans un seul fichier.

### Rôles

« Min. » = nombre minimum de joueurs en mode automatique.

#### Camp des loups

| Rôle | Pouvoir | Poids | Min. | Groupe |
|---|---|---|---|---|
| Loup-Garou | Chaque nuit, dévore une victime avec les autres loups. | −6 | 6 | Base |
| Grand Méchant Loup | Dévore une 2e victime chaque nuit, tant qu'aucun loup n'est mort. | −8 | 13 | Ext. 3 |
| Infect Père des Loups | Une fois par partie, infecte la victime des loups au lieu de la tuer. | −8 | 12 | Ext. 3 |

#### Village

| Rôle | Pouvoir | Poids | Min. | Groupe |
|---|---|---|---|---|
| Villageois | Aucun, sauf son vote. | 1 | 6 | Base |
| Voyante | Chaque nuit, découvre le rôle d'un joueur. | 7 | 6 | Base |
| Sorcière | Une potion de vie et une de mort, une fois chacune. | 4 | 6 | Base |
| Chasseur | En mourant, élimine un joueur de son choix. | 3 | 7 | Base |
| Cupidon | La 1re nuit, désigne deux Amoureux (lui-même possible). | −3 | 8 | Base |
| Petite Fille | Peut espionner discrètement pendant le tour des loups. | 3 | 8 | Base |
| Salvateur | Chaque nuit, protège un joueur des loups. Jamais le même deux nuits de suite. | 3 | 8 | Ext. 1 |
| Ancien | Survit à la première attaque des loups. | 2 | 8 | Ext. 1 |
| Bouc émissaire | Meurt à la place des autres en cas d'égalité, puis choisit qui votera le lendemain. | 0 | 9 | Ext. 1 |
| Idiot du village | S'il est désigné au vote, il est démasqué et survit, mais ne vote plus. | 2 | 8 | Ext. 1 |
| Corbeau | Chaque nuit, peut donner 2 voix contre un joueur pour le vote suivant. | 3 | 9 | Ext. 1 |
| Villageois-Villageois | Sa carte prouve à tous son innocence dès le début. | 2 | 8 | Ext. 2 |
| Renard | Flaire un joueur et ses deux voisins vivants. S'il n'y a aucun loup, il perd son pouvoir. | 4 | 10 | Ext. 2 |
| Montreur d'ours | Le matin, l'ours grogne si un voisin vivant est un loup. | 4 | 10 | Ext. 2 |
| Chevalier à l'épée rouillée | Tué par les loups, il fait mourir la nuit suivante le premier loup à sa gauche. | 3 | 10 | Ext. 2 |
| Juge bègue | Une fois par partie, déclenche un 2e vote le même jour par un signe secret. | 1 | 9 | Ext. 2 |
| Deux Sœurs | Se connaissent et se concertent une nuit sur deux. | 4 la paire | 10 | Ext. 2 |
| Trois Frères | Se connaissent et se concertent une nuit sur deux. | 6 le trio | 14 | Ext. 2 |
| Servante dévouée | Peut prendre le rôle d'un joueur éliminé au vote, avant sa révélation. | 2 | 10 | Ext. 4 |
| Comédien | Utilise trois pouvoirs empruntés, une fois chacun. | 4 | 12 | Ext. 4 |
| Gitane | Pose la nuit une question aux esprits, la réponse est publique le matin. | 2 | 11 | Ext. 4 |

#### Rôles changeants

| Rôle | Pouvoir | Poids | Min. | Groupe |
|---|---|---|---|---|
| Voleur | La 1re nuit, peut échanger sa carte contre l'une des deux mises de côté. | 0 | 8 | Base |
| Enfant sauvage | Choisit un modèle la 1re nuit. Si le modèle meurt, il devient loup. | −1 | 9 | Ext. 3 |
| Chien-Loup | Choisit la 1re nuit entre village et loups. | −2 | 9 | Ext. 3 |

#### Solitaires

| Rôle | Victoire | Poids | Min. | Groupe |
|---|---|---|---|---|
| Loup-Garou Blanc | Être le dernier survivant. Joue avec les loups et peut en dévorer un, une nuit sur deux. | −4 | 12 | Ext. 3 |
| Joueur de Flûte | Tous les autres vivants sont charmés. En charme deux par nuit. | −4 | 12 | Ext. 4 |
| Ange | Mourir pendant la 1re nuit ou le 1er jour. Ensuite, devient Villageois. | −1 | 9 | Ext. 4 |
| Abominable Sectaire | Être vivant quand tout le groupe opposé au sien est mort. | −2 | 12 | Ext. 4 |

**31 rôles au total.** Le Capitaine et les Amoureux sont des statuts, pas des cartes. Le Garde champêtre et le Pyromane sont exclus : ils ont besoin des cartes Événement et des bâtiments du jeu physique.

### Précisions par rôle

- **Voyante :** le narrateur lui montre un écran plein avec le rôle, sans parler.
- **Petite Fille :** se joue en vrai. L'app rappelle seulement la règle au narrateur.
- **Ancien :** sa vie supplémentaire ne sert que contre les loups. S'il meurt par le vote, la potion ou le Chasseur, **tous les rôles du village perdent leurs pouvoirs**.
- **Idiot du village :** s'il était Capitaine, il n'y a plus de Capitaine. Il peut toujours mourir la nuit.
- **Chevalier :** son effet ne se déclenche que s'il est tué par les loups. Le loup visé est fixé à la mort du Chevalier. « Gauche » = joueur suivant dans la liste.
- **Montreur d'ours :** l'ours grogne aussi si son maître est infecté. Il se tait si le maître est mort.
- **Juge bègue :** la 1re nuit, il montre son signe au narrateur, qui touchera « Le Juge a fait son signe » pendant un vote.
- **Voleur :** les deux cartes mises de côté sont un Villageois et un rôle du village au hasard, absent de la partie (hors Sœurs et Frères). Il les voit côte à côte sur le téléphone (toucher une carte affiche son pouvoir) et prend le rôle choisi immédiatement, appel de nuit compris.
- **Enfant sauvage :** devenu loup, il se réveille avec eux dès la nuit suivante. C'est annoncé au narrateur seulement.
- **Grand Méchant Loup :** il perd sa 2e victime dès qu'un membre du camp des loups est mort, Loup Blanc, infecté ou transformé compris.
- **Infecté :** devient loup au matin, garde ses pouvoirs et se réveille avec les loups. Le narrateur lui touche l'épaule. Un solitaire infecté perd son objectif personnel.
- **Loup-Garou Blanc :** agit seul les nuits 2, 4, 6…
- **Joueur de Flûte :** les charmés se réveillent ensemble pour se reconnaître. Ils gardent leur camp.
- **Sectaire :** la 1re nuit, le narrateur partage les joueurs en deux groupes selon un critère visible (lunettes, barbe…), en les touchant. Le groupe opposé contient au moins un tiers des joueurs.
- **Servante :** elle se déclare avant la révélation. Elle prend le rôle avec des pouvoirs neufs, perd son statut charmé ou infecté, et l'éliminé quitte la partie sans que son rôle soit révélé ni les effets de mort de son rôle déclenchés. S'il était Amoureux ou Capitaine, le chagrin et la succession s'appliquent normalement. Impossible si elle est Amoureuse.
- **Comédien :** trois rôles absents de la partie, tirés parmi Voyante, Salvateur, Renard, Corbeau, Montreur d'ours et Chasseur (moins s'il n'y en a pas assez). Il peut en jouer un par nuit, actif jusqu'à la nuit suivante, puis défaussé.
- **Gitane :** cinq questions, utilisables une fois chacune, réponse calculée par l'app :
  1. Reste-t-il au moins trois loups ?
  2. Y a-t-il un loup parmi le Capitaine et ses deux voisins ?
  3. La Voyante est-elle encore en vie ?
  4. Y a-t-il encore un solitaire en vie ?
  5. Les deux Amoureux sont-ils dans le même camp ?

  Une question sans objet n'est pas proposée.

### Ordre de la nuit

| N° | Appel | Quand |
|---|---|---|
| 1 | Voleur | nuit 1 |
| 2 | Cupidon | nuit 1 |
| 3 | Amoureux | nuit 1 |
| 4 | Enfant sauvage | nuit 1 |
| 5 | Chien-Loup | nuit 1 |
| 6 | Juge bègue | nuit 1 |
| 7 | Sectaire (groupes) | nuit 1 |
| 8 | Deux Sœurs | nuits 1, 3, 5… |
| 9 | Trois Frères | nuits 1, 3, 5… |
| 10 | Comédien (joue aussitôt son pouvoir) | chaque nuit |
| 11 | Voyante | chaque nuit |
| 12 | Renard | chaque nuit |
| 13 | Salvateur | chaque nuit |
| 14 | Loups-Garous | chaque nuit |
| 15 | Infect Père des Loups | tant que le pouvoir n'est pas utilisé |
| 16 | Grand Méchant Loup | tant qu'aucun loup n'est mort |
| 17 | Loup-Garou Blanc | nuits 2, 4, 6… |
| 18 | Sorcière | tant qu'il reste une potion |
| 19 | Gitane | chaque nuit |
| 20 | Joueur de Flûte | chaque nuit |
| 21 | Joueurs charmés | s'il y a de nouveaux charmés |
| 22 | Corbeau | chaque nuit |

Chaque étape affiche : la phrase à lire, les noms concernés, l'action à toucher, un bouton pour ne pas agir quand c'est permis (« Ne rien faire », « Garder la potion »…). La phrase pour rendormir se lit en haut de l'étape suivante. Si un joueur vient de regarder l'écran (Voyante, Voleur, Comédien, Gitane), elle garde un écran à part, pour qu'il ne voie pas la suite.

**Rôles cachés :** si l'option « Révéler les rôles » est désactivée, l'app continue d'appeler les rôles morts ou sans pouvoir, avec la mention « Fais semblant, attends quelques secondes ». Si l'option est activée, elle les saute. Exception dans les deux cas : un pouvoir perdu ou épuisé sans que la table le sache (Renard, Sorcière, Infect Père) est appelé en faisant semblant.

### Calcul du matin

Aucune mort n'est appliquée pendant la nuit : tout est « en attente ». Au matin, dans cet ordre :

1. **Attaques :** victime des loups, 2e victime du Grand Méchant Loup, victime du Loup Blanc.
2. **Salvateur :** annule toute attaque de loup sur son protégé, infection comprise. L'infection est alors perdue.
3. **Ancien :** la première attaque non protégée lui coûte sa vie supplémentaire et ne le tue pas. Une infection compte comme cette attaque : elle est perdue et il n'est pas infecté.
4. **Infection :** la victime des loups survit et devient loup.
5. **Potion de vie :** annule les attaques contre le joueur sauvé. Si c'est l'Ancien, il garde sa vie supplémentaire.
6. **Potion de mort :** tue toujours, même un joueur protégé.
7. **Chevalier :** le loup visé la nuit précédente meurt.
8. **Morts en chaîne**, jusqu'à ce qu'il n'y en ait plus : chagrin de l'Amoureux, tir du Chasseur, modèle de l'Enfant sauvage, succession du Capitaine.
9. **Test de victoire.**

La Sorcière voit toutes les victimes des loups de la nuit, y compris si le Salvateur les protège. Une victime infectée ne lui est pas montrée. Elle peut utiliser ses deux potions la même nuit et se sauver elle-même.

Le narrateur voit d'abord un **résumé privé** (« Tom : attaqué, sauvé par la Sorcière »), puis l'écran à annoncer, avec seulement les morts, l'ours, la réponse des esprits et le Corbeau. Le résumé privé explique chaque résultat et permet d'annuler pour corriger.

### Journée

1. Annonce du matin.
2. **1er jour :** élection du Capitaine (option, activée par défaut). Sa voix compte double. En mourant, il désigne son successeur.
3. Débat, avec compte à rebours optionnel (2, 3 ou 5 min ; 1, 2 ou 3 min pour le vote de l'Undercover) : une bombe, un tic-tac les dix dernières secondes, puis une explosion. Elle n'arrête pas la partie.
4. Vote. Deux façons : toucher directement le désigné (par défaut), ou compter les voix dans l'app. Égalité, comptage, signe du Juge et « Personne ne meurt » sont derrière « Autre résultat ». L'app rappelle le bonus du Corbeau, la voix double, et qui n'a pas le droit de voter.
5. **Égalité :** le Bouc émissaire vivant meurt. Sinon, second vote entre les ex æquo. Nouvelle égalité : personne ne meurt.
6. Avant la révélation : proposer la Servante, si elle est en jeu et vivante.
7. Élimination, effets de l'Idiot et de l'Ancien, morts en chaîne, test de victoire.
8. Second vote si le Juge a fait son signe.
9. Nuit suivante.

Pour ne rien révéler, la question « La Servante veut-elle agir ? » est posée à chaque vote si la Servante est dans la composition, même morte lorsque les rôles sont cachés.

### Victoire

Testée après chaque série de morts, une fois toutes les morts en chaîne terminées, dans cet ordre :

1. Personne n'est vivant : égalité.
2. **Ange** mort pendant la 1re nuit ou le 1er jour, et non infecté.
3. **Amoureux de camps différents**, seuls survivants.
4. **Joueur de Flûte** vivant et tous les autres vivants charmés.
5. **Sectaire** vivant et groupe opposé éliminé.
6. **Loup-Garou Blanc**, seul survivant.
7. **Loups :** tous les vivants sont du camp des loups et le Loup Blanc est mort.
8. **Village :** plus aucun loup vivant, Loup Blanc compris.

Le test 4 se fait aussi à la fin de chaque nuit. Un solitaire et un joueur d'un autre camp forment un couple de camps différents. Les Amoureux du même camp gagnent avec leur camp.

**Fin anticipée :** quand les loups sont au moins aussi nombreux que les autres, l'app propose au narrateur « Terminer, les loups gagnent » ou « Continuer ». C'est lui qui décide, car une potion ou un Chasseur peut tout changer. Ce n'est pas proposé si le Loup Blanc est vivant.

### Tableau du narrateur
Toujours à portée de main : joueurs dans l'ordre de la table, rôle, vivant ou mort, statuts (Amoureux, Capitaine, charmé, infecté, protégé), pouvoirs restants, historique. Boutons **Annuler** et **Corriger** (vivant/mort et Capitaine à la main).

### Dessins
31 illustrations SVG originales, en papier découpé : un personnage cadré large, un accessoire reconnaissable par rôle, les couleurs de la charte. Sur la carte secrète, tous passent en une seule encre sur le même papier rose. Ne reprendre ni dessin, ni texte, ni logo du jeu du commerce.

## 6. Tests

**Undercover :** répartitions, victoires, Mister White jamais premier, mots normalisés, paires sans répétition, rôles conservés quand le mot change.

**Loup-Garou, cas obligatoires :**
1. Loups sur Tom, potion de vie sur Tom : Tom vit.
2. Loups sur Tom, Salvateur sur Tom, potion de mort sur Tom : Tom meurt.
3. Ancien attaqué deux nuits : il meurt la seconde seulement.
4. Ancien éliminé au vote : le village perd ses pouvoirs.
5. Un Amoureux meurt : l'autre aussi, et s'il est Chasseur, il tire.
6. Capitaine, Chasseur et Amoureux morts en chaîne : une seule succession, aucune boucle.
7. Infection sur un joueur protégé : aucun effet, pouvoir perdu.
8. Infection sur l'Ancien : vie supplémentaire perdue, pas infecté.
9. Modèle mort : l'Enfant sauvage devient loup.
10. Mort d'un loup : le Grand Méchant Loup perd sa 2e victime.
11. Chevalier dévoré : le bon loup meurt la nuit suivante.
12. Voisins du Renard et de l'ours : les morts sont sautés, et le dernier de la liste est voisin du premier.
13. Égalité avec le Bouc émissaire vivant, puis mort.
14. Servante qui prend un rôle à potion : potions neuves.
15. Couple loup et villageois, seuls survivants : victoire du couple.
16. Chaque condition de victoire, et deux conditions remplies en même temps.
17. Annuler, puis refaire la même action : état identique.

**Simulation :** 1 000 parties aléatoires pour chaque nombre de joueurs de 6 à 24. Aucune ne plante ni ne tourne sans fin, et un mort n'agit jamais.

**Écrans :** une partie complète de chaque jeu dans un vrai navigateur, en taille mobile ; reprise après rechargement ; lancement hors ligne.

**Sur de vrais téléphones :** installation, mode avion, musique et sons, appui long, écran allumé, sur un iPhone et un Android.

## 7. Choix de règles à connaître

Les règles varient d'une édition et d'une table à l'autre. Ce document fixe une version cohérente pour l'app, et ces points sont des choix qu'on peut modifier :
- ordre exact de la nuit et poids des rôles ;
- Ange gagnant dès la 1re nuit, sans commencer la partie par un vote ;
- Gitane, Comédien et Voleur adaptés pour se jouer sans cartes physiques ;
- le Salvateur bloque l'infection et le Loup Blanc ;
- la potion de vie laisse à l'Ancien sa vie supplémentaire.
