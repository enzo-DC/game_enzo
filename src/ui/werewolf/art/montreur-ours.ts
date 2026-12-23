import { disc, eye, type RoleDrawing } from "@/ui/art/paper";

export const montreurOurs: RoleDrawing = { field: "corail", shapes: [
  ["prune", disc(20, 32, 15, 12)],
  ["prune", disc(94, 28, 15, 12)],
  ["rose", disc(20, 32, 7.5, 9)],
  ["rose", disc(94, 28, 7.5, 9)],
  ["prune", "M-4,120 L0,84 L14,66 L16,36 L36,22 L78,19 L98,34 L104,64 L118,82 L124,120Z"],
  ["encre", "M34,24 L40,20 L38,0 L68,-4 L74,17 L82,18 L83,24 L35,29Z"],
  ["paille", "M39,12 L72.5,8 L74,17 L40,21Z"],
  eye(30, 46, 16, 10, 1),
  eye(68, 44, 16, 10, 1),
  ["encre", "M24,40 L50,48 L49,54 L25,48Z M90,37 L64,46 L65,52 L90,45Z"],
  ["paille", "M42,58 L74,57 L84,78 L74,96 L44,97 L32,80Z"],
  ["encre", "M46,58 L71,57 L67,69 L59,73 L51,70Z M42,92 L58,83 L75,91 L58,88Z"],
  ["vermillon", "M12,70 L37,74 L79,72 L105,66 L106,73 L80,79 L36,81 L12,77Z"],
  ["encre", "M50,73 L66,72.5 L59,76Z"],
  ["blanc", "M17,74 L22,74 L40,104 L66,111 L65,116 L37,108Z"],
  { at: "translate(78 74)", of: [
    ["encre", "M-12,48 L0,33 L32,31 L46,48Z"],
    ["rose", "M3,8 L30,6 L31,28 L18,40 L5,30Z"],
    ["blanc", "M-4,10 L5,6 L7,-8 L27,-10 L31,4 L40,6 L40,11Z"],
    ["vermillon", "M5,6 L6,0 L29,-3 L31,4Z"],
    ["encre", "M7,14 L13,13.5 L13,18 L7,18.5Z M20,13 L26,12.5 L26,17 L20,17.5Z M17,26 L25,24 L31,20 L28,29 L17,29 L7,31 L3,23 L9,26Z"],
    ["corail", "M16,15 L21,25 L12,25.5Z"],
  ] },
  ["rose", "M58,108 L72,106 L78,113 L76,122 L58,122Z"],
] };
