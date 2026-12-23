import type { RoleSheet } from "../types";

export const troisFreres: RoleSheet = {
  id: "trois-freres",
  name: "Trois Frères",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 14,
  copies: 3,
  power: "Vous êtes trois Frères. Vous vous connaissez et vous vous retrouvez la nuit.",
  when: "Une nuit sur deux",
  tip: "Tu as deux alliés sûrs : mettez-vous d’accord sur vos votes.",
  night: [
    {
      key: "trois-freres",
      order: 90,
      nights: (night) => night % 2 === 1,
      // Seul en vie, plus personne à retrouver.
      mode: (state, actors) => (actors.length > 1 ? "act" : state.options.revealRoles ? "skip" : "bluff"),
      say: "Les Trois Frères se réveillent et se concertent en silence.",
      sleep: "Les Trois Frères se rendorment.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
