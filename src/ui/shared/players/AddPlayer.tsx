"use client";

import { useState } from "react";
import { checkName, freeFace, type NameProblem, type Player } from "@/lib/players";
import { Icon } from "@/ui/art/Icon";
import { Modal } from "../Modal";
import { Avatar } from "./Avatar";
import { FacePicker } from "./FacePicker";
import { nameProblemText } from "./nameProblems";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  onAdd: (name: string, face: number) => void;
  /** Laisse la vedette à un autre bouton de l'écran. */
  quiet?: boolean;
};

export function AddPlayer({ players, onAdd, quiet = false }: Props) {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<NameProblem | null>(null);
  /** Tête choisie à la main ; sinon, la première encore libre. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [choosing, setChoosing] = useState(false);
  const face = chosen ?? freeFace(players);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = checkName(players, name);
    setProblem(found);
    if (found) return;
    onAdd(name, face);
    setName("");
    setChosen(null);
  }

  return (
    <>
    <form onSubmit={submit} className={styles.add} noValidate>
      <label htmlFor="new-player">Nom du joueur</label>
      <div className={styles.addRow}>
        <button type="button" className={styles.faceButton} aria-label="Choisir son avatar" onClick={() => setChoosing(true)}>
          <Avatar player={{ name, face }} />
          <Icon name="crayon" size={18} />
        </button>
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
    {choosing && (
      <Modal title="Choisis ton avatar" onClose={() => setChoosing(false)}>
        <FacePicker players={players} value={face} onPick={(picked) => { setChosen(picked); setChoosing(false); }} />
        <button type="button" className="btn btn-wide btn-quiet" onClick={() => setChoosing(false)}>Garder celui-ci</button>
      </Modal>
    )}
    </>
  );
}
