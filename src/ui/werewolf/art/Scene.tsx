import type { ReactNode } from "react";
import styles from "./art.module.css";

/**
 * Palette commune à tous les rôles. Une seule braise par dessin : l'objet du rôle.
 * Les cartes gardent ainsi les mêmes masses et couleurs, et ne se devinent pas de loin.
 */
export const ink = "#0b1a1c";
export const cloth = "#3d6874";
export const moon = "#e4ebff";
export const ember = "#f7a83e";

/** Décor identique partout : lune et forêt derrière le personnage. */
export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 240 240" className={styles.art} aria-hidden="true">
      <rect width="240" height="240" fill="#1d3f4a" />
      <circle cx="120" cy="100" r="80" fill={moon} />
      <path d="M-14 240 22 118l36 122ZM182 240l36-122 36 122ZM34 240l22-78 22 78ZM162 240l22-78 22 78Z" fill="#15313a" />
      {children}
    </svg>
  );
}
