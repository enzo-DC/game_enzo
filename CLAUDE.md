@AGENTS.md

# Jeux de soirée

App web en français pour jouer à l'Undercover et au Loup-Garou avec un seul téléphone qui circule. Pas de serveur, pas de compte, hors ligne après la première visite.

**Référence : `docs/cahier-des-charges.md`.** Il gagne sur tout prompt qui le contredit.

## Commandes

- `npm run dev` : développement
- `npm test` : tests de logique (Vitest)
- `npm run typecheck`, `npm run lint`
- `npm run build` : export statique dans `out/`, puis génération de `out/sw.js`
- `npm run e2e` : construit une version de test dans `out/` et lance Playwright (Chrome et Safari mobiles). Relancer `npm run build` avant toute mise en ligne.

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
