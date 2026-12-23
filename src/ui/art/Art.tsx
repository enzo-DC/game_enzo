import { inks, type Drawing, type Path, type Shape } from "./paper";

const isPath = (shape: Shape): shape is Path => Array.isArray(shape);

const draw = (shape: Shape, i: number): React.ReactNode =>
  isPath(shape) ? <path key={i} fill={inks[shape[0]]} d={shape[1]} /> : <g key={i} transform={shape.at}>{shape.of.map(draw)}</g>;

/** Formes seules, à poser dans un `<svg>`. */
export function Shapes({ of, at, className, style }: { of: Drawing; at?: string; /** Mouvement : voir `ui/motion`. */ className?: string; style?: React.CSSProperties }) {
  // Une animation remplacerait l'attribut `transform` : elle a son propre groupe.
  return <g transform={at}>{className ? <g className={className} style={style}>{of.map(draw)}</g> : of.map(draw)}</g>;
}

type Props = {
  /** Boîte du dessin : `largeur hauteur`, ou `x y largeur hauteur`. */
  box: string;
  className?: string;
  /** Façon de remplir la place : voir `preserveAspectRatio`. */
  fit?: string;
  children: React.ReactNode;
};

/** Dessin décoratif : ce qu'il montre est toujours écrit à côté. */
export function Art({ box, className, fit, children }: Props) {
  return (
    <svg viewBox={box.split(" ").length === 2 ? `0 0 ${box}` : box} preserveAspectRatio={fit} className={className} aria-hidden="true">
      {children}
    </svg>
  );
}
