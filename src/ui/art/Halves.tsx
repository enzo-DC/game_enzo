import { Art, Shapes } from "./Art";
import styles from "./Halves.module.css";
import { disc, type Drawing } from "./paper";
import { blade } from "./scenes";

const screw: Drawing = [["paille", disc(0, 0, 8, 9)]];

/** Hors jeu : le portrait est coupé en deux et les morceaux se décalent. */
export function Halves({ children }: { children: React.ReactNode }) {
  return (
    <span className={styles.halves}>
      <span className={styles.top}>{children}</span>
      <span className={styles.bottom}>{children}</span>
    </span>
  );
}

/** Les ciseaux qui traversent un portrait en 830 ms, sur la ligne de coupe de `Halves`. */
export function Scissors() {
  return (
    <Art box="-150 -70 260 140" className={styles.scissors}>
      <Shapes of={blade} className={styles.blade} />
      <g transform="scale(1 -1)"><Shapes of={blade} className={styles.blade} /></g>
      <Shapes of={screw} />
    </Art>
  );
}
