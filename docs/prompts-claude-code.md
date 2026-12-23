# Prompts pour Claude Code

## Avant de commencer

1. Le projet est dans le dossier `game_enzo`, déjà relié à GitHub.
2. Le cahier des charges est déjà dans `docs/`.
3. Ouvre `game_enzo` dans Claude Code (pas le dossier `loup_garoup` au-dessus).

## Mode d'emploi

- **Une étape = une nouvelle session.** Colle un seul prompt à la fois.
- Joue avec le résultat avant de passer à la suite, et fais corriger ce qui ne va pas dans la même session.
- Après l'étape 2, l'Undercover est jouable. Après l'étape 4, le Loup-Garou l'est aussi.

---

## Étape 1 : la base

```text
Lis docs/cahier-des-charges.md en entier : c'est la référence du projet.

Cette étape couvre seulement les sections 2 et 3 : la base commune.
Utilise superpowers:writing-plans pour me proposer un plan court, attends mon accord, puis construis.

À faire :
- Initialise le projet Next.js à la racine du dépôt (git existe déjà, garde docs/) (TypeScript strict, export statique), avec Vitest et Playwright.
- Crée un CLAUDE.md court : but du projet, commandes, organisation des dossiers, règle « engine/ n'importe ni React ni le navigateur », et renvoi vers le cahier des charges.
- Accueil avec les deux jeux.
- Gestion des joueurs : ajout, ordre de la table, absents, photo optionnelle.
- Composants « passe le téléphone » et « carte secrète » à appui maintenu.
- Sauvegarde locale, installation sur l'écran d'accueil, fonctionnement hors ligne.

Pour le style, utilise example-skills:frontend-design.
Pour le service worker, lis la doc actuelle, puis vérifie le contenu de out/ : la compatibilité avec l'export statique n'est pas garantie.

Terminé quand : le build passe, les joueurs restent après un rechargement, et un test Playwright ouvre l'app sans réseau. Montre-moi des captures en taille mobile.
Ne commence aucun des deux jeux.
```

## Étape 2 : l'Undercover

```text
Lis docs/cahier-des-charges.md (sections 3, 4 et 6) et CLAUDE.md. Regarde le code existant et réutilise les composants communs.

Construis l'Undercover complet, dans cet ordre :
1. Le moteur dans engine/undercover, avec superpowers:test-driven-development.
2. Les 300 paires de mots, 30 par thème. Relis-les : pas de synonymes, pas de doublons, connues d'un public français de 18 à 25 ans.
3. Les écrans, dans l'ambiance espion et néon (example-skills:frontend-design).
4. « Mes mots ».

Points à ne pas rater :
- Civil et Undercover voient exactement le même écran. Seul Mister White connaît son rôle.
- Mister White ne parle jamais en premier.
- Quand il se trompe, le mot n'est pas montré aux autres.
- « Nouveau mot à chaque manche » garde les rôles.
- « Rejouer » ne redemande pas les noms.

Terminé quand : les tests passent, et tu as joué dans le navigateur (example-skills:webapp-testing) une partie normale et une partie avec changement de mot, jusqu'à la fin.
```

## Étape 3 : le moteur du Loup-Garou

```text
Lis docs/cahier-des-charges.md (sections 2, 5, 6 et 7) et CLAUDE.md.

Cette étape construit seulement le moteur dans engine/werewolf, sans écran, avec les rôles du groupe « Base » et les statuts Capitaine et Amoureux.
Utilise superpowers:writing-plans, attends mon accord sur le plan, puis superpowers:test-driven-development.

Contraintes :
- L'état se recalcule à partir d'une liste d'événements. Annuler et reprendre reposent dessus.
- Chaque rôle est une fiche dans son propre fichier : camp, poids, minimum de joueurs, moment d'appel, action, effets. Ajouter un rôle ne doit pas obliger à modifier les autres.
- Prévois dès maintenant les besoins des extensions : changement de camp, pouvoirs perdus, nuits alternées, attaques multiples, morts différées, voisins de table.
- Les morts de la nuit restent en attente jusqu'au matin et suivent l'ordre de la section « Calcul du matin ».
- Chaque résultat garde son explication, pour le résumé du narrateur.

Terminé quand : les cas obligatoires qui concernent ces rôles passent, ainsi que la simulation de 1 000 parties par nombre de joueurs.
Si une règle te paraît ambiguë, demande-moi au lieu d'inventer.
```

