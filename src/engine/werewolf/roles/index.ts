import type { RoleId, RoleSheet } from "../types";
import { chasseur } from "./chasseur";
import { cupidon } from "./cupidon";
import { loupGarou } from "./loup-garou";
import { petiteFille } from "./petite-fille";
import { sorciere } from "./sorciere";
import { villageois } from "./villageois";
import { voleur } from "./voleur";
import { voyante } from "./voyante";
import { salvateur } from "./salvateur";
import { ancien } from "./ancien";
import { boucEmissaire } from "./bouc-emissaire";
import { idiot } from "./idiot";
import { corbeau } from "./corbeau";
import { villageoisVillageois } from "./villageois-villageois";
import { renard } from "./renard";
import { montreurOurs } from "./montreur-ours";
import { chevalier } from "./chevalier";
import { jugeBegue } from "./juge-begue";
import { deuxSoeurs } from "./deux-soeurs";
import { troisFreres } from "./trois-freres";
import { grandMechant } from "./grand-mechant";
import { infectPere } from "./infect-pere";
import { enfantSauvage } from "./enfant-sauvage";
import { chienLoup } from "./chien-loup";
import { loupBlanc } from "./loup-blanc";
import { servante } from "./servante";
import { comedien } from "./comedien";
import { gitane } from "./gitane";
import { joueurFlute } from "./joueur-flute";
import { ange } from "./ange";
import { sectaire } from "./sectaire";

/** Ajouter un rôle : sa fiche, son identifiant dans `RoleId`, et une ligne ici. */
export const roles: readonly RoleSheet[] = [
  loupGarou,
  villageois,
  voyante,
  sorciere,
  chasseur,
  cupidon,
  petiteFille,
  voleur,
  salvateur,
  ancien,
  boucEmissaire,
  idiot,
  corbeau,
  villageoisVillageois,
  renard,
  montreurOurs,
  chevalier,
  jugeBegue,
  deuxSoeurs,
  troisFreres,
  grandMechant,
  infectPere,
  enfantSauvage,
  chienLoup,
  loupBlanc,
  servante,
  comedien,
  gitane,
  joueurFlute,
  ange,
  sectaire,
];

const byId = new Map(roles.map((role) => [role.id, role]));

export function roleOf(id: RoleId): RoleSheet {
  const role = byId.get(id);
  if (!role) throw new Error(`Rôle inconnu : ${id}`);
  return role;
}
