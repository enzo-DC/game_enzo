import type { RoleSheet } from "../types";

export const corbeau: RoleSheet = {
  id: "corbeau",
  name: "Corbeau",
  camp: "village",
  category: "village",
  group: "ext1",
  minPlayers: 9,
  power: "Chaque nuit, tu peux donner deux voix contre un joueur pour le prochain vote.",
  when: "Chaque nuit, en dernier",
  tip: "Accuse avec prudence : tout le village verra ta cible.",
  night: [
    {
      key: "corbeau",
      order: 220,
      borrowedSay: "Désigne un joueur contre qui donner deux voix.",
      say: "Le Corbeau se réveille et désigne un joueur à accuser.",
      sleep: "Le Corbeau se rendort.",
      choice: (state) => ({ type: "players", from: state.alive, min: 0, max: 1 }),
      apply: (state, picked) => ({ ...state, raven: picked[0] ?? state.raven }),
    },
  ],
};
