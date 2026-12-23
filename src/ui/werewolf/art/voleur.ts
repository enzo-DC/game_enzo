import type { RoleDrawing } from "@/ui/art/paper";

export const voleur: RoleDrawing = { field: "corail", shapes: [
  ["encre", "M4,120 L16,94 L78,92 L94,120Z"],
  ["blanc", "M12,106 L84,102 L86,108 L10,112Z"],
  ["blanc", "M24,42 L70,40 L70,76 L50,98 L26,78Z"],
  ["encre", "M12,46 L8,28 L32,10 L68,14 L82,34 L76,44Z"],
  ["encre", "M14,52 L74,48 L78,56 L70,68 L52,64 L44,65 L26,70Z"],
  { at: "translate(28 55) rotate(0)", of: [
    ["blanc", "M0,1 L15,0 L14,8 L2,7Z"],
    ["encre", "M8.3,0 L15,-.3 L14.3,8.3 L8.3,8Z"],
  ] },
  { at: "translate(53 53) rotate(0)", of: [
    ["blanc", "M0,1 L15,0 L14,8 L2,7Z"],
    ["encre", "M8.3,0 L15,-.3 L14.3,8.3 L8.3,8Z"],
  ] },
  ["pli", "M48,66 L56,78 L42,79Z"],
  ["vermillon", "M38,87 L62,83 L56,91Z"],
  { at: "translate(3 4)", of: [
    ["ombre", "M70,58 L94,50 L108,94 L84,102Z"],
  ] },
  ["paille", "M70,58 L94,50 L108,94 L84,102Z"],
  { at: "translate(3 4)", of: [
    ["ombre", "M92,56 L116,62 L106,106 L82,100Z"],
  ] },
  ["blanc", "M92,56 L116,62 L106,106 L82,100Z"],
  ["vermillon", "M96,72 L108,75 L98,92 L90,88Z"],
  ["rose", "M72,96 L84,88 L88,94 L100,92 L102,98 L114,100 L112,120 L80,120Z"],
] };
