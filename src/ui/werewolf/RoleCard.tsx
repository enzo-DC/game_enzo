import { roleOf } from "@/engine/werewolf/roles";
import type { Camp, RoleId } from "@/engine/werewolf/types";
import { RoleArt } from "./art";
import { campName } from "./labels";
import styles from "./werewolf.module.css";

/** Carte d'un joueur. Même mise en page pour tous les rôles : rien ne doit se deviner de loin. */
export function RoleCard({ role, camp, name }: { role: RoleId; camp?: Camp; name: string }) {
  const sheet = roleOf(role);
  return (
    <span className={styles.card}>
      <span className={styles.cardArt}><RoleArt role={role} secret /></span>
      <span className={styles.cardOwner}>{name}</span>
      <strong className={styles.cardName}>{sheet.name}</strong>
      <span className={styles.cardCamp}>{campName[camp ?? sheet.camp]}</span>
      <span className={styles.cardPower}>{sheet.power}</span>
      <span className={styles.cardWhen}>{sheet.when}</span>
      <span className={styles.cardTip}>{sheet.tip}</span>
    </span>
  );
}
