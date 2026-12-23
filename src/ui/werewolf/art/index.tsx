import type { RoleId } from "@/engine/werewolf/types";
import { Art, Shapes } from "@/ui/art/Art";
import { Halves } from "@/ui/art/Halves";
import type { RoleDrawing } from "@/ui/art/paper";
import styles from "./art.module.css";
import { ancien } from "./ancien";
import { ange } from "./ange";
import { boucEmissaire } from "./bouc-emissaire";
import { chasseur } from "./chasseur";
import { chevalier } from "./chevalier";
import { chienLoup } from "./chien-loup";
import { comedien } from "./comedien";
import { corbeau } from "./corbeau";
import { cupidon } from "./cupidon";
import { deuxSoeurs } from "./deux-soeurs";
import { enfantSauvage } from "./enfant-sauvage";
import { gitane } from "./gitane";
import { grandMechant } from "./grand-mechant";
import { idiot } from "./idiot";
import { infectPere } from "./infect-pere";
import { joueurFlute } from "./joueur-flute";
import { jugeBegue } from "./juge-begue";
import { loupBlanc } from "./loup-blanc";
import { loupGarou } from "./loup-garou";
import { montreurOurs } from "./montreur-ours";
import { petiteFille } from "./petite-fille";
import { renard } from "./renard";
import { salvateur } from "./salvateur";
import { sectaire } from "./sectaire";
import { servante } from "./servante";
import { sorciere } from "./sorciere";
import { troisFreres } from "./trois-freres";
import { villageois } from "./villageois";
import { villageoisVillageois } from "./villageois-villageois";
import { voleur } from "./voleur";
import { voyante } from "./voyante";

const drawings: Readonly<Record<RoleId, RoleDrawing>> = {
  "loup-garou": loupGarou,
  villageois,
  voyante,
  sorciere,
  chasseur,
  cupidon,
  "petite-fille": petiteFille,
  voleur,
  salvateur,
  ancien,
  "bouc-emissaire": boucEmissaire,
  idiot,
  corbeau,
  "villageois-villageois": villageoisVillageois,
  renard,
  "montreur-ours": montreurOurs,
  chevalier,
  "juge-begue": jugeBegue,
  "deux-soeurs": deuxSoeurs,
  "trois-freres": troisFreres,
  "grand-mechant": grandMechant,
  "infect-pere": infectPere,
  "enfant-sauvage": enfantSauvage,
  "chien-loup": chienLoup,
  "loup-blanc": loupBlanc,
  servante,
  comedien,
  gitane,
  "joueur-flute": joueurFlute,
  ange,
  sectaire,
};

type Props = {
  role: RoleId;
  /** Carte tenue par un joueur : une seule encre sur le même papier pour tous, rien ne se devine de loin. */
  secret?: boolean;
  /** Ce joueur est mort. */
  out?: boolean;
  /** Il vient de mourir : on voit le coup de ciseaux. */
  snip?: boolean;
};

/** Dessin d'un rôle sur sa feuille. Prend toute la largeur disponible. Décoratif : le nom du rôle est toujours écrit à côté. */
export function RoleArt({ role, secret = false, out = false, snip }: Props) {
  const { field, shapes } = drawings[role];
  const sheet = (
    <span className={styles.sheet} data-secret={secret || undefined} data-field={secret ? undefined : field} style={secret ? undefined : { background: `var(--${field})` }}>
      <Art box="120 120"><Shapes of={shapes} /></Art>
    </span>
  );
  return <span className={styles.art} aria-hidden="true">{out ? <Halves snip={snip}>{sheet}</Halves> : sheet}</span>;
}

/** Personnage sans sa feuille, pour une grande scène. */
export function RoleFigure({ role, className }: { role: RoleId; className?: string }) {
  return <Art box="120 120" className={className}><Shapes of={drawings[role].shapes} /></Art>;
}