## Étape 4 : les écrans du Loup-Garou

```text
Lis docs/cahier-des-charges.md (sections 3 et 5) et CLAUDE.md. Le moteur existe dans engine/werewolf : les écrans l'utilisent et ne recalculent aucune règle.

Construis :
- Composition automatique (3 styles) et manuelle, avec l'indicateur d'équilibre.
- Distribution : nom, rôle, dessin, camp, pouvoir, moment d'appel, conseil.
- Nuit guidée, résumé privé du matin, écran d'annonce, journée, fin de partie.
- Tableau du narrateur, avec Annuler et Corriger.
- Les dessins SVG des rôles de base.

Utilise example-skills:frontend-design : nuit, forêt, lune. Montre-moi d'abord 3 dessins de rôles et attends mon accord avant de faire les autres.

Pense au narrateur : il lit dans le noir, d'une seule main, parfois après quelques verres. Une seule action par écran, gros boutons, phrase à lire bien visible.

Terminé quand : tu as joué dans le navigateur (example-skills:webapp-testing) une partie à 8 joueurs où la Sorcière sauve la victime, et une autre où le Chasseur meurt, avec un retour en arrière et un rechargement en pleine nuit.
```

## Étape 5 : les extensions

À coller **quatre fois**, dans quatre sessions, en remplaçant `Ext. 1` par `Ext. 2`, puis `Ext. 3`, puis `Ext. 4`.

```text
Lis docs/cahier-des-charges.md (sections 5, 6 et 7) et CLAUDE.md. Regarde comment les rôles existants sont faits et suis le même modèle.

Ajoute tous les rôles du groupe « Ext. 1 », et seulement ceux-là. Pour chacun :
- la fiche du moteur, avec superpowers:test-driven-development ;
- les interactions avec les rôles déjà présents, surtout Ancien, Sorcière, Salvateur, Amoureux, Chasseur et Capitaine quand ils existent ;
- l'étape de nuit ou de jour pour le narrateur ;
- le texte de la carte et le dessin, dans le même style que les autres.

Terminé quand : les cas obligatoires concernés passent, la simulation passe avec ces rôles, les anciens tests passent toujours, et tu as joué dans le navigateur une partie qui utilise les nouveaux rôles.
Termine par la liste des interactions testées et de celles dont tu n'es pas sûr.
```

## Étape 6 : finitions et mise en ligne

```text
Lis docs/cahier-des-charges.md en entier et CLAUDE.md.

1. Compare l'app au cahier des charges, point par point, et liste les écarts. Attends mon accord avant de corriger.
2. Lance /code-review sur le projet et corrige les vrais bugs.
3. Vérifie la lisibilité et la taille des boutons avec design:accessibility-review, à 360 px de large.
4. Vérifie le démarrage hors ligne et la reprise d'une partie.
5. Explique-moi pas à pas comment mettre l'app en ligne gratuitement sur un hébergement statique. Ne publie rien sans mon accord.
6. Donne-moi une liste de tests à faire moi-même sur un iPhone et un Android.
```

---

## Si quelque chose ne va pas

```text
Bug : [ce que j'ai fait], [ce qui s'est passé], [ce qui aurait dû se passer].
Utilise superpowers:systematic-debugging. Trouve la cause, écris un test qui reproduit le bug, puis corrige.
```

## Changer une règle

```text
Je veux changer cette règle : [la règle].
Mets d'abord à jour docs/cahier-des-charges.md, dis-moi quels autres rôles sont touchés, puis modifie le moteur et les tests.
```

## Skills utilisés

| Skill | Sert à |
|---|---|
| `superpowers:writing-plans` | Planifier avant de coder |
| `superpowers:test-driven-development` | Fiabiliser les règles |
| `superpowers:systematic-debugging` | Corriger les bugs à la source |
| `example-skills:frontend-design` | Donner un vrai style de jeu |
| `example-skills:webapp-testing` | Jouer des parties dans un navigateur |
| `design:accessibility-review` | Vérifier la lisibilité |
