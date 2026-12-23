"use client";

import { useState } from "react";
import type { State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import styles from "./undercover.module.css";

type Props = {
  state: State;
  player: (id: string) => Player;
  onOut: (id: string) => void;
  onNobody: () => void;
  onReview: () => void;
};

/** Ordre de parole, puis vote à main levée. */
export function Vote({ state, player, onOut, onNobody, onReview }: Props) {
  const [voting, setVoting] = useState(false);
  const [target, setTarget] = useState<string | null>(null);

  if (!voting) {
    const [first, ...others] = state.order.map(player);
    return (
      <>
        <section className={styles.first}>
          <Avatar player={first} large />
          <h2>{first.name} commence</h2>
          <p>{state.direction === 1 ? "Puis dans le sens des aiguilles d’une montre." : "Puis dans le sens inverse des aiguilles d’une montre."}</p>
        </section>
        <ol className={styles.order} start={2}>
          {others.map((p) => <li key={p.id}><Avatar player={p} /><span>{p.name}</span></li>)}
        </ol>
        <p>Chacun donne un indice sur son mot, sans le dire.</p>
        <div className={styles.dock}>
          <button type="button" className="btn btn-wide" onClick={() => setVoting(true)}>Passer au vote</button>
        </div>
        <button type="button" className="btn btn-wide btn-quiet" onClick={onReview}>Revoir une carte</button>
      </>
    );
  }

  return (
    <>
      <h2>Qui quitte la partie ?</h2>
      <p>Votez à main levée, puis touche le joueur désigné. En cas d’égalité, revotez.</p>
      <div className={styles.targets} role="group" aria-label="Joueurs">
        {state.alive.map(player).map((p) => (
          <button key={p.id} type="button" className={styles.target} aria-pressed={target === p.id} onClick={() => setTarget(p.id)}>
            <Avatar player={p} /><span>{p.name}</span>
          </button>
        ))}
      </div>
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" disabled={!target} onClick={() => target && onOut(target)}>
          {target ? `Éliminer ${player(target).name}` : "Choisis un joueur"}
        </button>
      </div>
      <div className={styles.block}>
        <button type="button" className="btn btn-wide btn-quiet" onClick={onNobody}>Personne ne sort</button>
        <button type="button" className="btn btn-wide btn-quiet" onClick={() => setVoting(false)}>Revenir aux indices</button>
      </div>
    </>
  );
}
