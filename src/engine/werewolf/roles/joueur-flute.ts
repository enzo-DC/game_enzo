import type { RoleSheet } from "../types";

export const joueurFlute: RoleSheet = {
  id: "joueur-flute",
  name: "Joueur de Flûte",
  camp: "solitaire",
  category: "solitaire",
  group: "ext4",
  minPlayers: 12,
  power: "Chaque nuit, tu charmes deux joueurs. Tu gagnes quand tous les vivants le sont.",
  when: "Chaque nuit",
  tip: "Fais-toi oublier : tu dois rester en vie jusqu’au bout.",
  night: [
    {
      key: "joueur-flute",
      order: 200,
      say: "Le Joueur de Flûte se réveille et désigne deux joueurs à charmer.",
      sleep: "Le Joueur de Flûte se rendort.",
      choice: (state, actors) => {
        const from = state.alive.filter((id) => !actors.includes(id) && !state.charmed.includes(id));
        const count = Math.min(2, from.length);
        return { type: "players", from, min: count, max: count };
      },
      apply: (state, picked) => ({ ...state, charmed: [...state.charmed, ...picked] }),
    },
    {
      key: "charmes",
      order: 210,
      followUp: true,
      mode: (state) => (state.night.answers["joueur-flute"]?.length ? "act" : "skip"),
      actors: (state) => state.charmed,
      say: "Je touche l’épaule des joueurs charmés. Ils se réveillent et se reconnaissent.",
      sleep: "Les joueurs charmés se rendorment.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
