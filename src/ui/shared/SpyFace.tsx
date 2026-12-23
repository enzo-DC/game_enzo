import { Art, Shapes } from "@/ui/art/Art";
import type { Drawing } from "@/ui/art/paper";
import styles from "./SecretCard.module.css";

const hat: Drawing = [
  ["encre", "M28,172 L44,-10 L346,-10 L362,152Z"],
  ["blanc", "M31,150 L38,66 L352,50 L359,132Z"],
  { at: "translate(0 10)", of: [["ombre", "M-10,198 L60,150 L320,132 L400,172 L400,196 L306,216 L70,228 L-10,214Z"]] },
  ["encre", "M-10,198 L60,150 L320,132 L400,172 L400,196 L306,216 L70,228 L-10,214Z"],
];
const face: Drawing = [
  ["rose", "M24,170 L366,170 L360,540 L206,668 L32,548Z"],
  ["blanc", "M78,252 L172,246 L176,290 L92,298Z M222,244 L318,236 L306,282 L228,290Z"],
  ["encre", "M130,248 L174,244 L178,292 L134,296Z M274,239 L321,234 L308,284 L278,287Z"],
];
/** Col ouvert, on voit le visage ; col relevé, il ne reste que les yeux. */
const open: Drawing = [
  ["encre", "M0,520 L14,488 L46,494 L206,700 L190,844 L0,844Z M390,508 L376,484 L346,488 L206,700 L222,844 L390,844Z"],
];
const closed: Drawing = [
  ["ombre", "M0,330 L30,312 L206,352 L356,304 L390,322 L390,900 L0,900Z"],
  ["encre", "M0,340 L30,322 L206,362 L356,314 L390,332 L390,900 L0,900Z"],
  ["vermillon", "M206,362 L212,361 L214,900 L204,900Z"],
];

export function SpyHat() {
  return <Art box="0 40 390 190" className={styles.hat}><Shapes of={hat} /></Art>;
}

/** Même visage pour tous : ni la couleur ni le dessin ne disent un rôle. */
export function SpyFace({ shut }: { shut: boolean }) {
  return <Art box="0 196 390 560" fit="xMidYMin slice" className={styles.spy}><Shapes of={face} /><Shapes of={shut ? closed : open} /></Art>;
}
