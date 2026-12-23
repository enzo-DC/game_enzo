"use client";

import { useCallback, useEffect, useState } from "react";
import { clearGame, loadGame, saveGame, type GameId } from "@/storage";

/** Partie en cours, sauvegardée à chaque changement. `read` : fonction stable, `null` si la sauvegarde est illisible. */
export function useSavedGame<T>(id: GameId, read: (saved: unknown) => T | null) {
  const [game, setGame] = useState<T | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    let active = true;
    loadGame(id)
      .catch(() => undefined)
      .then((saved) => {
        if (!active) return;
        setGame(read(saved));
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [id, read]);

  const store = useCallback((next: T) => {
    setGame(next);
    saveGame(id, next).then(() => setUnsaved(false), () => setUnsaved(true));
  }, [id]);

  const abandon = useCallback(() => {
    setGame(null);
    void clearGame(id).catch(() => {});
  }, [id]);

  return { game, loaded, unsaved, store, abandon };
}
