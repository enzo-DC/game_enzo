import type { RoleDrawing } from "@/ui/art/paper";

export const corbeau: RoleDrawing = { field: "rose", shapes: [
  ["encre", "M22,120 L38,88 L34,80 L46,70 L44,50 L46,26 L62,10 L82,4 L80,12 L100,14 L95,22 L112,32 L106,40 L120,58 L120,120Z"],
  ["prune", "M124,62 L88,74 L98,80 L78,90 L90,96 L70,106 L84,110 L68,122 L124,122Z"],
  ["encre", "M124,82 L100,92 L108,97 L92,106 L102,110 L90,122 L124,122Z"],
  ["prune", "M50,48 L12,56 L18,62 L48,62Z"],
  { at: "translate(8 50) rotate(12)", of: [
    { at: "translate(3 4)", of: [["ombre", "M0,0 L44,0 L44,32 L0,32Z"]] },
    ["blanc", "M0,0 L44,0 L44,32 L0,32Z"],
    ["pli", "M0,0 L44,0 L22,19Z"],
    ["vermillon", "M17,13 L25,10 L30,17 L25,25 L17,23Z"],
  ] },
  ["prune", "M50,24 L30,30 L2,50 L6,56 L28,50 L50,49Z"],
  ["paille", "M59,30 L78,26 L76,38 L63,40Z"],
  ["encre", "M61,30 L69,28 L69,39 L63,40Z"],
  ["encre", "M54,28 L80,20 L82,29 L56,34Z"],
] };
