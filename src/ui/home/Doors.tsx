import Link from "next/link";
import { Art, Shapes } from "@/ui/art/Art";
import { disc, type Drawing } from "@/ui/art/paper";
import { howl, spy } from "@/ui/art/scenes";
import { Wordmark } from "@/ui/art/Wordmark";
import { at, enter } from "@/ui/motion/enter";
import styles from "./Doors.module.css";
import { Pitch } from "./Pitch";

const moon: Drawing = [["paille", disc(112, 128, 92, 40, 5)]];
const ground: Drawing = [["encre", "M0,170 L150,160 L390,168 L390,400 L0,400Z"]];
const halo: Drawing = [["prune", disc(112, 128, 122, 30, 9)]];
const cloud: Drawing = [["prune", "M0,30 L14,14 L40,10 L58,0 L92,6 L104,18 L138,20 L150,32 L120,40 L30,42Z"]];
const bat: Drawing = [["encre", "M0,0 L5,-7 L8,-1 L12,-7 L17,0 L30,-10 L50,-6 L42,2 L34,3 L26,10 L17,7 L8.5,16 L0,7 L-9,10 L-17,3 L-25,2 L-33,-6 L-13,-10Z"]];
const lights: readonly string[] = ["M236,34 L240,44 L250,47 L240,51 L236,61 L232,51 L222,47 L232,44Z", "M318,70 L321,78 L329,81 L321,84 L318,92 L315,84 L307,81 L315,78Z", "M356,22 L359,30 L367,33 L359,36 L356,44 L353,36 L345,33 L353,30Z", "M20,24 L23,32 L31,35 L23,38 L20,46 L17,38 L9,35 L17,32Z"];

/** L'espion en morceaux : le corps, les pupilles, puis le chapeau. */
const isPupil = (_: unknown, i: number) => i === 5 || i === 7;
const body = spy.slice(0, 12).filter((shape, i) => !isPupil(shape, i));
const pupils = spy.filter(isPupil);
const hat = spy.slice(12);
/** Le loup : la tête bouge, le corps reste. */
const [torso, head, chest] = howl;

/** Décor qui tourne en boucle, même quand on revient à l'accueil. */
const Loop = ({ name, turn = 0, children }: { name: string; turn?: number; children: React.ReactNode }) => (
  <g data-loop className={styles[name]} style={{ "--turn": turn } as React.CSSProperties}>{children}</g>
);

/** Les deux affiches de l'accueil : l'espion et le loup. */
export function Doors() {
  return (
    <nav className={styles.hall} aria-label="Choix du jeu">
      <Link href="/undercover" className={`${styles.door} ${styles.spy} ${enter.left}`} style={at(80)}>
        <Art box="390 290" fit="xMidYMin slice" className={styles.scene}>
          <Loop name="sweep"><path fill="var(--corail)" d="M-60,-40 L-30,-60 L250,330 L60,360Z" /></Loop>
          <g transform="translate(98 2) scale(.72)">
            <g className={enter.jump} style={at(400)}>
              <Shapes of={body} />
              <Loop name="glance"><Shapes of={pupils} /></Loop>
              <Loop name="tip"><Shapes of={hat} /></Loop>
            </g>
          </g>
        </Art>
        <span className="visually-hidden">Undercover</span>
        <Wordmark text="UNDERCOVER" seed={2} ink="blanc" play={480} className={styles.name} />
        <span className={styles.pitch}><Pitch game="undercover">Démasque l’intrus</Pitch></span>
      </Link>
      <Link href="/loup-garou" className={`${styles.door} ${styles.wolf} ${enter.right}`} style={at(240)}>
        <Art box="390 290" fit="xMidYMax slice" className={styles.scene}>
          {lights.map((d, i) => <Loop key={d} name="twinkle" turn={i}><path fill="var(--blanc)" d={d} /></Loop>)}
          <Loop name="halo"><Shapes of={halo} /></Loop>
          <Shapes of={moon} />
          <Loop name="drift"><Shapes of={cloud} at="translate(0 96)" /></Loop>
          <Loop name="drift" turn={1}><Shapes of={cloud} at="translate(0 40) scale(.7)" /></Loop>
          {[0, 1].map((i) => (
            <Loop key={i} name="fly" turn={i}><g transform={`translate(0 ${54 + i * 34}) scale(${0.62 - i * 0.16})`}><Loop name="flap"><Shapes of={bat} /></Loop></g></Loop>
          ))}
          <Shapes of={ground} />
          <g transform="translate(100 34) scale(.76)">
            <g className={enter.jump} style={at(560)}>
              <Shapes of={[torso]} />
              <Loop name="howl"><Shapes of={[head]} /></Loop>
              <Shapes of={[chest]} />
            </g>
          </g>
        </Art>
        <span className="visually-hidden">Loup-Garou</span>
        <Wordmark text="LOUP-GAROU" seed={8} ink="paille" play={680} className={styles.name} />
        <span className={styles.pitch}><Pitch game="loup-garou">Survis à la nuit</Pitch></span>
      </Link>
    </nav>
  );
}
