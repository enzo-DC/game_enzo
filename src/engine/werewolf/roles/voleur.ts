import type { RoleId, RoleSheet } from "../types";

export const voleur: RoleSheet = {
  id: "voleur",
  name: "Voleur",
  camp: "village",
  category: "changeant",
  group: "base",
  minPlayers: 8,
  power: "La première nuit, tu peux échanger ta carte contre l’une des deux mises de côté.",
  when: "La première nuit",
  tip: "Si tu gardes ta carte, tu joues comme un Villageois.",
  night: [
    {
      key: "voleur",
      order: 10,
      nights: (night) => night === 1,
      say: "Le Voleur se réveille. Veux-tu échanger ta carte ?",
      screenShown: true,
      notes: () => ["Montre-lui l’écran : il désigne une carte, ou fait non de la tête."],
      sleep: "Le Voleur se rendort.",
      choice: (state) => ({ type: "roles", from: state.center, min: 0, max: 1 }),
      apply: (state, picked, [id]) => {
        const role = picked[0] as RoleId | undefined;
        if (!role) return state;
        const center = [...state.center];
        center[center.indexOf(role)] = "voleur";
        return { ...state, center, roles: { ...state.roles, [id]: role } };
      },
    },
  ],
};
