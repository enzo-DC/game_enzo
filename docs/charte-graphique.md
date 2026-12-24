# Charte graphique : papier découpé

L'app ressemble à des feuilles de couleur coupées aux ciseaux et posées les unes sur les autres.

## Couleurs

| Nom | Code | Emploi |
|---|---|---|
| Vermillon | `#F0371A` | Fond de l'Undercover, ce qu'on supprime, les loups |
| Rose | `#FFB9C6` | Accueil, peau, carte secrète |
| Paille | `#FFD355` | Ce qui est choisi, la lune, le jour |
| Corail | `#FF7658` | Papiers secondaires |
| Blanc | `#FFFFFF` | Champs, fenêtres, petits boutons |
| Encre | `#120D10` | Texte, bouton principal, silhouettes |
| Aubergine | `#260F2B` | Fond du Loup-Garou la nuit |
| Prune | `#4B1F4F` | Papiers posés sur l'aubergine |
| Grenat | `#5E0F1C` | Texte discret sur fond clair, gueule du loup |

- Sur vermillon : texte encre. Blanc seulement à partir de 24 px.
- Un message d'erreur est en grenat sur papier blanc, jamais en rouge sur rouge.
- Les couleurs de chaque monde sont des variables dans `src/app/globals.css` : écrire `var(--bg)`, `var(--main)`, `var(--mark)`, pas un code couleur.

## Lettres

- **Alphabet découpé** (`Wordmark`) : le logo et le nom des deux jeux, rien d'autre.
- **Londrina Solid 900** : titres, boutons principaux, prénoms. `Cut` pose les lettres un peu de travers.
- **Schibsted Grotesk** : tout le reste, 16 px minimum.

## Formes

- `.paper` : une feuille. `.strip` : une bande d'un bord à l'autre. `.btn` : un bouton.
- Coins de travers, jamais arrondis. Ombre nette et décalée, jamais floue.
- Le bouton principal sort de l'écran à droite. Le choix secondaire est un texte souligné (`btn-text`), dessous.
- Choisi : la feuille se penche et change de couleur. Sorti du jeu : le portrait est coupé en deux.

## Dessins

- Formes pleines, sans trait. Un personnage cadré large, coupé par le bord.
- Yeux blancs coupés de noir, nez en triangle, bouche en biais.
- Vérifier chaque dessin en grand et à 56 px.
- Une tête se détache toujours sur la couleur de son propre papier.

## Mouvement

- Environ 12 poses par seconde : courbes `--poses-slide`, `--poses-jump` et `--poses-short` dans `globals.css`. Jamais de fondu : du papier n'est pas transparent.
- Entrées en scène : classes de `src/ui/motion/enter.module.css`, avec `at(ms)` pour le départ et `wait(ms)` pour faire attendre une scène.
- Un bouton principal ne bouge pas à l'arrivée d'un écran : on peut toujours le toucher tout de suite.
- Accueil : les affiches vivent en boucle (`data-loop`), par gestes courts et longues pauses. Ce qui se touche ne bouge pas.
- Élimination : le portrait prend peur, subit sa mort, puis change de tête (peur, K.-O., pleurs, malade). Chaque mort a son fond, son objet et son bruit écrit : loups, poison, vote, tir, chagrin, épée, chute.
- La nuit ne montre jamais qui est visé : les morts ne se voient qu'au réveil, et elles ont toutes le même son.
- Une grande scène dure deux secondes au plus, et un appui la termine.
- Rien ne bouge si le téléphone demande moins d'animations.

## Secret

- Undercover : le même visage pour tous, col relevé sur la carte cachée.
- Loup-Garou : même dos ; la carte tenue montre le dessin en une seule encre sur papier rose.
- La nuit reste sombre et les portraits sont assombris, sauf celui qu'on choisit.

## Logo

Un loup sous un chapeau d'espion : les oreilles font le haut du chapeau. Ruban vermillon ; blanc quand le fond est vermillon.
