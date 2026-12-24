import { faces } from "./faces";
import { group, type Drawing, type Shape } from "./paper";

/** Ce que vit un joueur : `peur` avant, le reste après. */
export type Mood = "peur" | "ko" | "pleurs" | "malade";

type Point = readonly [x: number, y: number];
type Features = {
  /** Formes remplacées par l'expression : les yeux et la bouche d'origine. */
  hide: readonly number[];
  /** Milieu de chaque œil : un seul pour un profil ou un cache-œil. */
  eyes: readonly Point[];
  mouth: Point;
  /** La bouche est sur une barbe noire : il lui faut une encre claire. */
  beard?: boolean;
  /** Les formes sont dans ce groupe et non à la racine. */
  inside?: number;
};

/** Même ordre que `faces`. */
export const features: readonly Features[] = [
  { hide: [5, 6, 8], eyes: [[39.5, 58], [62.5, 57]], mouth: [52, 78] },
  { hide: [6, 7], eyes: [[38, 50], [65, 50]], mouth: [52, 82] },
  { hide: [5, 7], eyes: [[48, 53]], mouth: [45, 77] },
  { hide: [7, 8], eyes: [[34, 53], [68, 52]], mouth: [52, 81] },
  { hide: [4, 5, 7], eyes: [[40, 49], [61, 48]], mouth: [51, 72] },
  { hide: [6, 7], eyes: [[33, 54], [66, 54]], mouth: [52, 77] },
  { hide: [5, 6, 3, 4], eyes: [[38, 50], [64, 49]], mouth: [53, 77], beard: true },
  { hide: [5, 7], eyes: [[59, 48]], mouth: [66, 78] },
  { hide: [7, 9], eyes: [[40, 59]], mouth: [53, 78] },
  { hide: [6, 7, 8], eyes: [[41, 59], [63, 58]], mouth: [52, 77] },
  { hide: [11, 13], eyes: [[38.5, 53.5], [66.5, 52.5]], mouth: [52, 80] },
  { hide: [5, 6, 9, 10], eyes: [[39, 62], [63, 61]], mouth: [53, 83] },
  { hide: [6, 7, 9], eyes: [[40, 56], [64, 55]], mouth: [52, 77] },
  { hide: [6, 7, 10], eyes: [[39, 57], [64, 56]], mouth: [53, 80] },
  { hide: [8, 9, 11], eyes: [[41, 51], [63, 50]], mouth: [53, 74] },
  { hide: [8, 10], eyes: [[39, 53], [67, 52]], mouth: [52, 78] },
  { hide: [6, 7, 9], inside: 1, eyes: [[39, 54.5], [64, 53.5]], mouth: [52, 78] },
  { hide: [3, 4, 7, 8], eyes: [[41, 53], [63, 52]], mouth: [53, 73] },
  { hide: [7, 8, 10], eyes: [[39, 53], [64, 52]], mouth: [52, 78], beard: true },
  { hide: [7], eyes: [[35, 53], [66, 52]], mouth: [53, 79] },
  { hide: [6, 7, 10, 11], eyes: [[40, 55], [64, 54]], mouth: [53, 77] },
  { hide: [8, 9, 11], eyes: [[40, 56], [65, 55]], mouth: [53, 80] },
  { hide: [7, 9], eyes: [[41, 54], [64, 53]], mouth: [53, 78] },
  { hide: [7, 8, 10], eyes: [[40, 55], [65, 54]], mouth: [53, 78] },
  { hide: [5, 6, 8], eyes: [[39, 55], [66, 54]], mouth: [53, 82] },
  { hide: [8, 9, 12], eyes: [[40, 54], [65, 53]], mouth: [53, 81] },
  { hide: [5, 6, 8], eyes: [[40, 56], [65, 55]], mouth: [53, 77] },
  { hide: [6, 7, 10], eyes: [[40, 59], [65, 58]], mouth: [53, 78] },
  { hide: [8, 9, 11], eyes: [[41, 55], [65, 54]], mouth: [53, 77] },
  { hide: [6, 7, 9], eyes: [[40, 56], [65, 55]], mouth: [53, 78] },
  { hide: [9, 10, 13], eyes: [[39, 57], [66, 56]], mouth: [54, 86] },
  { hide: [9, 12, 14], eyes: [[40, 56], [64, 55]], mouth: [53, 79] },
];

