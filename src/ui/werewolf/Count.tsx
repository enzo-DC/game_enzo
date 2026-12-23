"use client";

import { useState } from "react";
import { canVote, scapegoatOf, tally } from "@/engine/werewolf/day";
import type { State } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import { actionLabel, tieLabel } from "./labels";
import { Ready } from "./Ready";
import styles from "./werewolf.module.css";

type Props = {
  state: State;
  player: (id: string) => Player;
  candidates: readonly string[];
  /** Au second vote, une égalité n'élimine personne. */
  second: boolean;
  onResult: (picked: readonly string[]) => void;
  onCancel: () => void;
};

/** Compte les voix, joueur par joueur. */
export function Count({ state, player, candidates, second, onResult, onCancel }: Props) {
  const [ballots, setBallots] = useState<(string | null)[]>([]);
  const voters = state.alive.filter((id) => canVote(state, id));
  const voter = voters[ballots.length];
  const back = (
    <button type="button" className="btn btn-wide btn-quiet" onClick={() => (ballots.length ? setBallots(ballots.slice(0, -1)) : onCancel())}>
      {ballots.length ? "Corriger la voix précédente" : "Ne pas compter les voix"}
    </button>
  );

  if (voter) {
    const cast = (id: string | null) => setBallots([...ballots, id]);
    return (
      <Ready key={voter}>
        <h2 className={styles.say}>{player(voter).name} vote contre…</h2>
        <p className={styles.note}>
          Voix {ballots.length + 1} sur {voters.length}.{voter === state.captain && " C’est le Capitaine : sa voix compte double."}
        </p>
        <div className={styles.targets} role="group" aria-label="Joueurs">
          {candidates.filter((id) => id !== voter).map(player).map((p) => (
            <button key={p.id} type="button" className={styles.target} onClick={() => cast(p.id)}><Avatar player={p} /><span>{p.name}</span></button>
          ))}
        </div>
        <button type="button" className="btn btn-wide btn-quiet" onClick={() => cast(null)}>Ne vote pas</button>
        {back}
      </Ready>
    );
  }

  const votes = Object.fromEntries(voters.flatMap((id, i) => (ballots[i] ? [[id, ballots[i]]] : [])));
  const { counts, top } = tally(state, votes);
  const ranking = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <h2 className={styles.say}>Résultat du vote</h2>
      {state.raven && <p className={styles.note}>Le Corbeau ajoute deux voix contre {player(state.raven).name}.</p>}
      <ul className={styles.results}>
        {ranking.map(([id, n]) => (
          <li key={id} className={top.includes(id) ? styles.won : undefined}>
            <Avatar player={player(id)} /><span>{player(id).name}</span><span>{n} voix</span>
          </li>
        ))}
      </ul>
      <Ready dock key="resultat">
        {back}
        <button type="button" className="btn btn-wide" onClick={() => onResult(top)}>
          {top.length === 1 ? actionLabel("vote", player(top[0]).name) : top.length === 0 || second ? "Personne ne meurt" : tieLabel(scapegoatOf(state) !== undefined)}
        </button>
      </Ready>
    </>
  );
}
