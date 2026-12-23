import type { Player } from "@/lib/players";
import { fit } from "@/ui/art/fit";
import { Avatar } from "./Avatar";
import styles from "./PlayerTile.module.css";

type Props = {
  player: Player;
  /** Absent quand toucher la tuile agit aussitôt. */
  picked?: boolean;
  /** Une fois choisie, la tuile est mordue : pour les loups. */
  prey?: boolean;
  onPick: () => void;
};

/** Joueur à toucher : son portrait, son nom sur un papier. Choisi, il se penche et change de papier. */
export function PlayerTile({ player, picked, prey = false, onPick }: Props) {
  return (
    <button type="button" className={styles.tile} aria-pressed={picked} data-prey={prey || undefined} onClick={onPick}>
      <Avatar player={player} />
      <span className={styles.name} style={fit(player.name)}>{player.name}</span>
    </button>
  );
}
