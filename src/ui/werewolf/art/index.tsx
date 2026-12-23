import type { ComponentType } from "react";
import type { RoleId } from "@/engine/werewolf/types";
import { Ancien } from "./Ancien";
import { Ange } from "./Ange";
import { BoucEmissaire } from "./BoucEmissaire";
import { Chasseur } from "./Chasseur";
import { Chevalier } from "./Chevalier";
import { ChienLoup } from "./ChienLoup";
import { Comedien } from "./Comedien";
import { Corbeau } from "./Corbeau";
import { Cupidon } from "./Cupidon";
import { DeuxSoeurs } from "./DeuxSoeurs";
import { EnfantSauvage } from "./EnfantSauvage";
import { Gitane } from "./Gitane";
import { GrandMechant } from "./GrandMechant";
import { Idiot } from "./Idiot";
import { InfectPere } from "./InfectPere";
import { JoueurFlute } from "./JoueurFlute";
import { JugeBegue } from "./JugeBegue";
import { LoupBlanc } from "./LoupBlanc";
import { LoupGarou } from "./LoupGarou";
import { MontreurOurs } from "./MontreurOurs";
import { PetiteFille } from "./PetiteFille";
import { Renard } from "./Renard";
import { Salvateur } from "./Salvateur";
import { Sectaire } from "./Sectaire";
import { Servante } from "./Servante";
import { Sorciere } from "./Sorciere";
import { TroisFreres } from "./TroisFreres";
import { Villageois } from "./Villageois";
import { VillageoisVillageois } from "./VillageoisVillageois";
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
  salvateur: Salvateur,
  ancien: Ancien,
  "bouc-emissaire": BoucEmissaire,
  idiot: Idiot,
  corbeau: Corbeau,
  "villageois-villageois": VillageoisVillageois,
  renard: Renard,
  "montreur-ours": MontreurOurs,
  chevalier: Chevalier,
  "juge-begue": JugeBegue,
  "deux-soeurs": DeuxSoeurs,
  "trois-freres": TroisFreres,
  "grand-mechant": GrandMechant,
  "infect-pere": InfectPere,
  "enfant-sauvage": EnfantSauvage,
  "chien-loup": ChienLoup,
  "loup-blanc": LoupBlanc,
  servante: Servante,
  comedien: Comedien,
  gitane: Gitane,
  "joueur-flute": JoueurFlute,
  ange: Ange,
  sectaire: Sectaire,
};

/** Dessin d'un rôle. Prend toute la largeur disponible. Décoratif : le nom du rôle est toujours écrit à côté. */
export function RoleArt({ role }: { role: RoleId }) {
  const Drawing = drawings[role];
  return <Drawing />;
}
