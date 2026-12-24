"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { withFaces, type Player } from "@/lib/players";
import { loadPlayers, requestPersistence, savePlayers } from "@/storage";

export type Roster = ReturnType<typeof usePlayers>;

/** `players` vaut `null` tant que la lecture n'est pas finie. */
export function usePlayers() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef<Player[]>([]);

  useEffect(() => {
    let active = true;
    loadPlayers()
      .catch(() => {
        if (active) setFailed(true);
        return [];
      })
      .then((loaded) => {
        if (!active) return;
        latest.current = withFaces(loaded);
        setPlayers(latest.current);
      });
    return () => {
      active = false;
    };
  }, []);

  /** Part toujours de la dernière liste, même si deux changements se suivent de près. */
  const change = useCallback((edit: (players: Player[]) => Player[]) => {
    const next = edit(latest.current);
    latest.current = next;
    setPlayers(next);
    savePlayers(next).then(
      () => {
        setFailed(false);
        void requestPersistence();
      },
      () => setFailed(true),
    );
  }, []);

  return { players, change, failed };
}
