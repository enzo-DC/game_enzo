import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import type { Drawing } from "@/ui/art/paper";
import { Avatar } from "@/ui/shared/players/Avatar";
import styles from "./death.module.css";
import { looks, type Manner } from "./manners";
import { bubbles, fallenMask, heartLeft, heartRight, holes, question, sword } from "./props";

const leftovers: Partial<Record<Manner, readonly (readonly [Drawing, string?])[]>> = {
  empoisonne: [[bubbles]],
  tir: [[holes]],
  chagrin: [[heartLeft, "translate(88 98) rotate(-14) scale(.66)"], [heartRight, "translate(98 99) rotate(16) scale(.66)"]],
  epee: [[sword, "translate(84 6) rotate(42) scale(.82)"]],
  masque: [[fallenMask, "translate(66 104) rotate(-13) scale(.95)"]],
  feuille: [[question, "translate(38 56) rotate(5) scale(.54)"]],
};
const cut: readonly Manner[] = ["vote", "innocent", "secret"];

/** Ce qu'il reste d'un joueur : son visage a changé, et on voit ce qui lui est arrivé. */
export function Fallen({ player, manner }: { player: Player; manner: Manner }) {
  return (
    <span className={styles.fallen} data-manner={manner} aria-hidden="true">
      <Avatar player={player} mood={looks[manner].mood} out={cut.includes(manner)} />
      {leftovers[manner] && <Art box="100 100">{leftovers[manner].map(([of, at], i) => <Shapes key={i} of={of} at={at} />)}</Art>}
    </span>
  );
}
