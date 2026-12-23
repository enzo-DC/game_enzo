import type { Player } from "@/lib/players";
import styles from "./Deal.module.css";
import { Avatar } from "./players/Avatar";

export function PassPhone({ player, onReady }: { player: Player; onReady: () => void }) {
  return (
    <section className={styles.pass}>
      <Avatar player={player} large />
      <p>Passe le téléphone à</p>
      <h2 className={styles.name}>{player.name}</h2>
      <button type="button" className="btn btn-wide" onClick={onReady}>Je suis {player.name}</button>
    </section>
  );
}
