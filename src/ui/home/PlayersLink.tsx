"use client";

import Link from "next/link";
import { presentPlayers } from "@/lib/players";
import { usePlayers } from "@/ui/shared/players/usePlayers";

export function PlayersLink() {
  const { players } = usePlayers();
  const count = presentPlayers(players ?? []).length;
  return (
    <Link href="/joueurs" className="btn btn-wide">
      {count === 0 ? "Ajouter les joueurs" : `Joueurs (${count} à table)`}
    </Link>
  );
}
