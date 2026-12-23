import type { Player } from "@/lib/players";
import { PlayerTile } from "@/ui/shared/players/PlayerTile";
import styles from "./werewolf.module.css";

type Props = { players: readonly Player[]; picked: readonly string[]; max: number; /** Les loups mordent leur choix. */ prey?: boolean; onChange: (picked: string[]) => void };

/** Un seul choix : toucher un autre joueur remplace le premier. */
export function Targets({ players, picked, max, prey, onChange }: Props) {
  function toggle(id: string) {
    if (picked.includes(id)) onChange(picked.filter((p) => p !== id));
    else if (max === 1) onChange([id]);
    else if (picked.length < max) onChange([...picked, id]);
  }
  return (
    <div className={styles.targets} role="group" aria-label="Joueurs">
      {players.map((p) => (
        <PlayerTile key={p.id} player={p} picked={picked.includes(p.id)} prey={prey} onPick={() => toggle(p.id)} />
      ))}
    </div>
  );
}
