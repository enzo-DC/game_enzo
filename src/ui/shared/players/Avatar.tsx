import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { faces } from "@/ui/art/faces";
import { Halves } from "@/ui/art/Halves";
import { withMood, type Mood } from "@/ui/art/moods";
import styles from "./Avatar.module.css";

type Props = {
  player: Pick<Player, "name" | "face">;
  /** Grand portrait, pour un écran consacré à ce joueur. */
  large?: boolean;
  /** Ce joueur a quitté la partie : son portrait est coupé. */
  out?: boolean;
  /** Ce qui se lit sur son visage. Absent : sa tête de tous les jours. */
  mood?: Mood;
};

/** Une ancienne partie sauvegardée n'a pas de tête : on en déduit une du nom, toujours la même. */
const faceNumber = ({ face, name }: Props["player"]) => (face ?? [...name].reduce((sum, c) => sum + c.codePointAt(0)!, 0)) % faces.length;

export const faceOf = (player: Props["player"]) => faces[faceNumber(player)];

/** Tête dessinée, sur sa feuille de couleur. Décoratif : le nom est toujours écrit à côté. */
export function Avatar({ player, large = false, out = false, mood }: Props) {
  const { field, shapes } = faceOf(player);
  const sheet = (
    <span className={styles.sheet} style={{ background: `var(--${field})` }} data-field={field} data-mood={mood}>
      <Art box="100 110" fit="xMidYMin slice"><Shapes of={mood ? withMood(faceNumber(player), mood) : shapes} /></Art>
    </span>
  );
  return (
    <span className={`${styles.avatar} ${large ? styles.large : ""}`} aria-hidden="true">
      {out ? <Halves>{sheet}</Halves> : sheet}
    </span>
  );
}

/** Tête seule, sans feuille : dans une bande déjà de sa couleur. */
export function Head({ player, className }: { player: Props["player"]; className?: string }) {
  return <Art box="100 110" className={className}><Shapes of={faceOf(player).shapes} /></Art>;
}
