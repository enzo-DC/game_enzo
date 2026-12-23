"use client";

import Link from "next/link";
import { presentPlayers } from "@/lib/players";
import { Icon } from "@/ui/art/Icon";
import { Head } from "@/ui/shared/players/Avatar";
import { usePlayers } from "@/ui/shared/players/usePlayers";
import styles from "./PlayersLink.module.css";

const SHOWN = 6;

export function PlayersLink() {
  const { players } = usePlayers();
  const present = presentPlayers(players ?? []);
  return (
    <Link href="/joueurs" className={styles.link}>
      <span>{present.length === 0 ? "Ajouter les joueurs" : `Joueurs (${present.length} à table)`}</span>
      {present.length > 0 ? (
        <span className={styles.crowd}>{present.slice(0, SHOWN).map((p) => <Head key={p.id} player={p} className={styles.head} />)}</span>
      ) : (
        <Icon name="suite" />
      )}
    </Link>
  );
}
