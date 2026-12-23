"use client";

import { useState } from "react";
import { addPlayer, presentPlayers } from "@/lib/players";
import { clearAll } from "@/storage";
import { ConfirmModal } from "../Modal";
import { AddPlayer } from "./AddPlayer";
import { PlayerList } from "./PlayerList";
import { PlayerModal } from "./PlayerModal";
import styles from "./players.module.css";
import type { Roster } from "./usePlayers";

type Props = {
  roster: Roster;
  /** Quand la liste sert à lancer un jeu : dit combien il manque de joueurs, puis propose de continuer. */
  game?: { min: number; max: number; note?: string; onDone: () => void };
};

export function PlayersScreen({ roster, game }: Props) {
  const { players, change, failed } = roster;
  const [openId, setOpenId] = useState<string | null>(null);
  const [erasing, setErasing] = useState(false);
  if (!players) return null;
  const opened = players.find((p) => p.id === openId);
  const present = presentPlayers(players).length;
  const ready = game !== undefined && present >= game.min && present <= game.max;

  return (
    <>
      {failed && (
        <p role="alert" className={styles.problem}>
          Le téléphone n’a pas pu enregistrer. La liste sera perdue en quittant : vérifie que tu n’es pas en navigation privée.
        </p>
      )}
      {game && (
        // En haut : en bas, le clavier le cacherait pendant la saisie.
        <div className={styles.status}>
          {ready ? (
            <button type="button" className="btn btn-wide" onClick={game.onDone}>Continuer avec {present} joueurs</button>
          ) : present > game.max ? (
            <p role="alert">Décoche des joueurs : {game.max} maximum.</p>
          ) : (
            <p role="status">{present ? `Encore ${game.min - present} ${game.min - present > 1 ? "joueurs" : "joueur"} pour commencer.` : `Qui joue ? Il faut au moins ${game.min} joueurs.`}</p>
          )}
        </div>
      )}
      <AddPlayer players={players} quiet={ready} onAdd={(name) => change((list) => addPlayer(list, name, crypto.randomUUID()))} />
      {game?.note && <p className={styles.hint}>{game.note}</p>}
      {players.length === 0 ? (
        <p className={styles.hint}>Ajoute les joueurs dans l’ordre où vous êtes assis, dans le sens des aiguilles d’une montre.</p>
      ) : (
        <>
          <p className={styles.hint}>
            {present} à table, dans le sens des aiguilles d’une montre. Décoche les absents.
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
