import type { RoleSheet } from "../types";

export const jugeBegue: RoleSheet = {
  id: "juge-begue",
  name: "Juge bègue",
  camp: "village",
  category: "village",
  group: "ext2",
  minPlayers: 9,
  power: "Une fois par partie, un signe secret au narrateur déclenche un second vote.",
  when: "La première nuit, puis au vote",
  tip: "Fais ton signe pendant le vote, sans te faire remarquer.",
  night: [
    {
      key: "juge-begue",
      order: 60,
      nights: (night) => night === 1,
      say: "Le Juge bègue se réveille et me montre son signe secret.",
      notes: () => ["Retiens le signe : s’il le fait pendant un vote, touche « Le Juge a fait son signe »."],
      sleep: "Le Juge bègue se rendort.",
      choice: () => ({ type: "ack" }),
    },
  ],
};
