import type { RoleDrawing } from "@/ui/art/paper";

export const sorciere: RoleDrawing = { field: "prune", shapes: [
  ["vermillon", "M12,120 L24,54 L88,52 L104,120Z"],
  ["encre", "M18,120 L34,100 L80,100 L96,120Z"],
  ["paille", "M36,54 L78,52 L80,78 L92,88 L74,92 L60,108 L38,86Z"],
  ["pli", "M58,58 L70,82 L52,82Z"],
  ["encre", "M4,62 L28,44 L42,40 L50,14 L30,0 L70,2 L82,38 L98,42 L116,56 L86,60 L30,62Z"],
  ["rose", "M40,45 L43,36 L81,32 L83,41Z"],
  { at: "translate(38 66) rotate(0)", of: [
    ["blanc", "M0,1 L14,0 L13,8 L2,7Z"],
    ["encre", "M7.7,0 L14,-.3 L13.3,8.3 L7.7,8Z"],
  ] },
  { at: "translate(62 65) rotate(0)", of: [
    ["blanc", "M0,1 L14,0 L13,8 L2,7Z"],
    ["encre", "M7.7,0 L14,-.3 L13.3,8.3 L7.7,8Z"],
  ] },
  ["encre", "M48,92 L68,88 L60,97Z"],
  ["blanc", "M94,84 L104,84 L103,94 L114,110 L108,120 L90,120 L85,110 L95,94Z"],
  ["vermillon", "M89,106 L112,106 L113,110 L108,120 L90,120 L85,110Z"],
  ["encre", "M92,78 L106,78 L105,86 L93,86Z"],
] };
