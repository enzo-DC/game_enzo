import type { ComponentType } from "react";
import type { RoleId } from "@/engine/werewolf/types";
import { Chasseur } from "./Chasseur";
import { Cupidon } from "./Cupidon";
import { LoupGarou } from "./LoupGarou";
import { PetiteFille } from "./PetiteFille";
import { Sorciere } from "./Sorciere";
import { Villageois } from "./Villageois";
import { Voleur } from "./Voleur";
import { Voyante } from "./Voyante";

const drawings: Readonly<Record<RoleId, ComponentType>> = {
  "loup-garou": LoupGarou,
  villageois: Villageois,
  voyante: Voyante,
  sorciere: Sorciere,
  chasseur: Chasseur,
  cupidon: Cupidon,
  "petite-fille": PetiteFille,
  voleur: Voleur,
};

/** Dessin d'un rôle. Prend toute la largeur disponible. Décoratif : le nom du rôle est toujours écrit à côté. */
export function RoleArt({ role }: { role: RoleId }) {
  const Drawing = drawings[role];
  return <Drawing />;
}
