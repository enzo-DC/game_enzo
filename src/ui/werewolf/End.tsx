import { roleOf } from "@/engine/werewolf/roles";
import type { State } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { RoleArt } from "./art";
import { causeName, winnerText } from "./labels";
import { Ready } from "./Ready";
import styles from "./werewolf.module.css";

type Props = { state: State; player: (id: string) => Player; onReplay: () => void; onSetup: () => void };

export function End({ state, player, onReplay, onSetup }: Props) {
  const { side, players: winners } = state.winner!;
  const [title, text] = winnerText[side];
  return (
    <>
      <section className={styles.center}>
        <h2 className={styles.winner}>{title}</h2>
        <p>{text}</p>
      </section>
      <Ready>
        <button type="button" className="btn btn-wide" onClick={onReplay}>Rejouer avec les mêmes</button>
        <button type="button" className="btn btn-wide btn-quiet" onClick={onSetup}>Changer les réglages</button>
      </Ready>
      <ul className={styles.results}>
        {state.players.map((id) => {
          const death = state.deaths.find((d) => d.id === id);
          const won = winners.includes(id);
          return (
            <li key={id} className={won ? styles.won : undefined}>
              <span className={styles.seatArt}><RoleArt role={state.roles[id]} /></span>
              <span>
                <strong>{player(id).name}</strong>{won && <span className="visually-hidden">, gagnant</span>}
                <span className={styles.seatRole}>{roleOf(state.roles[id]).name}{state.lovers.includes(id) && ", en couple"}</span>
              </span>
              <span className={styles.fate}>{death ? <>{death.when}<br />{causeName[death.cause]}</> : "en vie"}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
