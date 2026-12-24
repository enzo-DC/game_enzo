import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import type { Drawing } from "@/ui/art/paper";
import styles from "./TurnPhone.module.css";

const phone: Drawing = [
  { at: "translate(5 7)", of: [["ombre", "M4,3 L98,0 L101,176 L1,180Z"]] },
  ["encre", "M4,3 L98,0 L101,176 L1,180Z"],
  ["vermillon", "M13,20 L89,18 L91,152 L11,155Z"],
  ["blanc", "M43,161 L59,160 L60,170 L42,171Z"],
];

/** Téléphone couché, dans un navigateur : il ne reste pas assez de hauteur pour jouer. Affiché par le CSS seul. */
export function TurnPhone() {
  return (
    <div className={styles.turn}>
      <Art box="112 192" className={styles.phone}><Shapes of={phone} /></Art>
      <Cut size={2.6}>Remets le téléphone droit</Cut>
    </div>
  );
}
