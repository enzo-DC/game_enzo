"use client";

import { useState } from "react";
import type { Player } from "@/lib/players";
import { ConfirmModal } from "./Modal";

type Props = { players: readonly Player[]; onResume: () => void; onAbandon: () => void };

/** Une partie attend : la reprendre, ou l'effacer après confirmation. */
export function Resume({ players, onResume, onAbandon }: Props) {
  const [leaving, setLeaving] = useState(false);
  return (
    <>
      <p>Une partie est en cours avec {players.map((p) => p.name).join(", ")}.</p>
      <button type="button" className="btn btn-wide" onClick={onResume}>Reprendre la partie</button>
      <button type="button" className="btn btn-wide btn-quiet" onClick={() => setLeaving(true)}>Commencer une autre partie</button>
      {leaving && (
        <ConfirmModal
          title="Effacer la partie en cours ?"
          message="Tu ne pourras plus la reprendre."
          confirmLabel="Effacer et recommencer"
          onCancel={() => setLeaving(false)}
          onConfirm={onAbandon}
        />
      )}
    </>
  );
}
