import type { Player } from "@/lib/players";
import styles from "./game.module.css";

/** Les joueurs de la partie en une ligne, pour laisser la place au jeu. */
export function TableSummary({ players, note, onEdit }: { players: readonly Player[]; note?: string; onEdit: () => void }) {
  return (
    <section className={styles.tableSummary} aria-labelledby="who">
      <h2 id="who">{players.length} joueurs</h2>
      <button type="button" className="btn btn-text" aria-label="Modifier les joueurs" onClick={onEdit}>Modifier</button>
      {note && <p>{note}</p>}
    </section>
  );
}
