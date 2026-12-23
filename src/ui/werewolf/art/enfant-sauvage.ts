import { eye, group, spikes, type RoleDrawing } from "@/ui/art/paper";

/** Derrière l'enfant, l'ombre du loup qu'il deviendra. */
export const enfantSauvage: RoleDrawing = { field: "paille", shapes: [
  ["prune", "M-4,120 L8,98 L-2,84 L10,72 L0,56 L13,44 L8,-3 L40,22 L80,21 L111,-5 L107,44 L120,56 L110,72 L122,84 L112,98 L124,120Z"],
  ["corail", "M16,14 L34,26 L22,40Z M104,12 L86,25 L99,39Z"],
  ["blanc", "M10,120 L20,106 L28,111 L36,99 L86,98 L93,110 L101,104 L112,120Z"],
  group("translate(-9 -10) scale(1.15)",
    ["vermillon", spikes(61, 69, 33, 24, 13, 9)],
    ["rose", "M39,66 L82,64 L81,92 L62,110 L41,94Z"],
    ["vermillon", "M33,78 L36,52 L60,44 L84,50 L89,76 L81,66 L74,75 L66,64 L58,75 L50,65 L42,78Z"],
    eye(43, 77, 15, 9, -1),
    eye(65, 76, 15, 9, -1),
    ["pli", "M61,82 L66,92 L57,93Z"],
    ["encre", "M50,96 L74,94 L63,104Z"],
    ["blanc", "M54,95.7 L59,95.3 L57,100.5Z M66,94.7 L71,94.2 L68,99.5Z"],
    ["grenat", "M40,88 L50,90 L50,92 L40.5,90.5Z M41,92.5 L49,94 L49,96 L42,95Z M81.5,87 L73,89 L73,91 L81.3,89.5Z M81,91.5 L74,93 L74,95 L79,94Z"],
    ["encre", "M76,58 L95,38 L98,40 L90,48 L102,46 L102,49 L87,52 L79,61Z"],
    ["paille", "M42,62 L29,62 L22,53 L36,49Z M64,54 L58,45 L64,35 L72,44Z"],
    ["blanc", "M50,53 L39,47 L40,36 L52,42Z"],
  ),
] };
