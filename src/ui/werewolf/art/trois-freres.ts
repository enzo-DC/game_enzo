import { eye, group, type Group, type RoleDrawing } from "@/ui/art/paper";

/** Le nez et la moustache de la famille. */
const family = (x: number, y: number): Group => group(`translate(${x} ${y})`,
  ["encre", "M0,0 L10,4 L20,-2 L15,11 L0,8 L-15,11 L-20,-2 L-10,4Z"],
  ["vermillon", "M0,-18 L9,3 L-9,3Z"],
);

export const troisFreres: RoleDrawing = { field: "blanc", shapes: [
  ["prune", "M-4,120 L2,78 L52,76 L58,120Z"],
  ["corail", "M12,14 L44,12 L45,60 L29,78 L13,62Z"],
  ["encre", "M9,26 L10,2 L46,0 L47,24 L40,16 L16,18Z"],
  eye(14, 28, 12, 7, 1),
  eye(31, 27, 12, 7, 1),
  family(29, 50),
  ["vermillon", "M64,120 L70,90 L112,88 L124,120Z"],
  ["corail", "M74,38 L106,36 L107,74 L91,90 L75,76Z"],
  ["encre", "M71,50 L70,32 L84,22 L108,26 L111,48 L104,40 L82,36Z"],
  eye(76, 47, 12, 7, -1),
  eye(93, 46, 12, 7, -1),
  family(91, 68),
  ["paille", "M28,120 L38,108 L84,107 L94,120Z"],
  ["corail", "M42,78 L78,76 L80,100 L61,116 L42,102Z"],
  ["encre", "M39,86 L42,70 L56,68 L60,58 L64,68 L78,68 L82,84 L74,78 L46,80Z"],
  eye(45, 82, 12, 7, 1),
  eye(64, 81, 12, 7, 1),
  family(61, 103),
] };
