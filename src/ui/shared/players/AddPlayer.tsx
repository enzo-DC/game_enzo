"use client";

import { useState } from "react";
import { checkName, type NameProblem, type Player } from "@/lib/players";
import { nameProblemText } from "./nameProblems";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  onAdd: (name: string) => void;
  /** Laisse la vedette à un autre bouton de l'écran. */
  quiet?: boolean;
};

export function AddPlayer({ players, onAdd, quiet = false }: Props) {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<NameProblem | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = checkName(players, name);
    setProblem(found);
    if (found) return;
    onAdd(name);
    setName("");
  }

  return (
    <form onSubmit={submit} className={styles.add} noValidate>
      <label htmlFor="new-player">Nom du joueur</label>
      <div className={styles.addRow}>
        <span className={`paper ${styles.field}`}><input
          id="new-player"
          className={styles.input}
          value={name}
          onChange={(e) => { setName(e.target.value); setProblem(null); }}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          aria-invalid={problem !== null}
          aria-describedby="new-player-problem"
        /></span>
        <button type="submit" className={`btn ${quiet ? "btn-quiet" : ""} ${styles.addButton}`}>Ajouter</button>
      </div>
      <p id="new-player-problem" role="alert" className={styles.problem}>{problem && nameProblemText[problem]}</p>
    </form>
  );
}
