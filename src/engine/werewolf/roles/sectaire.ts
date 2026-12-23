import type { RoleSheet } from "../types";

export const sectaire: RoleSheet = {
  id: "sectaire",
  name: "Abominable Sectaire",
  camp: "solitaire",
  category: "solitaire",
  group: "ext4",
  minPlayers: 12,
  power: "Le village est coupé en deux. Tu gagnes si tout le groupe opposé meurt et pas toi.",
  when: "La première nuit",
  tip: "Pousse le village à voter contre l’autre groupe, discrètement.",
  night: [
    {
      key: "sectaire",
      order: 70,
      nights: (night) => night === 1,
      say: "Le Sectaire se réveille. Je lui montre le groupe à éliminer.",
      notes: () => ["Choisis un critère visible, comme les lunettes ou la barbe. Touche tout le groupe opposé au sien."],
      sleep: "Le Sectaire se rendort.",
      choice: (state, actors) => {
        const from = state.alive.filter((id) => !actors.includes(id));
        return { type: "players", from, min: Math.ceil(state.players.length / 3), max: from.length };
      },
      apply: (state, sect) => ({ ...state, sect }),
    },
  ],
};
