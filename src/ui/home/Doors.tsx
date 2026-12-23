import Link from "next/link";
import { Art, Shapes } from "@/ui/art/Art";
import { disc, type Drawing } from "@/ui/art/paper";
import { howl, spy } from "@/ui/art/scenes";
import { Wordmark } from "@/ui/art/Wordmark";
import { at, enter } from "@/ui/motion/enter";
import styles from "./Doors.module.css";

const moon: Drawing = [["paille", disc(112, 128, 92, 40, 5)]];
const ground: Drawing = [["encre", "M0,170 L150,160 L390,168 L390,400 L0,400Z"]];

/** Les deux affiches de l'accueil : l'espion et le loup. */
export function Doors() {
  return (
    <nav className={styles.hall} aria-label="Choix du jeu">
      <Link href="/undercover" className={`${styles.door} ${styles.spy} ${enter.left}`} style={at(80)}>
        <Art box="390 290" fit="xMidYMin slice" className={styles.scene}><Shapes of={spy} at="translate(98 2) scale(.72)" className={enter.jump} style={at(400)} /></Art>
        <span className="visually-hidden">Undercover</span>
        <Wordmark text="UNDERCOVER" seed={2} ink="blanc" play={480} className={styles.name} />
        <span className={styles.pitch}><span className="paper">Démasque l’intrus</span></span>
      </Link>
      <Link href="/loup-garou" className={`${styles.door} ${styles.wolf} ${enter.right}`} style={at(240)}>
        <Art box="390 290" fit="xMidYMax slice" className={styles.scene}>
          <Shapes of={moon} />
          <Shapes of={ground} />
          <Shapes of={howl} at="translate(100 34) scale(.76)" className={enter.jump} style={at(560)} />
        </Art>
        <span className="visually-hidden">Loup-Garou</span>
        <Wordmark text="LOUP-GAROU" seed={8} ink="paille" play={680} className={styles.name} />
        <span className={styles.pitch}><span className="paper">Survis à la nuit</span></span>
      </Link>
    </nav>
  );
}
