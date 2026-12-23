import { Art, Shapes } from "./Art";
import styles from "./Halves.module.css";
import { disc, type Drawing } from "./paper";
import { blade } from "./scenes";

const screw: Drawing = [["paille", disc(0, 0, 8, 9)]];

/** Hors jeu : le portrait est coupé en deux et les morceaux se décalent. `snip` : on voit les ciseaux passer. */
export function Halves({ children, snip = false }: { children: React.ReactNode; snip?: boolean }) {
  return (
    <span className={styles.halves} data-snip={snip || undefined}>
      <span className={styles.top}>{children}</span>
      <span className={styles.bottom}>{children}</span>
      {snip && (
        <Art box="-150 -70 260 140" className={styles.scissors}>
          <Shapes of={blade} className={styles.blade} />
          <g transform="scale(1 -1)"><Shapes of={blade} className={styles.blade} /></g>
          <Shapes of={screw} />
        </Art>
      )}
    </span>
  );
}
