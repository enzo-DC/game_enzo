import { roleOf } from "@/engine/werewolf/roles";
import type { State } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { disc, type Drawing } from "@/ui/art/paper";
import { glass, victorHat, victorRed, village } from "@/ui/art/scenes";
import { Confetti } from "@/ui/motion/Confetti";
import { at, enter } from "@/ui/motion/enter";
import { useSound } from "@/ui/motion/sound";
import { Head } from "@/ui/shared/players/Avatar";
import { RoleArt } from "./art";
import { causeName, winnerText } from "./labels";
import { Ready } from "./Ready";
import styles from "./werewolf.module.css";

const moon: Drawing = [["paille", disc(195, 210, 204, 50, 7)]];
const sparks: Drawing = [["vermillon", "M194,16 L200,16 L199,44 L195,44Z M168,22 L174,19 L184,43 L180,45Z M226,22 L220,19 L210,43 L214,45Z"]];

/** Les loups trinquent ; sinon, les gagnants posent devant le village. */
function Party({ wolves, winners }: { wolves: boolean; winners: readonly Player[] }) {
  if (wolves) {
    return (
      <div className={styles.stage}>
        <Art box="0 8 390 330" className={styles.party}>
          <Shapes of={moon} className={enter.disc} />
          {winners.length > 1 && <Shapes of={glass} at="translate(178 140) rotate(-7) scale(1.3)" className={enter.show} style={at(640)} />}
          <Shapes of={glass} at="translate(216 140) rotate(7) scale(1.3)" className={enter.show} style={at(740)} />
          {winners.length > 1 && <Shapes of={victorHat} at="translate(4 92) scale(.92)" className={enter.jump} style={at(300)} />}
          <Shapes of={victorRed} at="translate(222 92) scale(.92)" className={enter.jump} style={at(400)} />
          {winners.length > 1 && <Shapes of={sparks} className={enter.disc} style={at(1000)} />}
          <Shapes of={village} at="translate(0 262)" />
        </Art>
        <div className={styles.names} aria-hidden="true">{winners.map((p, i) => <span key={p.id} className={`paper ${enter.show}`} style={at(1000 + i * 80)}>{p.name}</span>)}</div>
      </div>
    );
  }
  return (
    <div className={styles.stage}>
      <Art box="0 40 390 260" className={styles.party}><Shapes of={moon} className={enter.disc} /><Shapes of={village} at="translate(0 170)" /></Art>
      <div className={styles.stars}>{winners.slice(0, 5).map((p, i) => <div key={p.id} className={`${styles.star} ${enter.jump}`} style={at(250 + i * 90)}><Head player={p} /></div>)}</div>
    </div>
  );
}

type Props = { state: State; player: (id: string) => Player; onReplay: () => void; onSetup: () => void };

export function End({ state, player, onReplay, onSetup }: Props) {
  useSound("victoire", 150);
  const { side, players: winners } = state.winner!;
  const [title, text] = winnerText[side];
  return (
    <>
      <Confetti />
      <section className={styles.finale}>
        <Cut size={4.6} className={enter.left}>{title}</Cut>
        <p>{text}</p>
        <Party wolves={side === "loups" || side === "loup-blanc"} winners={winners.map(player)} />
      </section>
      <ul className={styles.results}>
        {state.players.map((id) => {
          const death = state.deaths.find((d) => d.id === id);
          const won = winners.includes(id);
          return (
            <li key={id} className={`strip ${won ? styles.won : ""}`}>
              <span className={styles.seatArt}><RoleArt role={state.roles[id]} out={!!death} /></span>
              <span>
                <strong>{player(id).name}</strong>{won && <span className="visually-hidden">, gagnant</span>}
                <span className={styles.seatRole}>{roleOf(state.roles[id]).name}{state.lovers.includes(id) && ", en couple"}</span>
              </span>
              <span className={styles.fate}>{death ? <>{death.when}<br />{causeName[death.cause]}</> : "en vie"}</span>
            </li>
          );
        })}
      </ul>
      <Ready dock>
        <button type="button" className="btn btn-wide" onClick={onReplay}>Rejouer avec les mêmes</button>
        <button type="button" className="btn btn-wide btn-text" onClick={onSetup}>Changer les réglages</button>
      </Ready>
    </>
  );
}
