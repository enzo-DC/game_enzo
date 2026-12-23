import { eye, type RoleDrawing } from "@/ui/art/paper";

export const renard: RoleDrawing = { field: "paille", shapes: [
  ["corail", "M64,122 L88,108 L94,90 L106,74 L124,70 L124,122Z"],
  ["blanc", "M94,90 L104,72 L119,52 L124,60 L124,86 L116,82 L111,94 L104,86 L99,98Z"],
  ["corail", "M66,40 L56,4 L40,34Z"],
  ["vermillon", "M106,24 L70,38 L56,32 L36,38 L26,54 L18,78 L2,122 L78,122 L76,80 L84,64 L106,42Z"],
  ["vermillon", "M54,34 L16,2 L24,60Z"],
  ["encre", "M46,34 L22,12 L28,50Z M16,2 L26,10.5 L18.5,20Z"],
  ["blanc", "M106,36 L78,50 L58,54 L42,76 L56,74 L48,92 L62,88 L54,108 L64,104 L62,122 L82,122 L78,84 L86,64 L107,44Z"],
  eye(60, 41, 17, 10, 1, -16),
  ["encre", "M55,40 L78,31 L79,35 L57,45Z"],
  ["encre", "M98,24 L111,18 L114,31 L106,38Z M103,43 L80,60 L85,50Z"],
  ["prune", "M84,20 L76,13 L84,4 L88,7 L82,13 L88,17Z M97,15 L89,8 L97,-1 L101,2 L95,8 L101,12Z M111,12 L103,5 L111,-4 L115,-1 L109,5 L115,9Z"],
] };
