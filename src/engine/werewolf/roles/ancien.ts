import { roleOf } from "./index";
import type { RoleSheet } from "../types";

export const ancien: RoleSheet = {
  id: "ancien",
  name: "Ancien",
  camp: "village",
  category: "village",
  group: "ext1",
  minPlayers: 8,
  power: "Tu survis à la première attaque des loups.",
  when: "Jamais la nuit",
  tip: "Si le village t’élimine, tous les villageois perdent leurs pouvoirs : préviens-les.",
  onDeath: (state, _id, cause) =>
    ["vote", "potion", "chasseur"].includes(cause)
      ? {
          ...state,
          elderFell: true,
          powerless: state.players.filter((p) => state.powerless.includes(p) || roleOf(state.roles[p]).category === "village"),
        }
      : state,
};
