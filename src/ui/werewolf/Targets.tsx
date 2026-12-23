import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import styles from "./werewolf.module.css";

type Props = { players: readonly Player[]; picked: readonly string[]; max: number; onChange: (picked: string[]) => void };

/** Un seul choix : toucher un autre joueur remplace le premier. */
export function Targets({ players, picked, max, onChange }: Props) {
  function toggle(id: string) {
    if (picked.includes(id)) onChange(picked.filter((p) => p !== id));
    else if (max === 1) onChange([id]);
    else if (picked.length < max) onChange([...picked, id]);
  }
  return (
    <div className={styles.targets} role="group" aria-label="Joueurs">
      {players.map((p) => (
        <button key={p.id} type="button" className={styles.target} aria-pressed={picked.includes(p.id)} onClick={() => toggle(p.id)}>
          <Avatar player={p} /><span>{p.name}</span>
        </button>
      ))}
    </div>
  );
}
