import type { Player } from "@/lib/players";
import styles from "./Avatar.module.css";

export function Avatar({ player, large = false }: { player: Pick<Player, "name" | "photo">; large?: boolean }) {
  return (
    <span className={`${styles.avatar} ${large ? styles.large : ""}`} aria-hidden="true">
      {/* Photo locale en data URL : next/image n'apporterait rien. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {player.photo ? <img src={player.photo} alt="" draggable={false} /> : [...player.name][0]?.toLocaleUpperCase("fr")}
    </span>
  );
}
