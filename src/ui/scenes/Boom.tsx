import type { CSSProperties } from "react";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { spikes, type Drawing } from "@/ui/art/paper";
import { useSound } from "@/ui/motion/sound";
import styles from "./scenes.module.css";

const bursts: readonly Drawing[] = [
  [["vermillon", spikes(0, 0, 420, 250, 15, 3)]],
  [["corail", spikes(0, 0, 330, 190, 14, 5)]],
  [["paille", spikes(0, 0, 245, 140, 13, 7)]],
  [["blanc", spikes(0, 0, 165, 95, 11, 9)]],
];
const inks = ["encre", "paille", "vermillon", "encre", "rose"];
/** Éclats en rond, à des distances différentes. */
const shards = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * Math.PI) / 8 + (i % 3) * 0.12;
  const far = 230 + ((i * 53) % 130);
  return { "--x": `${Math.round(Math.cos(angle) * far)}px`, "--y": `${Math.round(Math.sin(angle) * far)}px`, "--spin": `${((i * 97) % 500) - 250}deg`, fill: `var(--${inks[i % inks.length]})` } as CSSProperties;
});

/** Fin du compte à rebours : tout l'écran explose. */
export function Boom() {
  useSound("boum");
  return (
    <div className={styles.boom}>
      <Art box="-195 -350 390 700" fit="xMidYMid slice" className={styles.sky}>
        {bursts.map((of, i) => <Shapes key={i} of={of} className={styles.burst} style={{ "--turn": i } as CSSProperties} />)}
        {shards.map((style, i) => <path key={i} d={i % 2 ? "M-14,-9 L16,-12 L9,13 L-11,10Z" : "M-12,10 L2,-15 L15,9Z"} className={styles.shard} style={style} />)}
      </Art>
      <Cut size={7} className={styles.bang}>Boum !</Cut>
    </div>
  );
}
