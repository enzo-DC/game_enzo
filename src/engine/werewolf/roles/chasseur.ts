import type { RoleSheet } from "../types";

export const chasseur: RoleSheet = {
  id: "chasseur",
  name: "Chasseur",
  camp: "village",
  category: "village",
  group: "base",
  minPlayers: 7,
  power: "Quand tu meurs, tu élimines aussitôt un joueur de ton choix.",
  when: "À ta mort",
  tip: "Garde un suspect en tête : tu devras choisir vite.",
  lastWords: {
    say: "Le Chasseur tire une dernière fois. Qui emporte-t-il ?",
    cause: "chasseur",
    choice: (state) => ({ type: "players", from: state.alive, min: 1, max: 1 }),
  },
};
