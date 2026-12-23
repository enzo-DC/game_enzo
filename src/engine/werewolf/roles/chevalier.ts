import { isWolf, living } from "../state";
import type { RoleSheet } from "../types";

export const chevalier: RoleSheet = {
  id: "chevalier",
  name: "Chevalier à l’épée rouillée",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 10,
  power: "Si les loups te dévorent, le premier loup à ta gauche meurt la nuit suivante.",
  when: "À ta mort",
  tip: "Laisse les loups croire que tu as un grand pouvoir.",
  onDeath: (state, id, cause) => {
    if (cause !== "loups") return state;
    const at = state.players.indexOf(id);
    const around = [...state.players.slice(at + 1), ...state.players.slice(0, at)];
    const victim = living(state, around).find((p) => isWolf(state, p));
    return victim ? { ...state, delayed: [...state.delayed, { id: victim, night: state.night.number + 1 }] } : state;
  },
};
