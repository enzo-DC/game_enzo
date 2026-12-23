import type { RoleSheet } from "../types";

export const petiteFille: RoleSheet = {
  id: "petite-fille",
  name: "Petite Fille",
  camp: "village",
  category: "village",
  group: "base",
  minPlayers: 8,
  power: "Tu peux espionner pendant le tour des loups, en entrouvrant les yeux.",
  when: "Pendant le tour des loups",
  tip: "Reste discrète : si les loups te voient, ils te choisiront.",
  duringWolves: "La Petite Fille a le droit d’espionner, sans parler ni bouger.",
};
