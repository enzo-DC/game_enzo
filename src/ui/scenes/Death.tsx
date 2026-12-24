import type { CSSProperties } from "react";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { Scissors } from "@/ui/art/Halves";
import type { Drawing } from "@/ui/art/paper";
import { hand, mawTeeth, mawTop } from "@/ui/art/scenes";
import { useSound } from "@/ui/motion/sound";
import { Avatar } from "@/ui/shared/players/Avatar";
import styles from "./death.module.css";
import { Fallen } from "./Fallen";
import { looks, type Manner } from "./manners";
import { bottle, crosshair, disguise, drop, flash, heartLeft, heartRight, question, sword, targetRings } from "./props";

/** La gueule sans la lune ni le fond, pour qu'elle puisse bouger. */
const jaw = mawTop.filter((shape) => !Array.isArray(shape) || !(shape[0] === "grenat" || shape[1].startsWith("M390.6")));
const beam: Drawing = [["paille", "M150,-60 L240,-60 L348,440 L42,440Z"]];
const dark: readonly string[] = ["grenat", "prune", "aubergine", "encre", "vermillon"];

/** Dessin sur toute la scène, dont le milieu du portrait est en 195,300. */
const Layer = ({ children }: { children: React.ReactNode }) => <Art box="390 700" className={styles.layer}>{children}</Art>;
const middle = "translate(195 300)";

/** Ce qui se passe derrière le portrait. */
const behind: Partial<Record<Manner, React.ReactNode>> = {
  tir: <Layer><Shapes of={targetRings} at={middle} className={styles.pop} /></Layer>,
  chagrin: (
    <Layer>
      <g transform={`${middle} scale(6)`}><g className={styles.beat}><Shapes of={heartLeft} className={styles.tearLeft} /><Shapes of={heartRight} className={styles.tearRight} /></g></g>
    </Layer>
  ),
  masque: <Layer><Shapes of={beam} className={styles.light} /></Layer>,
};

const cutting = <div className={styles.cutting}><Scissors /></div>;
const hands = ["translate(286 246) scale(.5)", "translate(104 330) scale(-.5 .5)", "translate(172 168) rotate(-90) scale(.5)", "translate(222 424) rotate(90) scale(.5)"];

/** Ce qui lui arrive dessus. */
const before: Partial<Record<Manner, React.ReactNode>> = {
  devore: (
    <>
      <div className={styles.bottom}><Art box="0 654 390 70"><Shapes of={mawTeeth} /></Art></div>
      <div className={styles.top}><Art box="0 -6 390 344"><Shapes of={jaw} /></Art></div>
    </>
  ),
  empoisonne: (
    <Layer>
      {[0, 1, 2].map((i) => <Shapes key={i} of={drop} at="translate(206 196)" className={styles.drip} style={{ "--turn": i } as CSSProperties} />)}
      <Shapes of={bottle} at="translate(262 120) rotate(-128) scale(1.35)" className={styles.pour} />
    </Layer>
  ),
  vote: (
    <>
      <Layer>{hands.map((at, i) => <Shapes key={at} of={hand} at={at} className={styles.point} style={{ "--turn": i } as CSSProperties} />)}</Layer>
      {cutting}
    </>
  ),
  tir: <Layer><Shapes of={crosshair} at={middle} className={styles.aim} /><Shapes of={flash} at={middle} className={styles.flash} /></Layer>,
  epee: <Layer><Shapes of={sword} at="translate(268 206) rotate(42) scale(1.8)" className={styles.stab} /></Layer>,
  innocent: cutting,
  secret: cutting,
  masque: <div className={styles.disguise}><Art box="100 100"><Shapes of={disguise} /></Art></div>,
  feuille: <div className={styles.sheet}><Art box="100 100"><Shapes of={question} /></Art></div>,
};

type Props = {
  player: Player;
  manner: Manner;
  /** Mort de la nuit : le même bruit pour tous, sinon le village entendrait ce qui s'est passé. */
  hushed?: boolean;
};

/** L'élimination d'un joueur, en grand : il a peur, ça arrive, et son visage change. */
export function Death({ player, manner, hushed = false }: Props) {
  const { hit, paper, word, sound, cue = hit } = looks[manner];
  useSound(hushed ? "glas" : sound, hushed ? hit : cue);
  return (
    <div className={styles.death} data-manner={manner} data-paper={paper} style={{ "--hit": `${hit}ms`, background: `var(--${paper})`, color: `var(--${dark.includes(paper) ? "paille" : "encre"})` } as CSSProperties}>
      <div className={styles.stage}>
        {behind[manner]}
        <p className={styles.who}><span className="paper">{player.name}</span></p>
        <div className={styles.victim}>
          <div className={styles.alive}><div className={styles.tremble}><Avatar player={player} mood="peur" /></div></div>
          <div className={styles.dead}><Fallen player={player} manner={manner} /></div>
        </div>
        {before[manner]}
        <Cut size={word.length > 9 ? 3.6 : 5} className={styles.word}>{word}</Cut>
      </div>
    </div>
  );
}
