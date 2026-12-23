"use client";

import { useState } from "react";
import { checkName, type NameProblem, type Player } from "@/lib/players";
import { nameProblemText } from "./nameProblems";
import styles from "./players.module.css";

export function AddPlayer({ players, onAdd }: { players: readonly Player[]; onAdd: (name: string) => void }) {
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
        <input
          id="new-player"
          className={styles.input}
          value={name}
          onChange={(e) => { setName(e.target.value); setProblem(null); }}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          aria-invalid={problem !== null}
          aria-describedby="new-player-problem"
        />
        <button type="submit" className="btn">Ajouter</button>
      </div>
      <p id="new-player-problem" role="alert" className={styles.problem}>{problem && nameProblemText[problem]}</p>
    </form>
  );
}
