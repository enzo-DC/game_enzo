import type { RoleSheet } from "../types";

export const boucEmissaire: RoleSheet = {
  id: "bouc-emissaire",
  name: "Bouc émissaire",
  camp: "village",
  category: "village",
  group: "ext1",
  minPlayers: 9,
  power: "Si le vote finit à égalité, tu meurs à la place des autres.",
  when: "À une égalité",
  tip: "En mourant ainsi, tu choisis qui pourra voter le lendemain.",
  lastWords: {
    say: "Le Bouc émissaire choisit qui aura le droit de voter demain.",
    when: (cause) => cause === "egalite",
    choice: (state) => ({ type: "players", from: state.alive, min: 1, max: state.alive.length }),
    apply: (state, ids) => ({ ...state, voters: { day: state.night.number + 1, ids } }),
  },
};
