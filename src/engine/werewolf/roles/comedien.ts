import { roleOf } from "./index";
import type { RoleId, RoleSheet } from "../types";

export const comedien: RoleSheet = {
  id: "comedien",
  name: "Comédien",
  camp: "village",
  category: "village",
  group: "ext4",
  minPlayers: 12,
  power: "Chaque nuit, tu peux jouer l’un de tes trois rôles empruntés, une fois chacun.",
  when: "Chaque nuit",
  tip: "Garde le Chasseur pour la nuit où tu te sens en danger.",
  night: [
    {
      key: "comedien",
      order: 100,
      mode: (state) => (state.troupe.length ? "act" : "bluff"),
      say: "Le Comédien se réveille. Quel rôle veux-tu jouer ?",
      screenShown: true,
      notes: () => ["Montre-lui l’écran : il désigne une carte, ou fait non de la tête."],
      sleep: (state, actors) => (actors.length ? undefined : "Le Comédien se rendort."),
      choice: (state) => ({ type: "roles", from: state.troupe, min: 0, max: 1 }),
      apply: (state, picked, [id]) => {
        const role = picked[0] as RoleId | undefined;
        return role ? { ...state, borrowed: { id, role }, troupe: state.troupe.filter((r) => r !== role) } : state;
      },
    },
    {
      // Seulement si le rôle choisi n'a rien à faire la nuit : sinon, c'est son étape qui le rendort.
      key: "comedien-fin",
      order: 101,
      followUp: true,
      mode: (state) => (state.night.answers.comedien && !(state.borrowed && roleOf(state.borrowed.role).night) ? "act" : "skip"),
      say: "Le Comédien se rendort.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
