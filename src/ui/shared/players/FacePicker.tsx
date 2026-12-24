import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { faceNames, faces } from "@/ui/art/faces";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  /** Joueur dont on change la tête : la sienne n'est pas « déjà prise ». */
  except?: string;
  value?: number;
  onPick: (face: number) => void;
};

/** Toutes les têtes, à toucher. Une tête déjà portée reste possible, elle est seulement signalée. */
export function FacePicker({ players, except, value, onPick }: Props) {
  return (
    <div className={styles.faces} role="group" aria-label="Avatars">
      {faces.map(({ field, shapes }, face) => {
        const wearer = players.find((p) => p.id !== except && p.face === face);
        return (
          <button key={face} type="button" aria-pressed={face === value} aria-label={`${faceNames[face]}${wearer ? `, déjà pris par ${wearer.name}` : ""}`} onClick={() => onPick(face)}>
            <span style={{ background: `var(--${field})` }}><Art box="100 110" fit="xMidYMin slice"><Shapes of={shapes} /></Art></span>
            {wearer && <small aria-hidden="true">{wearer.name}</small>}
          </button>
        );
      })}
    </div>
  );
}
