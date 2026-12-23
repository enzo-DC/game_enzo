import type { State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import { roleName } from "./roleName";
import styles from "./undercover.module.css";

type Props = { state: State; player: (id: string) => Player; onReplay: () => void; onSetup: () => void };

export function End({ state, player, onReplay, onSetup }: Props) {
  const { winner, roles, players, alive, history } = state;
  const last = state.lastOut ? player(state.lastOut).name : "";
  const won = (id: string) =>
    winner === "white" ? id === state.lastOut : winner === "civils" ? roles[id] === "civil" : roles[id] !== "civil" && alive.includes(id);

  return (
    <>
      <section className={styles.center}>
        <h2 className={styles.winner}>
          {winner === "white" ? "Mister White gagne" : winner === "civils" ? "Les Civils gagnent" : "Les infiltrés gagnent"}
        </h2>
        <p>
          {winner === "white"
            ? `${last} a trouvé le mot : ${state.words.civil}.`
            : winner === "civils"
              ? "Tous les infiltrés sont démasqués."
              : "Il ne reste plus assez de Civils pour les arrêter."}
        </p>
      </section>
      <button type="button" className="btn btn-wide" onClick={onReplay}>Rejouer avec les mêmes</button>
      <button type="button" className="btn btn-wide btn-quiet" onClick={onSetup}>Changer les réglages</button>
      <ul className={styles.results}>
        {players.map(player).map((p) => (
          <li key={p.id} className={won(p.id) ? styles.won : undefined}>
            <Avatar player={p} />
            <span>{p.name}{won(p.id) && <span className="visually-hidden">, gagnant</span>}</span>
            <span className={styles.role}>{roleName[roles[p.id]]}</span>
          </li>
        ))}
      </ul>
      <section className={styles.block}>
        <h2>{history.length > 1 ? "Les mots joués" : "Les mots"}</h2>
        {history.map((w, i) => (
          <p key={i}>Civils : <strong>{w.civil}</strong><br />Undercover : <strong>{w.undercover}</strong></p>
        ))}
      </section>
    </>
  );
}
