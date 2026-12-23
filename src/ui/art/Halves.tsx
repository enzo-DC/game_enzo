import styles from "./Halves.module.css";

/** Hors jeu : le portrait est coupé en deux et les morceaux se décalent. */
export function Halves({ children }: { children: React.ReactNode }) {
  return (
    <span className={styles.halves}>
      <span className={styles.top}>{children}</span>
      <span className={styles.bottom}>{children}</span>
    </span>
  );
}
