"use client";

import { useMemo, useState } from "react";
import type { WolfEvent } from "@/engine/werewolf/game";
import { journal } from "@/engine/werewolf/journal";
import { roleOf } from "@/engine/werewolf/roles";
import type { RoleId, State } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Modal } from "@/ui/shared/Modal";
import { RoleArt } from "./art";
import { entryLabel, list, optionLabel, statuses } from "./labels";
import styles from "./werewolf.module.css";

type Props = {
  state: State;
  events: readonly WolfEvent[];
  player: (id: string) => Player;
  onSend: (event: WolfEvent) => void;
  onReview: (id: string) => void;
  onClose: () => void;
};

/** Tout ce que sait le narrateur, dans l'ordre de la table. */
export function TableView({ state, events, player, onSend, onReview, onClose }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const entries = useMemo(() => journal(events), [events]);
  const moments = [...new Set(entries.map((e) => e.when))].reverse();
  const nameOf = (key: string, id: string) => (key === "voleur" ? roleOf(id as RoleId).name : key === "fin-anticipee" ? optionLabel[id] : player(id).name);
  const isAlive = (id: string) => state.alive.includes(id);
  function correct(event: WolfEvent) {
    onSend(event);
    setOpen(null);
  }

  return (
    <>
      <p>{state.alive.length} en vie sur {state.players.length}. Touche un joueur pour corriger une erreur ou revoir sa carte.</p>
      <ul className={styles.table}>
        {state.players.map((id) => (
          <li key={id}>
            <button type="button" className={`${styles.seat} ${isAlive(id) ? "" : styles.out}`} onClick={() => setOpen(id)}>
              <span className={styles.seatArt}><RoleArt role={state.roles[id]} /></span>
              <span>
                <strong>{player(id).name}</strong>
                <span className={styles.seatRole}>{[...(isAlive(id) ? [] : ["Mort"]), roleOf(state.roles[id]).name, ...statuses(state, id)].join(", ")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {moments.length > 0 && (
        <section className={styles.block}>
          <h2>Ce qui s’est passé</h2>
          {moments.map((when) => (
            <div key={when}>
              <h3 className={styles.moment}>{when}</h3>
              <ul className={styles.journal}>
                {entries.filter((e) => e.when === when).map((e, i) => (
                  <li key={i}>{entryLabel(e.key)} : {e.picked.length ? list(e.picked.map((id) => nameOf(e.key, id))) : "personne"}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <div className={styles.dock}>
        <button type="button" className="btn btn-wide" onClick={onClose}>Revenir à la partie</button>
      </div>
      {open && (
        <Modal title={player(open).name} onClose={() => setOpen(null)}>
          <p>{[roleOf(state.roles[open]).name, ...statuses(state, open)].join(", ")}</p>
          <button type="button" className="btn btn-wide" onClick={() => setOpen(null)}>Fermer</button>
          <button type="button" className="btn btn-wide btn-quiet" onClick={() => onReview(open)}>Revoir sa carte</button>
          {isAlive(open) && (
            <button type="button" className="btn btn-wide btn-quiet" onClick={() => correct({ type: "captain", id: state.captain === open ? null : open })}>
              {state.captain === open ? "Retirer le rôle de Capitaine" : "Nommer Capitaine"}
            </button>
          )}
          <button type="button" className="btn btn-wide btn-danger" onClick={() => correct({ type: "correct", id: open, alive: !isAlive(open) })}>
            {isAlive(open) ? "Marquer comme mort" : "Remettre en vie"}
          </button>
        </Modal>
      )}
    </>
  );
}
