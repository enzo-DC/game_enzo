import Link from "next/link";
import styles from "./Screen.module.css";

type Props = {
  title: string;
  world?: "undercover" | "loup-garou";
  back?: string;
  children: React.ReactNode;
};

export function Screen({ title, world, back = "/", children }: Props) {
  return (
    <main className={styles.screen} data-world={world}>
      <header className={styles.header}>
        <Link href={back} className={styles.back} aria-label="Retour">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className={styles.title}>{title}</h1>
      </header>
      {children}
    </main>
  );
}
