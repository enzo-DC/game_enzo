import type { RoleSheet } from "../types";

export const servante: RoleSheet = {
  id: "servante",
  name: "Servante dévouée",
  camp: "village",
  category: "village",
  group: "ext4",
  minPlayers: 10,
  power: "Après un vote, tu peux prendre le rôle du joueur éliminé, avant sa révélation.",
  when: "À chaque vote",
  tip: "Attends un rôle utile : tu ne peux le faire qu’une fois.",
};
