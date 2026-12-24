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
- `npm run audit` : captures et mesures de tous les écrans dans `test-results/audit/`, pour le skill `audit-app` ; bilans dans `docs/audits/`

## Organisation

- `src/engine/` : règles des jeux, fonctions pures. **N'importe jamais React, le navigateur ni le stockage.**
- `src/lib/` : logique commune (joueurs, hasard, distribution)
- `src/storage/` : seul endroit qui touche à IndexedDB
- `src/ui/shared/` : composants communs aux deux jeux
- `useBackGesture(back)` (dans `ui/shared/`) : le geste « retour » du téléphone appelle la même fonction que la flèche de `Screen`
- `src/ui/art/` : dessins en papier découpé et titres. Style : `docs/charte-graphique.md`
- `src/ui/scenes/` : grandes scènes plein écran (nuit, matin, explosion, éliminations), lancées par `useScenes().cue()`. Planche : `/demo-scenes/`. Une nouvelle façon de mourir s'ajoute dans `manners.ts`
- `src/ui/motion/` : animations, sons et musiques. `Motion` fige puis termine les animations au moindre appui
- `src/app/` : pages

## Règles

- Aucune donnée de joueur ne quitte le téléphone ; aucune ressource chargée depuis un autre site.
- Hasard : `src/lib/random.ts`, jamais `Math.random`.
- Rien ne doit trahir une carte vue de loin : même fond, même durée, pas de son ni de vibration propres à un rôle.
- Boutons de 48 px minimum, utilisable à 360 px de large.
- Son : `useSound()`, jamais sur une carte secrète ni la nuit. Musique : `useMusic()`, le dernier écran affiché décide, `null` = silence. Tout est fabriqué par `recipes.ts` et `themes.ts`, sans fichier.
- La nuit, rien à l'écran ni au son ne dit qui est visé. Au réveil, toutes les morts ont le même son.
- Test d'abord pour toute règle de jeu.

## Dessins

- Un dessin est une liste de formes pleines `[encre, tracé]` (`ui/art/paper.ts`). Ni trait, ni dégradé, ni flou.
- `ui/art/faces.ts` : têtes des joueurs, au choix. L'ordre est enregistré avec les joueurs : ajouter à la fin seulement, et changer `FACE_COUNT` dans `lib/players.ts`. Lui donner aussi un nom dans `faceNames` et la place de ses yeux et de sa bouche dans `moods.ts` (`features`), pour ses expressions.
- Icônes de l'app : `node scripts/icons.mjs`, depuis le logo `symbol` de `ui/art/scenes.ts`.
- La police des titres n'a pas le signe « × ».

## Tests navigateur

- Importer `test` depuis `tests/e2e/test.ts`, qui sert `out-e2e/` depuis le disque : sous Windows, un vrai serveur peut se figer plusieurs secondes à chaque connexion fermée.
- `settle(page)` avant de mesurer ou de maintenir un appui : image par image, Playwright croit immobile un élément qui bouge encore.
- `small.spec.ts` vérifie que l'essentiel se voit sans défiler dans le navigateur de petits téléphones (dès 553 px de haut). `comfort.spec.ts` : geste « retour », partie en cours, vrais choix, texte agrandi, téléphone couché. `saved.ts` ouvre une partie à un moment précis.
- Une page `page.e2e.tsx` n'existe que dans la version de test (exemple : `/demo-distribution/`).
- `scripts/build-sw.mjs` corrige aussi des noms de fichiers mal exportés par Next.js sous Windows : toujours passer par `npm run build`.

## Loup-Garou

- `src/engine/werewolf/` : règles. Une partie est une liste d'événements ; `currentStep()` dit quoi afficher, l'écran renvoie un événement `answer`.
- `src/ui/werewolf/` : écrans. `StepView` découpe chaque étape en écrans à une seule action ; aucune règle n'y est recalculée.
- `Ready` bloque les boutons 350 ms à l'affichage, contre les doubles appuis : l'utiliser pour tout bouton qui change d'écran.
- Ajouter un rôle : une fiche dans `roles/`, son identifiant dans `types.ts`, une ligne dans `roles/index.ts`, son poids dans `weights.ts`, son dessin dans `ui/werewolf/art/<rôle>.ts` et une ligne dans `art/index.tsx` (planche : `/demo-roles/`), et ses textes dans `labels.ts` s'il agit.
- Effets hors de la nuit : `onDeath` (effet immédiat d'une mort) et `lastWords` (choix après une mort) dans la fiche. Le jour (Servante, Idiot, Bouc, Juge) est dans `day.ts`, l'aube (Ancien, infection, ours, esprits) dans `dawn.ts`.
- « Est-ce un loup ? » : toujours `isWolf()`, car le Loup-Garou Blanc est solitaire. « A-t-il encore son pouvoir ? » : `powersOf()`, qui compte aussi l'emprunt du Comédien.
- `simulation.test.ts` joue 19 000 parties, dont la moitié avec des mélanges de rôles libres ; `tests/e2e/roles.spec.ts` joue des parties entières à l'écran.

## Undercover

- `src/engine/undercover/` : règles, `src/data/words.ts` : paires de mots, `src/ui/undercover/` : écrans.
- Une partie est une liste d’événements rejouée par `replay()`. Les tirages y sont enregistrés.
- Textes : éviter les accords (« Ana quitte la partie », pas « Ana est éliminé »).
