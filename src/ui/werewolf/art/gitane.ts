import { disc, eye, raised, type RoleDrawing } from "@/ui/art/paper";

/** Une question à la table, un esprit qui passe. */
export const gitane: RoleDrawing = { field: "aubergine", shapes: [
  ["blanc", "M96,6 L106,1 L116,5 L120,18 L118,30 L124,34 L122,42 L114,42 L108,52 L98,58 L82,60 L94,48 L94,40 L84,42 L80,34 L92,30 L91,16Z"],
  ["encre", "M96,16 L101,14 L103,20 L98,23Z M108,14 L113,15 L113,21 L108,21Z M103,28 L108,28 L107,34 L103,33.5Z"],
  ["vermillon", "M22,38 L4,34 L-2,48 L10,46 L2,62 L16,58 L24,48Z"],
  ["prune", "M18,46 L74,42 L82,96 L62,90 L32,90 L10,98Z"],
  ["rose", "M-2,120 L8,98 L32,88 L62,88 L84,98 L94,120Z"],
  ["corail", "M36,76 L58,76 L58,92 L48,102 L36,92Z"],
  ["corail", "M26,42 L68,40 L68,70 L50,88 L28,72Z"],
  ["vermillon", "M16,52 L18,28 L32,10 L56,8 L72,22 L76,46 L48,33Z"],
  ["paille", "M29,22 L33,18 L36,23 L32,27Z M46,17 L50,13 L54,18 L49,22Z M61,26 L65,23 L68,28 L63,31Z M21,38 L25,35 L27,40 L23,43Z"],
  eye(32, 52, 14, 8, 1),
  eye(53, 51, 14, 8, 1),
  ["pli", "M50,56 L55,67 L46,68Z"],
  ["vermillon", "M42,75 L58,73 L51,80Z"],
  ["paille", disc(22, 76, 6, 9, 3)],
  ["paille", disc(74, 73, 6, 9, 5)],
  ["paille", "M-2,104 L122,98 L122,122 L-2,122Z"],
  raised("blanc", "M34,100 L58,98 L62,116 L36,118Z", 2, 2),
  ["vermillon", "M47,102 L54,108 L49,114 L42,109Z"],
  ["corail", "M84,120 L82,108 L66,102 L68,98 L80,100 L70,94 L73,91 L88,97 L100,108 L102,120Z"],
  ["blanc", "M100,88 L113,87 L114,110 L101,111Z"],
  ["vermillon", "M107,62 L115,75 L112,86 L103,86 L100,77Z"],
  ["paille", "M107,73 L110.5,80 L109,86 L105,86 L104,80Z"],
] };
