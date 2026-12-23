import Link from "next/link";
import styles from "./Screen.module.css";

type Props = {
  title: string;
  world?: "undercover" | "loup-garou";
  back?: string;
  /** Remplace le lien de retour, par exemple pour demander confirmation. */
  onBack?: () => void;
  /** Boutons à droite du titre. */
  actions?: React.ReactNode;
  /** Teinte chaude pendant la journée du Loup-Garou. */
  day?: boolean;
  children: React.ReactNode;
};

export function Screen({ title, world, back = "/", onBack, actions, day = false, children }: Props) {
  return (
    <main className={styles.screen} data-world={world} data-time={day ? "jour" : undefined}>
      <header className={styles.header}>
        {onBack ? (
          <button type="button" className={styles.back} aria-label="Retour" onClick={onBack}><BackIcon /></button>
        ) : (
          <Link href={back} className={styles.back} aria-label="Retour"><BackIcon /></Link>
        )}
        <h1 className={styles.title}>{title}</h1>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </main>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
