import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { faces } from "@/ui/art/faces";
import { Halves } from "@/ui/art/Halves";
import styles from "./Avatar.module.css";

type Props = {
  player: Pick<Player, "name" | "photo" | "face">;
  /** Grand portrait, pour un écran consacré à ce joueur. */
  large?: boolean;
  /** Ce joueur a quitté la partie. */
  out?: boolean;
  /** Il vient de la quitter : on voit le coup de ciseaux. */
  snip?: boolean;
};

/** Une ancienne partie sauvegardée n'a pas de tête : on en déduit une du nom, toujours la même. */
export const faceOf = ({ face, name }: Pick<Player, "name" | "face">) =>
  faces[(face ?? [...name].reduce((sum, c) => sum + c.codePointAt(0)!, 0)) % faces.length];

/** Photo ou tête dessinée, sur sa feuille de couleur. Décoratif : le nom est toujours écrit à côté. */
export function Avatar({ player, large = false, out = false, snip }: Props) {
  const { field, shapes } = faceOf(player);
  const sheet = (
    <span className={styles.sheet} style={{ background: `var(--${field})` }} data-field={player.photo ? undefined : field}>
      {/* Photo locale en data URL : next/image n'apporterait rien. */}
      {player.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={player.photo} alt="" draggable={false} />
      ) : (
        <Art box="100 110" fit="xMidYMin slice"><Shapes of={shapes} /></Art>
      )}
    </span>
  );
  return (
    <span className={`${styles.avatar} ${large ? styles.large : ""}`} aria-hidden="true">
      {out ? <Halves snip={snip}>{sheet}</Halves> : sheet}
    </span>
  );
}

/** Tête seule, sans feuille : dans une bande déjà de sa couleur. */
export function Head({ player, className }: { player: Props["player"]; className?: string }) {
  if (player.photo) return <span className={className} aria-hidden="true"><Avatar player={player} /></span>;
  return <Art box="100 110" className={className}><Shapes of={faceOf(player).shapes} /></Art>;
}
