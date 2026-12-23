import type { RoleId, RoleSheet } from "../types";
import { chasseur } from "./chasseur";
import { cupidon } from "./cupidon";
import { loupGarou } from "./loup-garou";
import { petiteFille } from "./petite-fille";
import { sorciere } from "./sorciere";
import { villageois } from "./villageois";
import { voleur } from "./voleur";
import { voyante } from "./voyante";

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
];

const byId = new Map(roles.map((role) => [role.id, role]));

export function roleOf(id: RoleId): RoleSheet {
  const role = byId.get(id);
  if (!role) throw new Error(`Rôle inconnu : ${id}`);
  return role;
}
