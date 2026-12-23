import { disc, type RoleDrawing } from "@/ui/art/paper";

/** Une seule tête, deux papiers : le chien à gauche, le loup à droite. */
export const chienLoup: RoleDrawing = { field: "rose", shapes: [
  ["vermillon", "M60,-2 L122,-2 L122,122 L60,122Z"],
  ["paille", "M60,122 L2,122 L10,108 L24,100 L28,80 L60,80Z"],
  ["vermillon", "M22,99 L40,106 L60,109 L60,118 L38,115 L18,108Z"],
  ["paille", "M60,20 L40,22 L27,36 L26,64 L32,86 L44,102 L60,106Z"],
  ["blanc", "M60,20 L54,22 L52,58 L42,70 L33,82 L42,100 L60,106Z"],
  ["encre", disc(41, 52, 6.5, 10, 3)],
  ["blanc", "M41,48 L45,48 L45,52 L41,52Z"],
  ["corail", "M42,18 L22,24 L6,46 L2,78 L14,92 L26,78 L32,46Z"],
  ["encre", "M60,70 L46,72 L49,82 L60,88Z M60,86 L58,86 L57,93 L44,90 L46,95 L60,98Z"],
  ["corail", "M50,95.5 L60,97 L60,112 L54,112 L50,106Z"],
  ["encre", "M60,20 L72,21 L106,-6 L101,46 L114,58 L104,65 L118,84 L105,88 L116,122 L60,122Z"],
  ["prune", "M98,9 L80,27 L93,41Z"],
  ["prune", "M60,32 L66,32 L71,70 L90,86 L80,100 L60,107Z"],
  ["paille", "M96,46 L70,58 L73,70 L88,66Z"],
  ["encre", "M81,53 L75,55.7 L77,69 L83,67.4Z"],
  ["encre", "M60,70 L78,73 L73,84 L60,90Z M60,89 L62,89 L63,95 L84,91 L80,97 L60,100Z"],
  ["blanc", "M66,97 L78,94 L71,112Z"],
] };
