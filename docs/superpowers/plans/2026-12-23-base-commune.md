# Étape 1 : plan de la base commune

Plan volontairement court, à la demande du projet. Référence : `docs/cahier-des-charges.md`, sections 2 et 3.

**But :** une app installable et hors ligne, avec l'accueil, la gestion des joueurs et la distribution secrète des cartes, prête à recevoir les deux jeux.

## Choix techniques

- **Next.js 16, TypeScript strict, export statique**, à la racine du dépôt. Version de TypeScript : celle que choisit `create-next-app`.
- **Style :** CSS Modules et variables CSS, une palette par univers (accueil, Undercover, Loup-Garou). Pas de bibliothèque de composants.
- **Stockage :** IndexedDB avec le paquet `idb`.
- **Hors ligne :** un petit service worker maison plutôt que Serwist, dont la compatibilité avec l'export statique n'est pas documentée. Un script lancé après `next build` liste les fichiers de `out/` et génère `out/sw.js`.
- **Tests :** Vitest pour la logique, Playwright pour l'app construite, sur les moteurs de Chrome et de Safari.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/app/` | Pages : accueil, `/joueurs`, `/undercover`, `/loup-garou` (ces deux-là affichent « Bientôt ») |
| `src/ui/shared/players/` | Liste, ajout, ordre, présence, photo |
| `src/ui/shared/PassPhone.tsx` | « Passe le téléphone à… » |
| `src/ui/shared/SecretCard.tsx` | Carte visible seulement pendant l'appui |
| `src/ui/shared/Deal.tsx` | Enchaîne passage, choix de carte et révélation |
| `src/ui/shared/useWakeLock.ts` | Écran allumé |
| `src/storage/` | Base locale, joueurs, réglages, partie en cours |
| `src/lib/players.ts` | Règles des joueurs, fonctions pures |
| `src/lib/random.ts` | Tirage et mélange équitables |
| `src/lib/photo.ts` | Recadrage carré à 256 px |
| `scripts/build-sw.mjs` | Génère le service worker |
| `tests/e2e/` | Tests Playwright |

`src/engine/` n'est pas créé ici : il arrive à l'étape 2.

## Tâches

Chaque tâche finit par ses tests au vert et un commit local.

- [x] **1. Projet.** Next.js, Vitest, Playwright, `.gitignore`, `CLAUDE.md`. Vérification : build, lint, types.
- [x] **2. Logique.** Test d'abord. `random.ts` : `randomInt(max)`, `shuffle(list)`. `players.ts` : ajouter, renommer, déplacer, activer, supprimer. Cas testés : nom vide, espaces, doublon sans tenir compte des majuscules, 16 caractères maximum, mélange sans perte.
- [x] **3. Stockage.** Test d'abord. Joueurs, réglages, partie en cours par jeu, « Tout effacer ». Demande de stockage persistant.
- [x] **4. Accueil et style.** Deux portes vers les jeux, accès aux joueurs. Boutons de 48 px minimum, animations réduites si demandé.
- [x] **5. Joueurs.** Ajout rapide, ordre par glisser et par flèches, absents, photo optionnelle avec retour à l'initiale. Test : tout est conservé après rechargement.
- [x] **6. Distribution secrète.** Passage, choix d'une carte, appui maintenu. Tests : cachée au relâchement, au changement d'app et au bouton retour ; « suivant » absent avant d'avoir vu ; même apparence pour toutes les cartes. Une page de démonstration réservée aux tests, absente du build final.
- [x] **7. Installation et hors ligne.** Manifeste, icônes, service worker, conseil d'installation iPhone, écran allumé. Test : première visite, coupure du réseau, puis ouverture de chaque page.
- [x] **8. Vérification finale.** Tous les tests, captures à 360 et 390 px, relecture face aux sections 2 et 3.

## Hors de cette étape

- Aucun écran ni règle des deux jeux.
- « Reprendre », « Rejouer » et « Revoir ma carte » : la sauvegarde est prête ici, les boutons arrivent avec les jeux.
- Mise en ligne et essai sur de vrais téléphones : étape 6. Les tests automatiques ne remplacent pas l'essai sur iPhone.

## Git

Branche `feat/base-commune`, commits locaux après chaque tâche. Aucun envoi sur GitHub sans accord.
