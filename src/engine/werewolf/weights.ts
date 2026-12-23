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
};

export const MIN_SCORE = -3;
export const MAX_SCORE = 5;
