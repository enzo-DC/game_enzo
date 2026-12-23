"use client";

import { useRef, useState } from "react";
import { photoToSquare } from "@/lib/photo";
import { checkName, movePlayer, nextFace, removePlayer, renamePlayer, setPhoto, type NameProblem, type Player } from "@/lib/players";
import { Modal } from "../Modal";
import { Avatar } from "./Avatar";
import { nameProblemText } from "./nameProblems";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  player: Player;
  change: (edit: (players: Player[]) => Player[]) => void;
  onClose: () => void;
};

export function PlayerModal({ players, player, change, onClose }: Props) {
  const { id } = player;
  const [name, setName] = useState(player.name);
  const [problem, setProblem] = useState<NameProblem | null>(null);
  const [photoProblem, setPhotoProblem] = useState(false);
  const [removing, setRemoving] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const place = players.findIndex((p) => p.id === id);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const found = checkName(players, name, id);
    setProblem(found);
    if (found) return;
    change((list) => renamePlayer(list, id, name));
    onClose();
  }

  async function takePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    try {
      const photo = await photoToSquare(picked);
      setPhotoProblem(false);
      change((list) => setPhoto(list, id, photo));
    } catch {
      setPhotoProblem(true);
    }
  }

  return (
    <Modal title={player.name} onClose={onClose}>
      <div className={styles.photo}>
        <Avatar player={player} large />
        <div className={styles.photoActions}>
          <input ref={file} type="file" accept="image/*" capture="user" hidden onChange={takePhoto} data-testid="photo-input" />
          <button type="button" className="btn btn-quiet" onClick={() => file.current?.click()}>
            {player.photo ? "Refaire" : "Prendre en photo"}
          </button>
          {player.photo ? (
            <button type="button" className="btn btn-quiet" onClick={() => change((list) => setPhoto(list, id, undefined))}>Enlever</button>
          ) : (
            <button type="button" className="btn btn-quiet" onClick={() => change((list) => nextFace(list, id))}>Autre tête</button>
          )}
        </div>
      </div>
      {photoProblem && <p role="alert" className={styles.problem}>Cette photo est illisible. Reprends-en une.</p>}

      <form onSubmit={save} className={styles.add} noValidate>
        <label htmlFor="player-name">Nom</label>
        <span className={`paper ${styles.field}`}><input
          id="player-name"
          className={styles.input}
          value={name}
          onChange={(e) => { setName(e.target.value); setProblem(null); }}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          aria-invalid={problem !== null}
          aria-describedby="player-name-problem"
        /></span>
        <p id="player-name-problem" role="alert" className={styles.problem}>{problem && nameProblemText[problem]}</p>
        <p aria-live="polite">Place {place + 1} sur {players.length}</p>
        <div className={styles.pair}>
          <button type="button" className="btn btn-quiet" disabled={place === 0} onClick={() => change((list) => movePlayer(list, id, place - 1))}>
            Monter
          </button>
          <button type="button" className="btn btn-quiet" disabled={place === players.length - 1} onClick={() => change((list) => movePlayer(list, id, place + 1))}>
            Descendre
          </button>
        </div>
        <button type="submit" className="btn btn-wide">Enregistrer</button>
      </form>
      <button
        type="button"
        className="btn btn-wide btn-danger"
        onClick={() => {
          if (!removing) return setRemoving(true);
          change((list) => removePlayer(list, id));
          onClose();
        }}
      >
        {removing ? `Oui, supprimer ${player.name}` : "Supprimer"}
      </button>
    </Modal>
  );
}
