import { eye, raised, type RoleDrawing } from "@/ui/art/paper";

/** Sur son plateau, la carte de l'éliminé, encore retournée. */
export const servante: RoleDrawing = { field: "corail", shapes: [
  ["encre", "M-4,122 L8,100 L32,90 L64,90 L82,98 L92,122Z"],
  ["blanc", "M20,122 L22,108 L18,97 L27,93 L32,106 L63,106 L68,92 L76,95 L73,108 L76,122Z"],
  ["encre", "M22,66 L20,40 L74,38 L75,64 L66,74 L30,76Z"],
  ["rose", "M39,78 L58,78 L59,92 L49,102 L37,92Z"],
  ["rose", "M28,42 L68,40 L68,72 L50,91 L30,74Z"],
  ["encre", "M24,58 L26,34 L70,32 L73,56 L62,42 L48,38 L34,44Z"],
  ["blanc", "M20,32 L17,18 L26,6 L42,-1 L58,0 L72,9 L78,22 L74,33 L48,27Z"],
  ["blanc", "M10,38 L15,28 L48,20 L80,26 L86,35 L80,42 L74,36 L67,41 L61,34 L54,38 L48,32 L41,38 L35,35 L29,42 L22,38 L16,44Z"],
  ["vermillon", "M17,29 L18,23 L48,14 L77,20 L79,27 L48,21Z"],
  eye(32, 53, 14, 8, 1),
  eye(53, 52, 14, 8, 1),
  ["pli", "M50,57 L55,69 L46,70Z"],
  ["vermillon", "M42,77 L61,74 L53,82Z"],
  { at: "translate(-1 -4) rotate(9 92 60)", of: [
    raised("blanc", "M77,34 L109,33 L110,84 L77,85Z", 4, 3),
    ["vermillon", "M81,38 L105,37 L106,81 L81,81Z"],
    ["paille", "M93,43 L102,59 L94,76 L84,60Z"],
    ["encre", "M93.5,52 L97.5,59.5 L94,67 L89,60Z"],
  ] },
  ["encre", "M80,122 L86,107 L108,105 L120,122Z"],
  ["rose", "M78,92 L110,88 L113,100 L106,110 L88,111Z"],
  ["paille", "M58,84 L123,77 L123,85 L112,91 L72,95Z"],
] };
