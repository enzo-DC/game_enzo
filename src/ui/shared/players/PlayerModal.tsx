"use client";

import { useState } from "react";
import { checkName, movePlayer, removePlayer, renamePlayer, setFace, type NameProblem, type Player } from "@/lib/players";
import { Modal } from "../Modal";
import { Avatar } from "./Avatar";
import { FacePicker } from "./FacePicker";
import { nameProblemText } from "./nameProblems";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  player: Player;
  change: (edit: (players: Player[]) => Player[]) => void;
  onClose: () => void;
};

export function PlayerModal({ players, player, change, onClose }: Props) {
  const { id, face } = player;
  const [name, setName] = useState(player.name);
  const [problem, setProblem] = useState<NameProblem | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const place = players.findIndex((p) => p.id === id);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const found = checkName(players, name, id);
    setProblem(found);
    if (found) return;
    change((list) => renamePlayer(list, id, name));
    onClose();
  }

  return (
    <Modal title={player.name} onClose={onClose}>
      {choosing ? (
        <FacePicker players={players} except={id} value={face} onPick={(picked) => { change((list) => setFace(list, id, picked)); setChoosing(false); }} />
      ) : (
        <div className={styles.portrait}>
          <Avatar player={player} large />
          <button type="button" className="btn btn-quiet" onClick={() => setChoosing(true)}>Changer d’avatar</button>
        </div>
      )}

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
