import { hasUsed, spend } from "../state";
import type { RoleSheet } from "../types";

const LIFE = "potion-vie";
const DEATH = "potion-mort";
const SLEEP = "La Sorcière se rendort.";

export const sorciere: RoleSheet = {
  id: "sorciere",
  name: "Sorcière",
  camp: "village",
  category: "village",
  group: "base",
  minPlayers: 6,
  power: "Tu as une potion de vie et une potion de mort, à utiliser une fois chacune.",
  when: "Chaque nuit, après les loups",
  tip: "Tu peux te sauver, et utiliser tes deux potions la même nuit.",
  night: [
    {
      key: LIFE,
      order: 180,
      mode: (state, [id]) => (!hasUsed(state, id, LIFE) ? "act" : hasUsed(state, id, DEATH) ? "bluff" : "skip"),
      say: "La Sorcière se réveille. Voici la victime de cette nuit : veux-tu la sauver ?",
      notes: (state) =>
        state.night.attacks.length
          ? ["Montre la victime du doigt, sans dire son nom."]
          : ["Aucune victime cette nuit : fais non de la tête."],
      sleep: (state, [id]) => (!id || hasUsed(state, id, DEATH) ? SLEEP : undefined),
      choice: (state) => {
        const victims = [...new Set(state.night.attacks)];
        return { type: "players", from: victims, min: 0, max: Math.min(1, victims.length) };
      },
      apply: (state, picked, [id]) =>
        picked.length ? { ...spend(state, id, LIFE), night: { ...state.night, healed: picked } } : state,
    },
    {
      key: DEATH,
      order: 181,
      followUp: true,
      mode: (state, [id]) => (hasUsed(state, id, DEATH) ? "skip" : "act"),
      // Sans potion de vie, c'est cette étape qui la réveille.
      say: (state) =>
        LIFE in state.night.answers
          ? "Veux-tu utiliser ta potion de mort ?"
          : "La Sorcière se réveille. Veux-tu utiliser ta potion de mort ?",
      sleep: SLEEP,
      choice: (state, actors) => ({ type: "players", from: state.alive.filter((id) => !actors.includes(id)), min: 0, max: 1 }),
      apply: (state, picked, [id]) =>
        picked.length ? { ...spend(state, id, DEATH), night: { ...state.night, poisoned: picked } } : state,
    },
  ],
};
