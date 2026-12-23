import { disc, group, spikes, type RoleDrawing } from "@/ui/art/paper";

/** Vieux loup à collerette ; de sa griffe tombe la goutte qui transforme. */
export const infectPere: RoleDrawing = { field: "rose", shapes: [
  ["encre", "M-4,120 L4,104 L80,102 L92,120Z"],
  group("translate(0 0) scale(1 .62)", ["ombre", spikes(46, 170, 50, 42, 20, 3)], ["vermillon", spikes(44, 164, 50, 42, 20, 3)], ["grenat", spikes(44, 160, 38, 26, 20, 5)]),
  group("translate(-9 3) rotate(-7 50 60)",
    ["prune", "M26,76 L14,72 L22,62 L12,54 L22,46 L10,4 L38,24 L62,24 L72,14 L77,21 L84,8 L88,18 L93,12 L83,46 L89,54 L81,62 L85,71 L77,76 L68,96 L36,96Z"],
    ["corail", "M17,14 L34,28 L25,40Z M82,20 L70,28 L79,40Z"],
    ["blanc", "M46,46 L58,46 L63,66 L80,76 L72,90 L64,92 L60,102 L52,114 L45,102 L41,92 L32,90 L24,76 L41,66Z"],
    ["encre", "M43,64 L62,64 L58,72 L52,76 L46,72Z"],
    ["encre", "M32,79 L52,83 L72,79 L64,90 L52,93 L40,90Z"],
    ["blanc", "M37,80 L43,81.3 L41,88Z M61,81.3 L67,80 L63,88Z"],
    ["paille", disc(34, 52, 11, 11, 2)],
    ["paille", disc(69, 52, 7, 9, 6)],
    ["encre", disc(38, 54, 3.2, 7, 2)],
    ["encre", disc(67, 50, 2.6, 7, 2)],
    ["blanc", "M14,30 L30,34 L46,44 L38,43 L30,41 L18,41 L23,36Z M89,30 L74,33 L58,42 L68,42 L83,41 L79,37Z"],
  ),
  ["encre", "M106,122 L107,72 L124,70 L124,122Z"],
  ["blanc", "M103,64 L124,61 L124,72 L104,75Z"],
  ["prune", "M107,66 L107,52 L99,48 L88,44 L85,34 L92,22 L106,14 L124,16 L124,64Z"],
  ["pli", "M96,24 L100,25 L99,45 L95,44Z M107,22 L111,22 L110,48 L106,47Z"],
  ["encre", "M85,35 L94,43 L89,60Z M96,43 L105,47 L100,64Z M107,47 L117,46 L112,62Z"],
  ["vermillon", "M89,63 L97,77 L94,86 L85,86 L81,77Z"],
] };
