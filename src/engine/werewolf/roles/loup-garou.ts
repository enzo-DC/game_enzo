import { wolves } from "../state";
import type { RoleSheet } from "../types";

export const loupGarou: RoleSheet = {
  id: "loup-garou",
  name: "Loup-Garou",
  camp: "loups",
  category: "loups",
  group: "base",
  minPlayers: 6,
  many: true,
  power: "Chaque nuit, tu dévores une victime avec les autres loups.",
  when: "Chaque nuit",
  tip: "Le jour, accuse avec autant d’énergie que les villageois.",
  night: [
    {
      key: "loups",
      order: 140,
      actors: wolves,
      say: "Les Loups-Garous se réveillent, se reconnaissent et désignent une victime.",
      sleep: "Les Loups-Garous se rendorment.",
      choice: (state) => ({
        type: "players",
        from: state.alive.filter((id) => state.camps[id] !== "loups"),
        min: 0,
        max: 1,
      }),
      apply: (state, picked) => ({
        ...state,
        night: { ...state.night, attacks: [...state.night.attacks, ...picked] },
      }),
    },
  ],
};
