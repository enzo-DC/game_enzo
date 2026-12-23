import type { Player } from "@/lib/players";
import { Cut } from "@/ui/art/Cut";
import { at, enter } from "@/ui/motion/enter";
import styles from "./Deal.module.css";
import { Avatar, faceOf, Head } from "./players/Avatar";

export function PassPhone({ player, onReady }: { player: Player; onReady: () => void }) {
  const { field } = faceOf(player);
  return (
    <section className={styles.pass}>
      <p>Passe le téléphone à</p>
      <Cut size={5} className={`${styles.name} ${enter.left}`}>{player.name}</Cut>
      <div className={styles.portrait}>
        {player.photo ? (
          <div className={enter.jump} style={at(80)}><Avatar player={player} large /></div>
        ) : (
          <div className={styles.bust}>
            <div className={`${styles.sun} ${enter.disc}`} data-field={field} style={{ background: `var(--${field})` }} />
            <div className={enter.jump} style={at(120)}><Head player={player} className={styles.head} /></div>
          </div>
        )}
      </div>
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" onClick={onReady}>Je suis {player.name}</button>
      </div>
    </section>
  );
}
