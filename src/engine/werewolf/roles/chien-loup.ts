import type { Camp, RoleSheet } from "../types";

export const chienLoup: RoleSheet = {
  id: "chien-loup",
  name: "Chien-Loup",
  camp: "village",
  category: "changeant",
  group: "ext3",
  minPlayers: 9,
  power: "La première nuit, tu choisis ton camp : le village ou les loups.",
  when: "La première nuit",
  tip: "Ne dis jamais quel camp tu as choisi, même en plaisantant.",
  night: [
    {
      key: "chien-loup",
      order: 50,
      nights: (night) => night === 1,
      say: "Le Chien-Loup se réveille et choisit son camp.",
      notes: () => ["Pouce levé\u00a0: village. Pouce baissé\u00a0: loups."],
      sleep: "Le Chien-Loup se rendort.",
      choice: () => ({ type: "options", from: ["village", "loups"], min: 1, max: 1 }),
      apply: (state, [camp], [id]) => ({ ...state, camps: { ...state.camps, [id]: camp as Camp } }),
    },
  ],
};
