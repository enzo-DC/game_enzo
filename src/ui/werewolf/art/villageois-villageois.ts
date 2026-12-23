import { eye, type Drawing, type RoleDrawing } from "@/ui/art/paper";

/** La tête imprimée sur la carte : la même en haut et en bas. */
const printed: Drawing = [
  ["vermillon", "M6,28.5 L7,11 L22,3 L37,10 L38,28.5Z"],
  ["rose", "M12,15 L22,11 L32,14 L32,28.5 L12,28.5Z"],
  ["encre", "M15,18 L20,18 L20,23 L15,23Z M24,18 L29,18 L29,23 L24,23Z"],
];

export const villageoisVillageois: RoleDrawing = { field: "prune", shapes: [
  ["encre", "M12,8 L16,7 L20,70 L15,70Z"],
  ["paille", "M10,11 L28,2 L64,0 L84,8 L68,18 L30,20Z M24,11 L33,15 L62,13.5 L70,8.5 L61,5 L33,6.5Z"],
  ["corail", "M-2,120 L10,98 L74,94 L92,120Z"],
  ["vermillon", "M36,96 L22,104 L24,116 L42,106 L52,120 L58,104Z"],
  ["vermillon", "M16,56 L22,36 L46,23 L72,33 L80,58 L70,84 L48,102 L26,86Z"],
  ["rose", "M25,50 L48,38 L70,48 L70,70 L49,92 L28,72Z"],
  ["encre", "M25,50 L48,38 L48,45 L26,60Z M70,48 L48,38 L48,45 L70,58Z"],
  ["blanc", "M32,30 L37,28 L36,34 L31,35Z M52,28 L57,30 L55,35 L50,33Z M20,52 L24,52 L23,58 L19,58Z M19,70 L24,69 L25,75 L21,76Z M66,36 L70,39 L68,43 L64,41Z"],
  eye(30, 57, 14, 9, 1),
  eye(52, 56, 14, 9, 1),
  ["pli", "M48,60 L54,72 L43,73Z"],
  ["encre", "M39,79 L61,76 L52,84Z"],
  { at: "translate(72 52) rotate(7)", of: [
    { at: "translate(-4 4)", of: [["ombre", "M0,0 L44,0 L44,60 L0,60Z"]] },
    ["blanc", "M0,0 L44,0 L44,60 L0,60Z"],
    ...printed,
    { at: "translate(44 60) rotate(180)", of: printed },
    ["encre", "M0,28.5 L44,28.5 L44,31.5 L0,31.5Z"],
  ] },
  ["rose", "M44,122 L52,102 L62,94 L78,90 L79,96 L69,100 L82,99 L82,105 L70,107 L80,107 L79,113 L69,114 L64,122Z"],
] };
