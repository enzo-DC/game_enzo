/**
 * Papier découpé : couleurs et formes communes à tous les dessins de l'app.
 * Un dessin est une liste de formes pleines, du fond vers l'avant. Ni trait, ni dégradé, ni flou.
 */
export const inks = {
  vermillon: "#F0371A",
  rose: "#FFB9C6",
  paille: "#FFD355",
  corail: "#FF7658",
  blanc: "#FFFFFF",
  encre: "#120D10",
  aubergine: "#260F2B",
  prune: "#4B1F4F",
  grenat: "#5E0F1C",
  /** Ombre portée d'un papier posé sur un autre. */
  ombre: "rgb(18 13 16 / 0.32)",
  /** Pli léger : l'ombre du nez, un côté du visage. */
  pli: "rgb(18 13 16 / 0.22)",
} as const;

export type Ink = keyof typeof inks;
export type Path = readonly [ink: Ink, d: string];
export type Group = { readonly at: string; readonly of: readonly Shape[] };
export type Shape = Path | Group;
export type Drawing = readonly Shape[];
/** Un rôle : la couleur de son papier et son dessin, dans une boîte de 120 × 120. */
export type RoleDrawing = { readonly field: Ink; readonly shapes: Drawing };

const round = (n: number) => Math.round(n * 10) / 10;

/** Suite de nombres toujours identique pour une même graine : un dessin ne change jamais d'un affichage à l'autre. */
export function steady(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const group = (at: string, ...of: Shape[]): Group => ({ at, of });

/** Papier posé avec son ombre, nette et décalée. */
export const raised = (ink: Ink, d: string, dx = 3, dy = 4): Group =>
  group("translate(0 0)", group(`translate(${dx} ${dy})`, ["ombre", d]), [ink, d]);

/** Œil de côté. `look` : 1 regarde à droite, -1 à gauche. */
export const eye = (x: number, y: number, w = 14, h = 8, look: 1 | -1 = 1, turn = 0): Group =>
  group(
    `translate(${x} ${y}) rotate(${turn})`,
    ["blanc", `M0,1 L${w},0 L${w - 1},${h} L2,${h - 1}Z`],
    look > 0
      ? ["encre", `M${round(w * 0.55)},0 L${w},-.3 L${w - 0.7},${h + 0.3} L${round(w * 0.55)},${h}Z`]
      : ["encre", `M-.3,.7 L${round(w * 0.45)},0 L${round(w * 0.45)},${h} L1.7,${h - 0.7}Z`],
  );

/** Contour en pointes : fourrure, cheveux frisés, couronne de plumes. */
export function spikes(cx: number, cy: number, outer: number, inner: number, count: number, seed: number): string {
  const next = steady(seed);
  return points(count * 2, (i) => (i % 2 ? inner : outer) * (0.94 + next() * 0.12), cx, cy);
}

/** Rond coupé aux ciseaux, jamais parfait : lune, soleil. */
export function disc(cx: number, cy: number, r: number, count = 22, seed = 4): string {
  const next = steady(seed);
  return points(count, () => r * (0.988 + next() * 0.024), cx, cy);
}

function points(count: number, radius: (i: number) => number, cx: number, cy: number): string {
  const all = Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    const r = radius(i);
    return `${round(cx + Math.cos(angle) * r)},${round(cy + Math.sin(angle) * r)}`;
  });
  return `M${all.join(" L")}Z`;
}
