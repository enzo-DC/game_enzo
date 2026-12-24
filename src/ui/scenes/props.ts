import { disc, group, raised, spikes, type Drawing } from "@/ui/art/paper";

/** Accessoires des éliminations, centrés sur 0,0. */
export const bottle: Drawing = [
  raised("blanc", "M-26,0 L-31,68 L-24,76 L25,77 L31,69 L26,0 L11,-12 L12,-42 L-12,-43 L-11,-12Z"),
  ["corail", "M-27,24 L-30,66 L-23,73 L24,74 L30,67 L27,21 L8,28 L-8,20Z"],
  ["encre", "M-14,38 L-9,33 L0,42 L9,32 L14,37 L5,47 L14,57 L9,62 L0,52 L-9,62 L-14,57 L-5,47Z"],
  ["prune", "M-15,-43 L15,-42 L14,-52 L-14,-53Z"],
];
export const drop: Drawing = [["corail", "M0,-14 L9,4 L6,13 L-5,14 L-9,5Z"]];
export const bubbles: Drawing = [
  ["rose", disc(12, 6, 9, 10, 3)], ["corail", disc(30, -8, 6, 9, 5)], ["blanc", disc(78, -2, 8, 10, 7)], ["corail", disc(94, 14, 6, 9, 9)], ["rose", disc(60, -14, 5, 8, 11)],
];

export const targetRings: Drawing = [["vermillon", disc(0, 0, 178, 30, 3)], ["blanc", disc(0, 0, 140, 28, 5)], ["vermillon", disc(0, 0, 102, 24, 7)]];
export const crosshair: Drawing = [["blanc", "M-4,-190 L4,-190 L3,-46 L-3,-46Z M-4,190 L4,190 L3,46 L-3,46Z M-190,-4 L-190,4 L-46,3 L-46,-3Z M190,-4 L190,4 L46,3 L46,-3Z"]];
export const flash: Drawing = [["vermillon", spikes(0, 0, 260, 120, 13, 4)], ["paille", spikes(0, 0, 200, 90, 12, 6)], ["blanc", spikes(0, 0, 120, 55, 11, 8)]];
export const holes: Drawing = [[14, 20], [86, 62], [30, 88]].flatMap(([x, y], i): Drawing => [["blanc", spikes(x, y, 11, 6, 8, i + 2)], ["encre", disc(x, y, 5, 9, i + 3)]]);

const crack = "L6,-4 L-6,6 L4,14 L0,30";
export const heartLeft: Drawing = [["ombre", `M2,-12 L8,-2 L-4,8 L6,16 L2,33 L-28,5 L-28,-13 L-14,-23Z`], ["vermillon", `M0,-14 ${crack} L-30,2 L-31,-15 L-16,-26Z`]];
export const heartRight: Drawing = [["ombre", `M2,-12 L8,-2 L-4,8 L6,16 L2,33 L32,5 L33,-13 L18,-23Z`], ["vermillon", `M0,-14 ${crack} L30,2 L31,-15 L16,-26Z`]];

export const sword: Drawing = [
  raised("blanc", "M-7,-10 L8,-10 L7,112 L0,128 L-7,112Z", 4, 3),
  ["pli", "M0,-10 L8,-10 L7,112 L0,128Z"],
  ["corail", "M-6,22 L1,18 L4,28 L-3,33Z M2,58 L7,55 L7,68 L1,66Z M-6,84 L-1,82 L0,92 L-6,94Z"],
  raised("paille", "M-32,-22 L33,-24 L32,-10 L-31,-9Z", 3, 3),
  ["encre", "M-6,-56 L6,-56 L6,-22 L-6,-22Z"],
  ["vermillon", disc(0, -62, 9, 10, 4)],
];

/** Chapeau et loup de l'espion, dans la boîte 100 × 100 du portrait. */
export const disguise: Drawing = [
  group("translate(-4 -8)", ["encre", "M0,34 L22,24 L84,19 L108,28 L84,37 L26,41Z"], ["encre", "M22,28 L26,-6 L46,-13 L57,-5 L70,-14 L82,-6 L86,26Z"], ["vermillon", "M23.5,24 L25,12 L84,8 L85.5,20Z"]),
  ["encre", "M12,44 L34,39 L51,45 L69,38 L92,42 L88,62 L68,67 L52,56 L36,68 L17,63Z"],
  ["blanc", "M25,50 L41,49 L39,58 L28,59Z M62,49 L78,47 L76,56 L65,58Z"],
];
export const fallenMask: Drawing = [
  ["vermillon", "M-34,-6 L-52,-20 L-50,-23 L-31,-10Z M34,-6 L50,8 L47,11 L31,0Z"],
  ["encre", "M-36,-10 L-13,-15 L0,-8 L14,-15 L37,-9 L32,11 L13,15 L0,4 L-13,16 L-31,11Z"],
  ["blanc", "M-24,-4 L-9,-5 L-11,4 L-21,5Z M9,-5 L24,-4 L21,5 L11,4Z"],
];

export const question: Drawing = [
  raised("blanc", "M6,14 L88,8 L97,90 L13,97Z", 4, 6),
  ["pli", "M97,90 L80,91 L94,72Z"],
  group("translate(50 52)", ["encre", "M-17,-14 L-11,-28 L8,-32 L20,-21 L18,-7 L5,3 L5,11 L-7,12 L-8,-3 L6,-13 L7,-18 L2,-21 L-4,-19 L-6,-13Z M-8,18 L5,17 L6,29 L-7,30Z"]),
];
