import type { RoleSheet } from "../types";

export const enfantSauvage: RoleSheet = {
  id: "enfant-sauvage",
  name: "Enfant sauvage",
  camp: "village",
  category: "changeant",
  group: "ext3",
  minPlayers: 9,
  power: "La première nuit, tu choisis un modèle. S’il meurt, tu deviens loup.",
  when: "La première nuit",
  tip: "Protège ton modèle, ou prépare-toi à changer de camp.",
  night: [
    {
      key: "enfant-sauvage",
      order: 40,
      nights: (night) => night === 1,
      say: "L’Enfant sauvage se réveille et désigne son modèle.",
      sleep: "L’Enfant sauvage se rendort.",
      choice: (state, actors) => ({ type: "players", from: state.alive.filter((id) => !actors.includes(id)), min: 1, max: 1 }),
      apply: (state, [model], [id]) => ({ ...state, models: { ...state.models, [id]: model } }),
    },
  ],
};
