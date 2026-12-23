import type { RoleSheet } from "../types";

const firstNight = (night: number) => night === 1;

export const cupidon: RoleSheet = {
  id: "cupidon",
  name: "Cupidon",
  camp: "village",
  category: "village",
  group: "base",
  minPlayers: 8,
  power: "La première nuit, tu désignes deux Amoureux. Si l’un meurt, l’autre aussi.",
  when: "La première nuit",
  tip: "Tu peux te choisir. Un couple loup et villageois gagne en restant seul en vie.",
  night: [
    {
      key: "cupidon",
      order: 20,
      nights: firstNight,
      say: "Cupidon se réveille et désigne deux Amoureux.",
      sleep: "Cupidon se rendort.",
      choice: (state) => ({ type: "players", from: state.alive, min: 2, max: 2 }),
      apply: (state, picked) => ({ ...state, lovers: picked }),
    },
    {
      key: "amoureux",
      order: 30,
      nights: firstNight,
      actors: (state) => state.lovers,
      say: "Je touche l’épaule des deux Amoureux. Ils se réveillent et se reconnaissent.",
      sleep: "Les Amoureux se rendorment.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
