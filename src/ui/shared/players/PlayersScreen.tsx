"use client";

import { useState } from "react";
import { addPlayer, presentPlayers } from "@/lib/players";
import { clearAll } from "@/storage";
import { ConfirmModal } from "../Modal";
import { AddPlayer } from "./AddPlayer";
import { PlayerList } from "./PlayerList";
import { PlayerModal } from "./PlayerModal";
import styles from "./players.module.css";
import { usePlayers } from "./usePlayers";

export function PlayersScreen() {
  const { players, change, failed } = usePlayers();
  const [openId, setOpenId] = useState<string | null>(null);
  const [erasing, setErasing] = useState(false);
  if (!players) return null;
  const opened = players.find((p) => p.id === openId);

  return (
    <>
      {failed && (
        <p role="alert" className={styles.problem}>
          Le téléphone n’a pas pu enregistrer. La liste sera perdue en quittant : vérifie que tu n’es pas en navigation privée.
        </p>
      )}
      <AddPlayer players={players} onAdd={(name) => change((list) => addPlayer(list, name, crypto.randomUUID()))} />
      {players.length === 0 ? (
        <p className={styles.hint}>Ajoute les joueurs dans l’ordre où vous êtes assis, dans le sens des aiguilles d’une montre.</p>
      ) : (
        <>
          <p className={styles.hint}>
            {presentPlayers(players).length} à table, dans le sens des aiguilles d’une montre. Décoche les absents.
          </p>
          <PlayerList players={players} change={change} onOpen={setOpenId} />
          <button type="button" className="btn btn-quiet" onClick={() => setErasing(true)}>Tout effacer</button>
        </>
      )}
      {opened && <PlayerModal key={opened.id} players={players} player={opened} change={change} onClose={() => setOpenId(null)} />}
      {erasing && (
        <ConfirmModal
          title="Tout effacer ?"
          message="Les joueurs, leurs photos, les réglages et les parties en cours seront supprimés de ce téléphone."
          confirmLabel="Tout effacer"
          onCancel={() => setErasing(false)}
          onConfirm={async () => {
            await clearAll().catch(() => {});
            change(() => []);
            setErasing(false);
          }}
        />
      )}
    </>
  );
}
