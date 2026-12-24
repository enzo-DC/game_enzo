"use client";

import { useState } from "react";
import type { State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { fit } from "@/ui/art/fit";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { hand } from "@/ui/art/scenes";
import { Avatar, Head } from "@/ui/shared/players/Avatar";
import { Countdown } from "@/ui/shared/Countdown";
import { PlayerTile } from "@/ui/shared/players/PlayerTile";
import styles from "./undercover.module.css";

type Props = {
  state: State;
  player: (id: string) => Player;
  /** Le vote a commencé. Sinon : tour des indices. */
  voting: boolean;
  onVote: () => void;
  onOut: (id: string) => void;
  onNobody: () => void;
  onReview: () => void;
};

/** Ordre de parole, puis vote à main levée. */
export function Vote({ state, player, voting, onVote, onOut, onNobody, onReview }: Props) {
  const [target, setTarget] = useState<string | null>(null);

  if (!voting) {
    const [first, ...others] = state.order.map(player);
    return (
      <>
        <p className={styles.lead}>Chacun donne un indice sur son mot, sans le dire.</p>
        <section className={`strip ${styles.first}`}>
          <div>
            <Cut size={2.9}>{`${first.name} commence`}</Cut>
            <p>{state.direction === 1 ? "Puis dans le sens des aiguilles d’une montre." : "Puis dans le sens inverse des aiguilles d’une montre."}</p>
          </div>
          <Head player={first} />
        </section>
        <ol className={styles.order}>
          {others.map((p) => <li key={p.id}><Avatar player={p} /><span style={fit(p.name)}>{p.name}</span></li>)}
        </ol>
        <div className={styles.dock}>
          <button type="button" className="btn btn-wide" onClick={onVote}>Passer au vote</button>
          <button type="button" className="btn btn-wide btn-text" onClick={onReview}>Revoir une carte</button>
        </div>
      </>
    );
  }

  return (
    <>
      <section className={styles.ask}>
        <Cut size={2.1}>{"Qui quitte la partie\u00a0?"}</Cut>
        <p>{"Votez à main levée. Égalité\u00a0? Revotez."}</p>
        <Art box="-16 -30 330 220" className={styles.hand}><Shapes of={hand} at="translate(0 118) rotate(-24) scale(.88)" /></Art>
      </section>
      <Countdown minutes={[1, 2, 3]} compact />
      <div className={styles.targets} role="group" aria-label="Joueurs">
        {state.alive.map(player).map((p) => (
          <PlayerTile key={p.id} player={p} picked={target === p.id} onPick={() => setTarget(p.id)} />
        ))}
      </div>
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" disabled={!target} onClick={() => target && onOut(target)}>
          {target ? `Éliminer ${player(target).name}` : "Choisis un joueur"}
        </button>
        <button type="button" className="btn btn-wide btn-text" onClick={onNobody}>Personne ne sort</button>
      </div>
    </>
  );
}
