@AGENTS.md

# Jeux de soirée

App web en français pour jouer à l'Undercover et au Loup-Garou avec un seul téléphone qui circule. Pas de serveur, pas de compte, hors ligne après la première visite.

**Référence : `docs/cahier-des-charges.md`.** Il gagne sur tout prompt qui le contredit.

## Commandes

- `npm run dev` : développement
- `npm test` : tests de logique (Vitest)
- `npm run typecheck`, `npm run lint`
- `npm run build` : export statique dans `out/`, puis génération de `out/sw.js`
- `npm run e2e` : construit une version de test dans `out-e2e/` et lance Playwright (Chrome et Safari mobiles)
- `npm run preview` : sert `out/` sur http://127.0.0.1:4173

## Organisation

- `src/engine/` : règles des jeux, fonctions pures. **N'importe jamais React, le navigateur ni le stockage.**
- `src/lib/` : logique commune (joueurs, hasard, photo)
- `src/storage/` : seul endroit qui touche à IndexedDB
- `src/ui/shared/` : composants communs aux deux jeux
- `src/app/` : pages

## Règles

- Aucune donnée de joueur ne quitte le téléphone ; aucune ressource chargée depuis un autre site.
- Hasard : `src/lib/random.ts`, jamais `Math.random`.
- Rien ne doit trahir une carte vue de loin : même fond, même durée, pas de son ni de vibration propres à un rôle.
- Boutons de 48 px minimum, utilisable à 360 px de large.
- Test d'abord pour toute règle de jeu.

## Tests navigateur

- Importer `test` depuis `tests/e2e/test.ts`, qui sert `out-e2e/` depuis le disque : sous Windows, un vrai serveur peut se figer plusieurs secondes à chaque connexion fermée.
- Une page `page.e2e.tsx` n'existe que dans la version de test (exemple : `/demo-distribution/`).
- `scripts/build-sw.mjs` corrige aussi des noms de fichiers mal exportés par Next.js sous Windows : toujours passer par `npm run build`.

## Loup-Garou

- `src/engine/werewolf/` : règles. Une partie est une liste d'événements ; `currentStep()` dit quoi afficher, l'écran renvoie un événement `answer`.
- `src/ui/werewolf/` : écrans. `StepView` découpe chaque étape en écrans à une seule action ; aucune règle n'y est recalculée.
- `Ready` bloque les boutons 350 ms à l'affichage, contre les doubles appuis : l'utiliser pour tout bouton qui change d'écran.
- Ajouter un rôle : une fiche dans `roles/`, son identifiant dans `types.ts`, une ligne dans `roles/index.ts`, son poids dans `weights.ts`, son dessin dans `ui/werewolf/art/` (planche : `/demo-roles/`), et ses textes dans `labels.ts` s'il agit.

## Undercover

- `src/engine/undercover/` : règles, `src/data/words.ts` : paires de mots, `src/ui/undercover/` : écrans.
- Une partie est une liste d’événements rejouée par `replay()`. Les tirages y sont enregistrés.
- Textes : éviter les accords (« Ana quitte la partie », pas « Ana est éliminé »).
