import { at as startAt, enter } from "@/ui/motion/enter";
import { Shapes } from "./Art";
import { word } from "./letters";
import { inks, type Ink } from "./paper";
import { symbol } from "./scenes";

type WordProps = { text: string; seed: number; ink: Ink; shadow?: boolean; /** Les lettres tombent une par une à partir de ce moment, en millisecondes. */ play?: number };

/** Mot découpé, sur 100 de haut. À poser dans un `<svg>`. */
function Letters({ text, seed, ink, shadow = false, play }: WordProps) {
  const { letters } = word(text, seed);
  const paths = letters.map(({ d, at }, i) => (
    <g key={i} transform={at}>
      <path d={d} fillRule="evenodd" {...(play !== undefined && { className: enter.letter, style: startAt(play + i * 30) })} />
    </g>
  ));
  return (
    <>
      {shadow && <g fill={inks.ombre} transform="translate(5 7)">{paths}</g>}
      <g fill={inks[ink]}>{paths}</g>
    </>
  );
}

/** Nom d'un jeu en lettres découpées. Décoratif : le nom est toujours donné par le titre ou le lien. */
export function Wordmark({ text, seed, ink, play, className }: Omit<WordProps, "shadow"> & { className?: string }) {
  const { width } = word(text, seed);
  return (
    <svg viewBox={`-6 -8 ${Math.round(width) + 14} 122`} className={className} aria-hidden="true">
      <Letters text={text} seed={seed} ink={ink} play={play} shadow />
    </svg>
  );
}

const fitted = (text: string, seed: number, width: number, x: number, y: number, play: number) => {
  const scale = Math.round((width / word(text, seed).width) * 1000) / 1000;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><Letters text={text} seed={seed} ink="encre" play={play} /></g>;
};

/** Le logo : un loup qui porte le chapeau de l'espion, et le nom de l'app. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 368 176" className={className} aria-hidden="true">
      <Shapes of={symbol} at="translate(2 18) scale(.66) rotate(-4)" className={enter.above} />
      {fitted("JEUX DE", 3, 216, 144, 6, 160)}
      {fitted("SOIRÉE", 9, 222, 142, 88, 360)}
    </svg>
  );
}
