import type { RoleSheet } from "../types";

export const deuxSoeurs: RoleSheet = {
  id: "deux-soeurs",
  name: "Deux Sœurs",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 10,
  copies: 2,
  power: "Vous êtes deux Sœurs. Vous vous connaissez et vous vous retrouvez la nuit.",
  when: "Une nuit sur deux",
  tip: "Tu as une alliée sûre : mettez-vous d’accord sur vos votes.",
  night: [
    {
      key: "deux-soeurs",
      order: 80,
      nights: (night) => night % 2 === 1,
      // Seul en vie, plus personne à retrouver.
      mode: (state, actors) => (actors.length > 1 ? "act" : state.options.revealRoles ? "skip" : "bluff"),
      say: "Les Deux Sœurs se réveillent et se concertent en silence.",
      sleep: "Les Deux Sœurs se rendorment.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
