import type { RoleDrawing } from "@/ui/art/paper";

export const petiteFille: RoleDrawing = { field: "paille", shapes: [
  ["vermillon", "M20,120 L34,98 L86,98 L98,120Z"],
  ["encre", "M8,54 L26,48 L32,62 L20,74 L30,86 L16,104 L6,92 L14,78 L2,68Z M112,52 L94,48 L90,62 L100,74 L92,86 L104,104 L114,92 L106,78 L118,66Z"],
  ["vermillon", "M6,98 L22,92 L20,114 L2,112Z M98,92 L114,98 L118,112 L100,114Z"],
  ["rose", "M34,38 L86,36 L86,76 L60,98 L36,78Z"],
  ["encre", "M26,54 L32,18 L60,8 L90,18 L96,52 L62,30Z"],
  { at: "translate(64 50) rotate(0)", of: [
    ["blanc", "M0,1 L19,0 L18,13 L2,12Z"],
    ["encre", "M-.3,.7 L8.6,0 L8.6,13 L1.7,12.3Z"],
  ] },
  ["blanc", "M38,52 L58,50 L58,64 L39,65Z"],
  ["encre", "M44,51 L54,50 L54,64.5 L44,65Z"],
  ["encre", "M66,80 L78,78 L72,86Z"],
  { at: "translate(2 3)", of: [
    ["ombre", "M32,100 L27,66 L33,63 L39,78 L38,47 L44,46 L48,72 L51,44 L57,45 L57,74 L63,58 L69,61 L65,94 L54,108Z"],
  ] },
  ["blanc", "M32,100 L27,66 L33,63 L39,78 L38,47 L44,46 L48,72 L51,44 L57,45 L57,74 L63,58 L69,61 L65,94 L54,108Z"],
] };
