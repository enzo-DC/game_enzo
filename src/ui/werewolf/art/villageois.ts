import type { RoleDrawing } from "@/ui/art/paper";

export const villageois: RoleDrawing = { field: "corail", shapes: [
  ["encre", "M96,6 L102,6 L108,120 L101,120Z M84,4 L89,3 L92,30 L108,29 L107,1 L112,1 L114,36 L87,38Z"],
  ["blanc", "M10,120 L22,98 L82,96 L96,120Z"],
  ["vermillon", "M36,98 L52,112 L68,97Z"],
  ["rose", "M32,46 L74,43 L74,80 L54,102 L34,82Z"],
  ["paille", "M27,44 L34,16 L58,10 L76,20 L82,42Z"],
  ["paille", "M2,50 L24,38 L86,32 L104,44 L82,51 L28,55Z"],
  ["vermillon", "M29,41 L31,34 L79,29 L81,35Z"],
  { at: "translate(36 58) rotate(0)", of: [
    ["blanc", "M0,1 L14,0 L13,8 L2,7Z"],
    ["encre", "M7.7,0 L14,-.3 L13.3,8.3 L7.7,8Z"],
  ] },
  { at: "translate(58 57) rotate(0)", of: [
    ["blanc", "M0,1 L14,0 L13,8 L2,7Z"],
    ["encre", "M7.7,0 L14,-.3 L13.3,8.3 L7.7,8Z"],
  ] },
  ["corail", "M54,62 L62,78 L48,78Z"],
  ["encre", "M44,88 L64,86 L54,92Z"],
] };
