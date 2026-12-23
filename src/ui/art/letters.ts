import { steady } from "./paper";

/** Alphabet découpé, réservé au logo et aux noms des deux jeux. Chaque lettre : sa largeur, puis sa forme sur 100 de haut. */
const alphabet: Readonly<Record<string, readonly [width: number, d: string]>> = {
  A: [62, "M20,0 L42,2 L62,98 L39,100 L36,80 L25,81 L22,99 L0,97Z M30,34 L35,62 L26,62Z"],
  C: [54, "M52,6 L49,32 L33,23 L22,36 L23,66 L33,78 L52,68 L54,94 L26,100 L3,78 L0,28 L24,0Z"],
  D: [58, "M0,2 L32,0 L56,24 L58,70 L36,98 L2,100Z M22,24 L34,33 L35,64 L23,76Z"],
  E: [48, "M0,0 L47,3 L45,24 L22,23 L22,38 L41,37 L40,58 L22,58 L23,77 L48,75 L46,99 L1,100Z"],
  G: [59, "M50,4 L47,30 L32,22 L22,36 L23,66 L32,79 L38,74 L37,63 L28,62 L30,42 L59,44 L56,90 L28,100 L4,80 L0,28 L24,0Z"],
  I: [24, "M1,0 L24,3 L22,100 L0,97Z"],
  J: [45, "M19,0 L45,3 L43,76 L25,100 L3,93 L0,66 L14,73 L21,66Z"],
  L: [45, "M0,0 L23,2 L22,74 L45,72 L43,100 L1,98Z"],
  N: [60, "M0,0 L24,2 L38,48 L37,0 L60,3 L58,100 L36,98 L22,50 L23,100 L1,97Z"],
  O: [60, "M22,0 L46,3 L60,30 L57,74 L38,100 L14,96 L0,68 L3,24Z M28,26 L37,36 L35,68 L27,75 L22,52Z"],
  P: [54, "M0,2 L34,0 L54,22 L50,52 L30,65 L23,65 L24,100 L2,98Z M22,20 L34,25 L32,43 L22,45Z"],
  R: [58, "M0,3 L36,0 L56,20 L53,46 L42,56 L58,97 L34,100 L23,66 L24,99 L1,98Z M22,20 L35,24 L33,43 L22,45Z"],
  S: [51, "M46,3 L47,27 L28,21 L23,30 L50,50 L51,80 L30,100 L2,95 L3,69 L22,78 L28,69 L2,50 L0,20 L20,0Z"],
  U: [58, "M0,2 L22,0 L21,66 L30,79 L38,66 L36,3 L58,0 L57,72 L42,100 L14,98 L1,74Z"],
  V: [60, "M0,0 L23,3 L31,58 L39,2 L60,0 L42,98 L18,100Z"],
  X: [62, "M0,2 L26,0 L33,28 L42,1 L62,4 L46,48 L62,98 L37,100 L29,70 L21,99 L0,96 L16,47Z"],
  "-": [28, "M0,42 L28,39 L27,61 L1,63Z"],
  " ": [22, ""],
  "É": [48, "M0,0 L47,3 L45,24 L22,23 L22,38 L41,37 L40,58 L22,58 L23,77 L48,75 L46,99 L1,100Z M12,-6 L22,-22 L42,-18 L30,-4Z"],
};
const GAP = 5;
const round = (n: number) => Math.round(n * 10) / 10;

export type Letter = { readonly d: string; readonly at: string };

/** Lettres recoupées une par une, un peu de travers : jamais deux fois la même. */
export function word(text: string, seed: number): { width: number; letters: Letter[] } {
  const next = steady(seed);
  const letters: Letter[] = [];
  let x = 0;
  [...text].forEach((char, i) => {
    const [width, shape] = alphabet[char];
    if (shape) {
      const d = shape.replace(/-?\d+(\.\d+)?/g, (n) => String(round(Number(n) + (next() - 0.5) * 3.2)));
      const y = round((i % 2 ? 1 : -1) * next() * 5);
      letters.push({ d, at: `translate(${round(x)} ${y}) rotate(${round((next() - 0.5) * 7)} ${width / 2} 50)` });
    }
    x += width + GAP;
  });
  return { width: x - GAP, letters };
}
