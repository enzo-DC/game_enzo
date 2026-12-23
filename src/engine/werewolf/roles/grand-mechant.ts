import { prey, wolfDied } from "../state";
import type { RoleSheet } from "../types";

export const grandMechant: RoleSheet = {
  id: "grand-mechant",
  name: "Grand Méchant Loup",
  camp: "loups",
  category: "loups",
  group: "ext3",
  minPlayers: 13,
  power: "Tant qu’aucun loup n’est mort, tu dévores une seconde victime chaque nuit.",
  when: "Chaque nuit, après les loups",
  tip: "Protège la meute : à la première mort, tu perds ton pouvoir.",
  night: [
    {
      key: "grand-mechant",
      order: 160,
      mode: (state) => (!wolfDied(state) ? "act" : state.options.revealRoles ? "skip" : "bluff"),
      say: "Le Grand Méchant Loup se réveille et désigne une seconde victime.",
      sleep: "Le Grand Méchant Loup se rendort.",
      choice: (state) => {
        const from = prey(state).filter((id) => !state.night.attacks.includes(id) && !state.night.infected.includes(id));
        return { type: "players", from, min: 0, max: Math.min(1, from.length) };
      },
      apply: (state, picked) => ({ ...state, night: { ...state.night, attacks: [...state.night.attacks, ...picked] } }),
    },
  ],
};
