# Étape 3 : plan du moteur du Loup-Garou

Plan volontairement court. Référence : `docs/cahier-des-charges.md`, sections 2, 5, 6 et 7. Aucun écran dans cette étape.

**But :** toutes les règles de base jouables par des tests : Loup-Garou, Villageois, Voyante, Sorcière, Chasseur, Cupidon, Petite Fille, Voleur, plus Capitaine et Amoureux.

## Principe

- Une partie est une liste d'événements. `replay()` recalcule l'état. Annuler = retirer la dernière action du narrateur et ses suites.
- Le moteur annonce toujours **la prochaine étape** (`state.step`) : qui appeler, quel choix faire, qui peut être choisi. L'écran ne fera qu'afficher cette étape et renvoyer la réponse.
- Chaque rôle est une fiche dans son fichier. Le moteur parcourt les fiches et ne connaît aucun rôle par son nom, sauf « Loup-Garou » et « Villageois » simples.
- La nuit remplit une liste d'intentions (attaques, soins, poison). Le matin les règle dans l'ordre du cahier des charges, avec une explication pour chaque joueur concerné.
- Les morts passent par une file unique : chagrin, tir, succession du Capitaine. Une mort ne se traite qu'une fois, donc pas de boucle.

## Fichiers (`src/engine/werewolf/`)

| Fichier | Rôle |
|---|---|
| `types.ts` | État, étapes, événements, forme d'une fiche de rôle |
| `roles/*.ts` | Une fiche par rôle, réunies dans `roles/index.ts` |
| `composition.ts` | Nombre de loups, tirage équilibré, vérifications |
| `weights.ts` | Poids des rôles, à ajuster après de vraies parties |
| `night.ts` | Ordre d'appel et étapes de nuit |
| `dawn.ts` | Calcul du matin et explications |
| `deaths.ts` | Morts en chaîne |
| `day.ts` | Élection, vote, égalités |
| `victory.ts` | Conditions de victoire |
| `game.ts` | Création, application des événements, annulation |

## Prévu pour les extensions

Changement de camp, pouvoirs perdus, nuits alternées, attaques multiples, morts différées et voisins de table ont leur place dans l'état dès maintenant.

## Ordre

- [x] 1. Types, fiches de base, composition
- [x] 2. Nuit et matin
- [x] 3. Morts en chaîne et victoire
- [x] 4. Journée : Capitaine, vote, égalités
- [x] 5. Annulation, cas obligatoires, simulation de 1 000 parties pour chaque taille de 6 à 24

Tests écrits avant le code à chaque étape. Branche `feat/loup-garou-moteur`, commits locaux.
