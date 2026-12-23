import { isWolf, neighbours } from "../state";
import type { RoleSheet, State } from "../types";

function scent(state: State) {
  const target = state.night.answers.renard[0];
  const players = [target, ...neighbours(state, target)];
  return { players, wolf: players.some((id) => isWolf(state, id)) };
}

export const renard: RoleSheet = {
  id: "renard",
  name: "Renard",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 10,
  power: "Chaque nuit, tu flaires un joueur et ses deux voisins : y a-t-il un loup parmi eux ?",
  when: "Chaque nuit",
  tip: "S’il n’y a aucun loup, tu perds ton pouvoir, mais tu as trois innocents.",
  night: [
    {
      key: "renard",
      order: 120,
      say: "Le Renard se réveille et désigne un joueur à flairer.",
      borrowedSay: "Désigne un joueur à flairer, avec ses deux voisins.",
      sleep: (_, actors) => (actors.length ? undefined : "Le Renard se rendort."),
      choice: (state) => ({ type: "players", from: state.alive, min: 0, max: 1 }),
    },
    {
      key: "flair",
      order: 121,
      followUp: true,
      say: (state) => (state.night.answers.renard.length ? "Voici ce que tu sens." : "Tu ne flaires personne cette nuit."),
      notes: (state) => (!state.night.answers.renard.length ? [] : [scent(state).wolf ? "Lève le pouce : il y a au moins un loup." : "Baisse le pouce : aucun loup."]),
      sleep: "Le Renard se rendort.",
      mode: (state) => (state.night.answers.renard ? "act" : "skip"),
      choice: () => ({ type: "ack" }),
      flair: (state) => (state.night.answers.renard.length ? scent(state) : undefined),
      apply: (state, _, [id]) =>
        state.roles[id] === "renard" && state.night.answers.renard.length && !scent(state).wolf
          ? { ...state, powerless: [...state.powerless, id] }
          : state,
    },
  ],
};