const at = ([x, y]: Point, ...of: Shape[]) => group(`translate(${x} ${y})`, ...of);

/** Blanc de l'œil posé sur du noir : il se voit sur toutes les peaux et sur tous les verres. */
const plate: Drawing = [["encre", "M-10,-8 L9,-9 L10,8 L-9,9Z"], ["blanc", "M-8,-6.5 L7.5,-7.2 L8.2,6.3 L-7.4,7.3Z"]];
const spiral = "M-6,1 L-4,-5 L3,-5.5 L6,0 L3,5 L-2,4.5 L-3.5,0.5 L-0.5,-2.5 L2.5,0 L0.5,2 L0,0.5 L1,0 L-0.3,-1 L-2,0.7 L-1,3 L2.2,3.4 L4.2,0 L2,-3.8 L-3,-3.4 L-4.4,1Z";

const eyes: Record<Mood, (left: boolean) => Drawing> = {
  peur: () => [...plate, ["encre", "M-2.2,-2 L2,-2.4 L2.4,2 L-2,2.4Z"]],
  ko: () => [...plate, ["encre", "M-6.5,-3.6 L-4,-6 L0,-1.9 L4,-6 L6.4,-3.6 L2.4,0.2 L6.4,4 L4,6.4 L0,2.4 L-4,6.4 L-6.4,4 L-2.4,0.2Z"]],
  pleurs: (left) => [
    ["encre", left ? "M-10,1 L9,-9 L10,8 L-9,9Z" : "M-9,-9 L10,1 L9,9 L-10,8Z"],
    ["blanc", left ? "M-7.5,3 L7,-4.5 L7.6,6 L-7,7Z" : "M-7,-4.5 L7.5,3 L7,7 L-7.6,6Z"],
    ["encre", "M-2.5,0.5 L3,0 L3,6.5 L-2.5,6.7Z"],
    // Deux larmes de papier, avec leur ombre pour ressortir sur une peau blanche.
    group(`translate(${left ? -4 : 4} 9)`, ["ombre", "M1,0 L6,10 L2,15 L-3,14 L-4,8Z"], ["blanc", "M0,-1 L5,9 L1,14 L-4,13 L-5,7Z"]),
  ],
  malade: () => [...plate, ["encre", spiral]],
};

const mouths: Record<Mood, (light: boolean) => Drawing> = {
  peur: (light) => [[light ? "rose" : "encre", "M-7,-5 L6,-6 L9,5 L4,9 L-6,8.5 L-9,4Z"], ["vermillon", "M-5,3 L5,2.5 L3.5,7 L-4.5,7Z"]],
  ko: (light) => [[light ? "rose" : "encre", "M-11,-2 L10,-3.5 L10.5,0.5 L-11,2.5Z"], ["vermillon", "M1,0.5 L9,0 L9,8 L6,11 L2,9Z"], ["pli", "M4.5,0.5 L5.5,0.4 L6,7 L5,7Z"]],
  pleurs: (light) => [[light ? "rose" : "encre", "M-10,5 L-5,-3 L5,-4 L11,4 L6,2 L-4,2.6Z"]],
  malade: (light) => [[light ? "rose" : "encre", "M-12,0 L-7,-4 L-2,0 L3,-4 L8,0 L12,-3 L12,1 L8,4 L3,0 L-2,4 L-7,0 L-12,4Z"], ["prune", "M-1,3 L6,2.4 L5,10 L2,11Z"]],
};

/** La même tête avec une autre expression. */
export function withMood(face: number, mood: Mood): Drawing {
  const { hide, eyes: places, mouth, beard = false, inside } = features[face];
  const { shapes } = faces[face];
  const change = (of: Drawing): Drawing => [
    ...of.filter((_, i) => !hide.includes(i)),
    ...places.map((place, i) => at(place, ...eyes[mood](places.length > 1 ? i === 0 : place[0] < 50))),
    at(mouth, ...mouths[mood](beard)),
  ];
  if (inside === undefined) return change(shapes);
  return shapes.map((shape, i) => (i === inside && "of" in shape ? { ...shape, of: change(shape.of) } : shape));
}
