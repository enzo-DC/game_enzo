import type { State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { disc, type Drawing } from "@/ui/art/paper";
import { Confetti } from "@/ui/motion/Confetti";
import { at, enter } from "@/ui/motion/enter";
import { useSound } from "@/ui/motion/sound";
import { Avatar, Head } from "@/ui/shared/players/Avatar";
import { roleName } from "./roleName";
import styles from "./undercover.module.css";

const sun: Drawing = [["paille", disc(100, 100, 98, 44, 6)]];

type Props = { state: State; player: (id: string) => Player; onReplay: () => void; onSetup: () => void };

export function End({ state, player, onReplay, onSetup }: Props) {
  useSound("victoire", 150);
  const { winner, roles, players, alive, history } = state;
  const last = state.lastOut ? player(state.lastOut).name : "";
  const won = (id: string) =>
    winner === "white" ? id === state.lastOut : winner === "civils" ? roles[id] === "civil" : roles[id] !== "civil" && alive.includes(id);

  return (
    <>
      <Confetti />
      <section>
        <Cut size={4.6} className={`${styles.winner} ${enter.left}`}>
          {winner === "white" ? "Mister White gagne" : winner === "civils" ? "Les Civils gagnent" : "Les infiltrés gagnent"}
        </Cut>
        <p className={styles.lead}>
          {winner === "white"
            ? `${last} a trouvé le mot : ${state.words.civil}.`
            : winner === "civils"
              ? "Tous les infiltrés sont démasqués."
              : "Il ne reste plus assez de Civils pour les arrêter."}
        </p>
        <div className={styles.stage}>
          <Art box="200 200" className={styles.sun}><Shapes of={sun} className={enter.disc} style={at(80)} /></Art>
          {players.filter(won).slice(0, 4).map(player).map((p, i) => <div key={p.id} className={`${styles.star} ${enter.jump}`} style={at(250 + i * 100)}><Head player={p} /></div>)}
        </div>
      </section>
      <ul className={styles.results}>
        {players.map(player).map((p) => (
          <li key={p.id} className={`strip ${won(p.id) ? styles.won : ""}`}>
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
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" onClick={onReplay}>Rejouer avec les mêmes</button>
        <button type="button" className="btn btn-wide btn-text" onClick={onSetup}>Changer les réglages</button>
      </div>
    </>
  );
}
