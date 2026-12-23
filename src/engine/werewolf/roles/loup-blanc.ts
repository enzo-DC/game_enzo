import { wolves } from "../state";
import type { RoleSheet } from "../types";

export const loupBlanc: RoleSheet = {
  id: "loup-blanc",
  name: "Loup-Garou Blanc",
  camp: "solitaire",
  category: "loups",
  group: "ext3",
  minPlayers: 12,
  power: "Tu chasses avec les loups, mais tu gagnes seul si tu es le dernier en vie.",
  when: "Chaque nuit avec les loups",
  tip: "Une nuit sur deux, tu peux dévorer un loup. Choisis bien ton moment.",
  night: [
    {
      key: "loup-blanc",
      order: 170,
      nights: (night) => night % 2 === 0,
      say: "Le Loup-Garou Blanc se réveille. Veux-tu dévorer un loup ?",
      sleep: "Le Loup-Garou Blanc se rendort.",
      choice: (state, actors) => {
        const from = wolves(state).filter((id) => !actors.includes(id));
        return { type: "players", from, min: 0, max: Math.min(1, from.length) };
      },
      apply: (state, picked) => ({ ...state, night: { ...state.night, attacks: [...state.night.attacks, ...picked] } }),
    },
  ],
};
