import { openQuestions } from "../spirits";
import { spend } from "../state";
import type { Question, RoleSheet } from "../types";

export const gitane: RoleSheet = {
  id: "gitane",
  name: "Gitane",
  camp: "village",
  category: "village",
  group: "ext4",
  minPlayers: 11,
  power: "Chaque nuit, tu poses une question aux esprits. Le village entend la réponse.",
  when: "Chaque nuit",
  tip: "Chaque question ne sert qu’une fois : garde les meilleures pour la fin.",
  night: [
    {
      key: "gitane",
      order: 190,
      mode: (state, [id]) => (openQuestions(state, id).length ? "act" : "bluff"),
      say: "La Gitane se réveille et choisit une question pour les esprits.",
      screenShown: true,
      notes: () => ["Montre-lui l’écran. Tout le village aura la réponse demain matin."],
      sleep: "La Gitane se rendort.",
      choice: (state, [id]) => ({ type: "options", from: openQuestions(state, id), min: 0, max: 1 }),
      apply: (state, picked, [id]) =>
        picked.length ? { ...spend(state, id, picked[0]), night: { ...state.night, question: picked[0] as Question } } : state,
    },
  ],
};
