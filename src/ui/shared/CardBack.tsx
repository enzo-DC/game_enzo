import styles from "./SecretCard.module.css";

/** Dos identique pour toutes les cartes : une serrure. */
export function CardBack({ label }: { label?: string }) {
  return (
    <span className={styles.back}>
      <svg viewBox="0 0 40 60" className={styles.keyhole} aria-hidden="true">
        <path d="M20 6a13 13 0 0 1 6.5 24.2L31 54H9l4.500-23.800A13 13 0 0 1 20 6Z" fill="currentColor" />
      </svg>
      {label && <span>{label}</span>}
    </span>
  );
}
