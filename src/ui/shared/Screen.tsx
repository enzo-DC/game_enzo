import Link from "next/link";
import { Cut } from "@/ui/art/Cut";
import { Icon } from "@/ui/art/Icon";
import { Wordmark } from "@/ui/art/Wordmark";
import styles from "./Screen.module.css";

type Props = {
  title: string;
  world?: "undercover" | "loup-garou";
  /** Le titre est le nom du jeu : il s'affiche en grandes lettres découpées. */
  cover?: boolean;
  back?: string;
  /** Remplace le lien de retour, par exemple pour demander confirmation. */
  onBack?: () => void;
  /** Boutons à droite du titre. */
  actions?: React.ReactNode;
  /** Couleurs du matin pendant la journée du Loup-Garou. */
  day?: boolean;
  children: React.ReactNode;
};

export function Screen({ title, world, cover = false, back = "/", onBack, actions, day = false, children }: Props) {
  return (
    <main className={styles.screen} data-world={world} data-time={day ? "jour" : undefined}>
      <header className={styles.header}>
        {onBack ? (
          <button type="button" className={`paper ${styles.back}`} aria-label="Retour" onClick={onBack}><Icon name="retour" /></button>
        ) : (
          <Link href={back} className={`paper ${styles.back}`} aria-label="Retour"><Icon name="retour" /></Link>
        )}
        {!cover && <Cut as="h1" size={2.25} className={styles.title}>{title}</Cut>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {cover && (
        <h1 className={styles.cover} aria-label={title}>
          <Wordmark text={title.toUpperCase()} seed={world === "undercover" ? 2 : 8} ink={world === "undercover" ? "blanc" : "paille"} />
        </h1>
      )}
      {children}
    </main>
  );
}
