import type { RoleDrawing, Shape } from "@/ui/art/paper";

const half: readonly Shape[] = [
  ["blanc", "M4,20 L30,20 L26,30 L31,38 L27,46 L4,46Z"],
  ["encre", "M19,46 L19,31 L26.5,29.5 L31,38 L27,46Z"],
  ["vermillon", "M8,27 L15,27 L15,36 L8,36Z"],
  ["paille", "M-2,22 L28,-2 L32,6 L27,13 L30,22Z"],
];

/** Sous la capuche, deux yeux ; dans ses mains, le village déchiré. */
export const sectaire: RoleDrawing = { field: "prune", shapes: [
  ["vermillon", "M2,120 L10,86 L22,66 L28,28 L62,-4 L92,28 L98,66 L110,86 L118,120Z"],
  ["corail", "M62,-4 L92,28 L98,66 L110,86 L118,120 L96,120 L90,72 L82,34Z"],
  ["encre", "M60,12 L80,34 L85,62 L60,84 L35,62 L40,34Z"],
  ["blanc", "M41,42 L57,49 L54,57 L43,54Z M79,42 L63,49 L66,57 L77,54Z"],
  ["encre", "M49,45.5 L55,48.2 L53,56.7 L48,55.4Z M71,45.5 L77,42.9 L75.5,54.4 L70,55.9Z"],
  { at: "translate(15 72) scale(1.08) rotate(-9)", of: half },
  { at: "translate(106 67) rotate(9) scale(-1.08 1.08)", of: half },
  ["rose", "M8,120 L10,102 L18,94 L24,96 L22,102 L32,101 L33,106 L25,109 L33,110 L32,116 L24,120Z"],
  ["rose", "M112,120 L110,102 L102,94 L96,96 L98,102 L88,101 L87,106 L95,109 L87,110 L88,116 L96,120Z"],
] };
