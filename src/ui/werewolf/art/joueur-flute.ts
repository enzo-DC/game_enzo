import type { RoleDrawing, Shape } from "@/ui/art/paper";

const note = (at: string, ink: "encre" | "vermillon"): Shape =>
  ({ at, of: [[ink, "M8,0 L12,0 L20,8 L18,14 L12,9 L12,24 L8,30 L0,29 L-1,23 L4,19 L8,20Z"]] });

/** Les yeux mi-clos, il laisse filer trois notes. */
export const joueurFlute: RoleDrawing = { field: "paille", shapes: [
  ["prune", "M0,120 L14,98 L74,96 L92,120Z"],
  ["blanc", "M24,98 L44,92 L64,97 L58,108 L45,101 L32,110Z"],
  ["encre", "M14,82 L18,38 L68,36 L72,62 L64,60 L60,86 L30,90Z"],
  ["rose", "M28,46 L68,44 L69,74 L52,96 L30,78Z"],
  ["encre", "M24,62 L24,40 L72,38 L73,58 L66,49 L36,51Z"],
  ["vermillon", "M4,48 L15,34 L20,12 L44,2 L64,10 L74,29 L106,40 L78,48 L40,45Z"],
  ["prune", "M15.5,31 L18,23 L68,20 L74,29Z"],
  ["blanc", "M16,40 L4,24 L0,4 L10,-4 L12,6 L18,0 L20,12 L25,10 L25,24 L22,38Z"],
  ["pli", "M8,4 L10,4 L20,38 L17,39Z"],
  ["blanc", "M32,56 L46,55 L44,63 L34,63Z M53,54 L67,53 L65,61 L55,62Z"],
  ["encre", "M39,56 L45.5,56 L44,63 L39,63Z M60,54 L66.5,54 L65,61 L60,61.5Z"],
  ["corail", "M31,54 L47,53 L47,59 L32,60Z M52,52 L68,51 L68,57 L53,58Z"],
  ["pli", "M50,60 L56,73 L45,74Z"],
  ["vermillon", "M46,77 L56,76 L55,82 L48,83Z"],
  ["encre", "M36,81 L122,74 L122,84 L37,90Z"],
  ["paille", "M66,81 L70,80.7 L70,84.7 L66,85Z M107,78 L111,77.7 L111,81.7 L107,82Z M114,77.3 L118,77 L118,81 L114,81.3Z"],
  ["rose", "M72,120 L74,98 L74,82 L73,75 L78,74 L80,81 L81,74 L86,73.5 L87,80 L89,73 L94,73 L94,80 L97,74 L102,75 L101,92 L95,102 L98,120Z"],
  note("translate(84 6) rotate(8)", "encre"),
  note("translate(102 40) rotate(-10) scale(.85)", "vermillon"),
] };
