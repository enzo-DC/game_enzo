"use client";

import { useEffect, useState } from "react";
import { loadGame, type GameId } from "@/storage";

/** Les règles ne se chargent que s'il y a une sauvegarde à lire. */
const ongoing: Record<GameId, (events: never) => Promise<boolean>> = {
  undercover: async (events) => (await import("@/engine/undercover/game")).replay(events).phase !== "end",
  "loup-garou": async (events) => (await import("@/engine/werewolf/game")).replay(events).stage !== "fin",
};

/** Accroche de l'affiche, remplacée quand une partie attend. */
export function Pitch({ game, children }: { game: GameId; children: string }) {
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    let active = true;
    loadGame(game)
      .then((saved) => (saved ? ongoing[game]((saved as { events: never }).events) : false))
      // Sauvegarde illisible : le jeu aussi la compte pour rien.
      .catch(() => false)
      .then((found) => active && setWaiting(found));
    return () => {
      active = false;
    };
  }, [game]);

  return <span className="paper" data-waiting={waiting || undefined}>{waiting ? "Partie en cours" : children}</span>;
}
