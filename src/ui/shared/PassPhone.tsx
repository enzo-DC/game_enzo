import type { Player } from "@/lib/players";
import { Cut } from "@/ui/art/Cut";
import { at, enter } from "@/ui/motion/enter";
import styles from "./Deal.module.css";
import { faceOf, Head } from "./players/Avatar";

export function PassPhone({ player, turn, onReady }: { player: Player; /** Pendant la distribution : « 3 sur 8 ». */ turn?: string; onReady: () => void }) {
  const { field } = faceOf(player);
  return (
    <section className={styles.pass}>
      <p className={styles.to}><span>Passe le téléphone à</span>{turn && <span className={styles.count}>{turn}</span>}</p>
      <Cut size={5} className={`${styles.name} ${enter.left}`}>{player.name}</Cut>
      <div className={styles.portrait}>
        <div className={styles.bust}>
          <div className={`${styles.sun} ${enter.disc}`} data-field={field} style={{ background: `var(--${field})` }} />
          <div className={enter.jump} style={at(120)}><Head player={player} className={styles.head} /></div>
        </div>
      </div>
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" onClick={onReady}>Je suis {player.name}</button>
      </div>
    </section>
  );
}
