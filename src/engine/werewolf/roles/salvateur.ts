import type { RoleSheet } from "../types";

export const salvateur: RoleSheet = {
  id: "salvateur",
  name: "Salvateur",
  camp: "village",
  category: "village",
  group: "ext1",
  minPlayers: 8,
  power: "Chaque nuit, tu protèges un joueur des loups. Jamais le même deux fois de suite.",
  when: "Chaque nuit, avant les loups",
  tip: "Tu peux te protéger toi-même.",
  night: [
    {
      key: "salvateur",
      order: 130,
      borrowedSay: "Désigne un joueur à protéger.",
      say: "Le Salvateur se réveille et désigne un joueur à protéger.",
      sleep: "Le Salvateur se rendort.",
      choice: (state, [id]) => ({ type: "players", from: state.alive.filter((p) => p !== state.lastProtected[id]), min: 0, max: 1 }),
      apply: (state, picked, [id]) => {
        const lastProtected = { ...state.lastProtected };
        delete lastProtected[id];
        if (picked.length) lastProtected[id] = picked[0];
        return { ...state, lastProtected, night: { ...state.night, shields: [...state.night.shields, ...picked] } };
      },
    },
  ],
};
