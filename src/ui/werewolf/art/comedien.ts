import { eye, raised, type RoleDrawing } from "@/ui/art/paper";

/** Entre deux rideaux : la moitié sérieuse du visage, et le masque qui rit. */
export const comedien: RoleDrawing = { field: "grenat", shapes: [
  ["vermillon", "M-2,-2 L26,-2 L20,30 L12,60 L8,122 L-2,122Z M94,-2 L122,-2 L122,122 L112,122 L108,60 L100,30Z"],
  ["pli", "M8,-2 L15,-2 L10,40 L2,90 L4,40Z M106,-2 L113,-2 L117,40 L118,90 L111,40Z"],
  ["encre", "M8,120 L22,100 L84,98 L104,120Z"],
  ["blanc", "M22,104 L34,90 L54,100 L74,88 L88,102 L72,116 L54,104 L38,118Z"],
  ["corail", "M44,78 L64,78 L66,94 L54,104 L42,94Z"],
  ["corail", "M32,42 L76,38 L78,72 L56,94 L34,76Z"],
  ["paille", "M24,62 L20,38 L30,14 L50,16 L66,4 L88,20 L90,42 L70,32 L60,42 L46,38 L36,46 L34,62Z"],
  ["encre", "M34,48 L52,51 L52,55 L34,53Z"],
  eye(36, 56, 15, 8, 1),
  ["encre", "M40,82 L54,78 L56,82 L43,85Z"],
  { at: "rotate(8 80 60)", of: [
    ["vermillon", "M76,84 L82,84 L83,122 L77,122Z"],
    raised("blanc", "M52,28 L78,22 L104,28 L106,58 L96,80 L79,92 L62,80 L52,58Z"),
    ["encre", "M58,46 L72,42 L75,52 L62,54Z M84,42 L99,46 L95,54 L82,52Z"],
    ["pli", "M79,50 L85,64 L74,64Z"],
    ["vermillon", "M60,64 L78,70 L97,64 L90,78 L79,84 L67,78Z"],
    ["encre", "M66,68 L78,72 L91,68 L86,75 L79,78 L71,75Z"],
  ] },
  ["corail", "M56,122 L58,106 L66,99 L82,101 L83,106 L73,107 L84,108 L84,113 L74,113 L83,115 L82,122Z"],
] };
