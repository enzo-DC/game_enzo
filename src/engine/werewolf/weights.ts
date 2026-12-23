import type { RoleId } from "./types";

/**
 * Force estimée de chaque rôle, positive pour le village.
 * Une composition est équilibrée quand la somme est entre `MIN_SCORE` et `MAX_SCORE`.
 * À ajuster après de vraies parties : tout se règle ici.
 */
export const weights: Readonly<Record<RoleId, number>> = {
  chasseur: 3,
  cupidon: -3,
  "loup-garou": -6,
  "petite-fille": 3,
  sorciere: 4,
  villageois: 1,
  voleur: 0,
  voyante: 7,
  salvateur: 3,
  ancien: 2,
  "bouc-emissaire": 0,
  idiot: 2,
  corbeau: 3,
  "villageois-villageois": 2,
  renard: 4,
  "montreur-ours": 4,
  chevalier: 3,
  "juge-begue": 1,
  "deux-soeurs": 2, // par carte, 4 la paire
  "trois-freres": 2, // par carte, 6 le trio
  "grand-mechant": -8,
  "infect-pere": -8,
  "enfant-sauvage": -1,
  "chien-loup": -2,
  "loup-blanc": -4,
  servante: 2,
  comedien: 4,
  gitane: 2,
  "joueur-flute": -4,
  ange: -1,
  sectaire: -2,
};

export const MIN_SCORE = -3;
export const MAX_SCORE = 5;
