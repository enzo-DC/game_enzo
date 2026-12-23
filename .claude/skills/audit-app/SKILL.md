---
name: audit-app
description: Use when l'utilisateur veut savoir ce qui ne va pas dans l'app côté UX ou UI, noter les écrans, simplifier un parcours, ou comparer avant et après un changement d'écran (« note l'app », « c'est pas simple », « c'est moche », « audit », « refais l'UX »).
---

# Audit UX + UI

Deux regards notent chaque écran séparément, puis se confrontent. **UX** : est-ce que j'y arrive sans réfléchir ? **UI** : est-ce que mes yeux vont au bon endroit ? Aucun des deux ne conclut seul.

L'audit ne modifie pas l'app. On corrige seulement si l'utilisateur le demande ensuite.

## 1. Capturer

```
npm run audit
```

Construit la version de test, puis joue à l'app dans `test-results/audit/` :
- `NN-ecran.png` : ce qu'on voit sans défiler ; `NN-ecran-entier.png` si la page défile ; `planche-N.png` : vue d'ensemble ;
- `mesures.json` : hauteur, boutons, mots, contrastes, cibles et nombre d'appuis depuis l'ouverture.

**Regarder toutes les planches**, puis en grand chaque écran noté 6 ou moins. Une note sans capture regardée ne compte pas. Un écran absent des captures est annoncé comme non vu, jamais noté d'après le code.

## 2. Noter, séparément

1. UX avec [ux.md](ux.md). S'aider du skill `design:design-critique` s'il est présent.
2. UI avec [ui.md](ui.md), sans changer les notes UX. S'aider de `ui-ux-pro-max:ui-ux-pro-max` s'il est présent.

| Note | Sens |
|---|---|
| 9-10 | Rien à changer |
| 7-8 | Bien, détails |
| 5-6 | Ça marche, mais on hésite |
| 3-4 | On se trompe ou on abandonne |
| 0-2 | Bloquant |

Chaque note sous 7 cite une preuve : une capture ou une mesure. Pas de note de politesse.

## 3. Confronter

Pour chaque problème, l'autre regard répond :

- **Les deux d'accord** : priorité haute, une seule correction qui règle les deux.
- **UX seul** : l'UI vérifie que la correction garde le style du jeu.
- **UI seul** : l'UX vérifie que ça change quelque chose pour un joueur. Sinon, priorité basse.
- **Désaccord** : écrire les deux avis en une ligne et trancher. À égalité, le plus simple à utiliser gagne.

Écart de 3 points ou plus entre les deux notes d'un écran : l'expliquer.

Une correction ne doit jamais trahir un rôle, réduire un bouton sous 48 px ni contredire `docs/cahier-des-charges.md`. Si elle le contredit, le dire et laisser l'utilisateur décider.

## 4. Classer

Gravité × fréquence : un petit frein vu à chaque tour passe avant un gros frein vu une fois.

- **P1** : fait se tromper, bloque, ou ralentit à chaque partie
- **P2** : fait hésiter
- **P3** : finition

## 5. Rendre

Écrire `docs/audits/AAAA-MM-JJ.md` : note UX, note UI, tableau des écrans, problèmes classés (écran, constat, preuve, avis UX, avis UI, correction), ce qui marche, ce qui n'a pas été vu. S'il existe un audit plus ancien, comparer les notes.

Dans la conversation, en français simple : les deux notes, les 5 problèmes principaux avec leur correction, puis une seule question : par quoi commencer. Dire que ces notes viennent d'une analyse et pas de vrais joueurs.
