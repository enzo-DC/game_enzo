"use client";

import { PlayersScreen } from "./PlayersScreen";
import { usePlayers } from "./usePlayers";

/** Liste des joueurs ouverte depuis l'accueil, hors d'un jeu. */
export function PlayersPage() {
  return <PlayersScreen roster={usePlayers()} />;
}
