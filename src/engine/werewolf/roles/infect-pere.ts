import { hasUsed, spend } from "../state";
import type { RoleSheet } from "../types";

export const infectPere: RoleSheet = {
  id: "infect-pere",
  name: "Infect Père des Loups",
  camp: "loups",
  category: "loups",
  group: "ext3",
  minPlayers: 12,
  power: "Une fois par partie, tu infectes la victime : elle survit et devient loup.",
  when: "Chaque nuit, après les loups",
  tip: "Infecte un joueur dont le pouvoir servira la meute.",
  night: [
    {
      key: "infect-pere",
      order: 150,
      mode: (state, [id]) => (hasUsed(state, id, "infection") ? "bluff" : "act"),
      say: "L’Infect Père des Loups se réveille. Veux-tu infecter la victime ?",
      notes: (state) => (state.night.attacks.length ? [] : ["Aucune victime cette nuit."]),
      sleep: "L’Infect Père des Loups se rendort.",
      choice: (state) => ({ type: "players", from: state.night.attacks, min: 0, max: Math.min(1, state.night.attacks.length) }),
      apply: (state, picked, [id]) =>
        picked.length
          ? {
              ...spend(state, id, "infection"),
              night: { ...state.night, infected: picked, attacks: state.night.attacks.filter((p) => !picked.includes(p)) },
            }
          : state,
    },
  ],
};
