import type { RoleSheet } from "../types";

export const villageoisVillageois: RoleSheet = {
  id: "villageois-villageois",
  name: "Villageois-Villageois",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 8,
  power: "Tout le monde sait dès le début que tu es innocent.",
  when: "Au début de la partie",
  tip: "Le village te fera confiance : mène les débats.",
  night: [
    {
      key: "villageois-villageois",
      order: 5,
      nights: (night) => night === 1,
      say: "Un joueur est innocent, c’est certain : le Villageois-Villageois.",
      notes: () => ["Dis son nom à tout le monde."],
      choice: () => ({ type: "ack" }),
    },
  ],
};
