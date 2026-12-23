"use client";

import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { disc, type Drawing } from "@/ui/art/paper";
import { mawTeeth, mawTop, village } from "@/ui/art/scenes";
import { useSound } from "@/ui/motion/sound";
import { Avatar } from "@/ui/shared/players/Avatar";
import styles from "./Interlude.module.css";

/** La gueule sans la lune ni le fond, pour qu'elle puisse bouger. */
const jaw = mawTop.filter((shape) => !Array.isArray(shape) || !(shape[0] === "grenat" || shape[1].startsWith("M390.6")));
const night: Drawing = [["paille", disc(195, 420, 640, 40, 4)]];
const sun: Drawing = [["corail", disc(195, 300, 120, 26, 4)]];

/** Durée du lever du jour : la suite attend, voir `Deaths`. */
export const DAWN = 1000;

export type Scene = { id: number; name: "aube" } | { id: number; name: "gueule"; prey: Player };

/** Courte scène devant l'écran suivant, déjà prêt dessous. Un appui la termine et ne touche rien d'autre. */
export function Interlude({ scene, onDone }: { scene: Scene; onDone: () => void }) {
  return (
    <div className={styles.scene} data-scene={scene.name} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}>
      {scene.name === "aube" ? <Dawn /> : <Bite prey={scene.prey} />}
    </div>
  );
}

function Dawn() {
  useSound("coq", 250);
  return (
    <Art box="390 520" fit="xMidYMax slice" className={styles.dawn}>
      <Shapes of={night} className={styles.light} />
      <Shapes of={sun} className={styles.sun} />
      <path fill="var(--encre)" d="M-200,470 H590 V540 H-200Z" />
      <Shapes of={village} at="translate(0 330)" />
    </Art>
  );
}

/** Sans son : la nuit, un bruit dirait à tout le monde que les loups ont choisi. */
function Bite({ prey }: { prey: Player }) {
  return (
    <>
      <div className={styles.prey}><Avatar player={prey} large /></div>
      <div className={styles.bottom}><Art box="0 654 390 70"><Shapes of={mawTeeth} /></Art></div>
      <div className={styles.top}><Art box="0 -6 390 344"><Shapes of={jaw} /></Art></div>
    </>
  );
}
