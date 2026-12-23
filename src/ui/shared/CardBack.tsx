import { Art, Shapes } from "@/ui/art/Art";
import type { Drawing } from "@/ui/art/paper";
import { symbol } from "@/ui/art/scenes";
import styles from "./SecretCard.module.css";

const sheet: Drawing = [["rose", "M0,0 L200,0 L200,300 L0,300Z"], ["ombre", "M0,180 L200,112 L200,300 L0,300Z"], ["vermillon", "M0,186 L200,118 L200,300 L0,300Z"]];

/** Dos identique pour toutes les cartes : le logo, dans les deux sens. */
export function CardBack({ label }: { label?: string }) {
  return (
    <span className={styles.back}>
      <Art box="200 300" fit="xMidYMid slice">
        <Shapes of={sheet} />
        <Shapes of={symbol} at="translate(48 18) scale(.52)" />
        <Shapes of={symbol} at="translate(152 282) rotate(180) scale(.52)" />
      </Art>
      {label && <span className={`paper ${styles.label}`}>{label}</span>}
    </span>
  );
}
