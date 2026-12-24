"use client";

import { useEffect, useState } from "react";
import { Art, Shapes } from "@/ui/art/Art";
import { disc, group, spikes, type Drawing } from "@/ui/art/paper";
import { playSound, useSoundHeld } from "@/ui/motion/sound";
import { Playing } from "@/ui/scenes/Scenes";
import styles from "./Countdown.module.css";

/** Le tic-tac commence à ce nombre de secondes, et double à la moitié. */
const HOT = 10;
const FUSE = 9;

const bomb: Drawing = [
  group("translate(4 6)", ["ombre", disc(70, 92, 50, 26, 5)]),
  ["encre", disc(70, 92, 50, 26, 5)],
  ["encre", "M84,38 L108,50 L102,62 L78,50Z"],
  ["prune", "M28,84 L38,62 L52,52 L44,68 L35,90Z"],
];
/** Mèche en morceaux, du bout vers la bombe : elle raccourcit à mesure que le temps passe. */
const fuse = Array.from({ length: FUSE }, (_, i) => {
  const angle = (i / FUSE) * Math.PI * 0.95;
  return [Math.round(166 - 72 * (i / FUSE)), Math.round(44 - Math.sin(angle) * 26)] as const;
});
const spark: Drawing = [["vermillon", spikes(0, 0, 17, 8, 9, 3)], ["paille", spikes(0, 0, 11, 5, 8, 5)], ["blanc", disc(0, 0, 4, 8, 2)]];

/** Compte à rebours facultatif : une mèche brûle, le tic-tac s'emballe, et ça explose. */
export function Countdown({ minutes: choices, compact }: { minutes: readonly number[]; /** Une seule bande, toujours de la même hauteur : ce qui suit ne bouge pas. */ compact?: boolean }) {
  /** Durée choisie, en secondes. */
  const [total, setTotal] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [booming, setBooming] = useState(false);
  const ticking = total !== null && left > 0;
  const hot = ticking && left <= HOT;
  useSoundHeld(ticking);

  useEffect(() => {
    if (total === null) return;
    const end = Date.now() + total * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds > 0) return;
      clearInterval(timer);
      setBooming(true);
      navigator.vibrate?.([500, 80, 200, 80, 100]);
    }, 100);
    return () => clearInterval(timer);
  }, [total]);

  useEffect(() => {
    if (!hot) return;
    playSound(left % 2 ? "tac" : "tic");
    if (left <= HOT / 2) return playSound(left % 2 ? "tic" : "tac", 500);
  }, [hot, left]);

  function start(minutes: number) {
    setLeft(minutes * 60);
    setTotal(minutes * 60);
  }

  if (total === null) {
    return (
      <div className={styles.choices} data-compact={compact} role="group" aria-label="Minuteur">
        {choices.map((m) => <button key={m} type="button" className="btn btn-quiet" onClick={() => start(m)}>{m} min</button>)}
      </div>
    );
  }
  // Pendant les dernières secondes, la mèche brûle à vue d'œil.
  const burnt = left === 0 ? FUSE : hot ? Math.max(4, FUSE - Math.ceil(left / 2)) : Math.floor((1 - left / total) * 4);
  const tip = fuse[Math.min(burnt, FUSE - 1)];
  return (
    <div className={left > 0 ? styles.running : styles.over} data-hot={hot || undefined} data-compact={compact}>
      {left > 0 && (
        <Art box="196 150" className={styles.bomb}>
          <g key={hot ? left : "calme"} className={styles.pulse}>
            {fuse.slice(burnt).map(([x, y], i) => <path key={i} fill="var(--corail)" d={`M${x - 7},${y - 3} L${x + 6},${y - 5} L${x + 7},${y + 3} L${x - 6},${y + 5}Z`} />)}
            <Shapes of={bomb} />
            <Shapes of={spark} at={`translate(${tip[0]} ${tip[1]})`} className={styles.spark} />
          </g>
        </Art>
      )}
      <p role="timer" key={hot ? left : "calme"} className={styles.clock}>{left === 0 ? "Temps écoulé !" : hot ? left : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</p>
      <button type="button" className="btn btn-quiet" onClick={() => setTotal(null)}>{left === 0 ? "Relancer" : "Arrêter"}</button>
      {booming && <Playing scene={{ name: "boum" }} last onDone={() => setBooming(false)} onSkip={() => { playSound("boum"); setBooming(false); }} />}
    </div>
  );
}
