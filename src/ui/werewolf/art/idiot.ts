import { disc, eye, type RoleDrawing } from "@/ui/art/paper";

export const idiot: RoleDrawing = { field: "grenat", shapes: [
  ["paille", "M6,120 L20,98 L34,108 L46,94 L60,108 L74,94 L88,107 L100,97 L114,120Z"],
  ["rose", "M34,50 L86,48 L88,80 L62,106 L36,82Z"],
  ["paille", "M60,26 L38,18 L16,28 L6,58 L22,46 L31,48 L32,60 L60,50Z"],
  ["corail", "M60,26 L84,16 L106,25 L115,54 L99,44 L90,45 L88,58 L60,50Z"],
  ["vermillon", "M42,20 L56,12 L62,2 L74,10 L79,18 L60,50Z"],
  ["blanc", disc(8, 60, 7, 9)],
  ["blanc", disc(113, 57, 7, 9)],
  ["blanc", disc(64, 6, 7, 9)],
  ["encre", "M3,61 L13,60 L13,62.5 L3,63.5Z M108,58 L118,57 L118,59.5 L108,60.5Z M59,7 L69,6 L69,8.5 L59,9.5Z"],
  eye(39, 58, 18, 12, -1),
  eye(65, 57, 18, 12, 1),
  ["vermillon", "M61,62 L70,78 L53,79Z"],
  ["encre", "M38,80 L86,77 L80,92 L62,102 L46,94Z"],
  ["blanc", "M44,80 L53,79.4 L52,87 L45,87Z M59,79 L68,78.5 L67,88 L60,88Z M75,78 L82,77.5 L79,85 L75,85Z M57,99.4 L58,92 L65,91.5 L65,100Z"],
] };
