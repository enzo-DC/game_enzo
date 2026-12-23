import type { RoleSheet } from "../types";

export const voyante: RoleSheet = {
  id: "voyante",
  name: "Voyante",
  camp: "village",
  category: "village",
  group: "base",
  minPlayers: 6,
  power: "Chaque nuit, tu découvres le rôle d’un joueur.",
  when: "Chaque nuit",
  tip: "Guide le village sans te dévoiler trop tôt : les loups te cherchent.",
  night: [
    {
      key: "voyante",
      order: 110,
      say: "La Voyante se réveille et désigne un joueur dont elle veut voir la carte.",
      borrowedSay: "Désigne un joueur dont tu veux voir la carte.",
      choice: (state, actors) => ({ type: "players", from: state.alive.filter((id) => !actors.includes(id)), min: 1, max: 1 }),
      sleep: (_, actors) => (actors.length ? undefined : "La Voyante se rendort."),
    },
    {
      key: "vision",
      order: 111,
      followUp: true,
      mode: (state) => (state.night.answers.voyante?.length ? "act" : "skip"),
      say: "Montre l’écran à la Voyante, sans parler.",
      borrowedSay: "Montre l’écran au Comédien, sans parler.",
      sleep: "La Voyante se rendort.",
      choice: () => ({ type: "ack" }),
      show: (state) => {
        const player = state.night.answers.voyante[0];
        return { player, role: state.roles[player] };
      },
    },
  ],
};
