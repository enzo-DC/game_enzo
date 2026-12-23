import type { CSSProperties } from "react";
import styles from "./enter.module.css";

/** Entrées en scène. À poser sur un élément sans `transform` à lui. */
export const enter = styles;

/** Départ dans la scène, en millisecondes. */
export const at = (ms: number) => ({ "--at": `${Math.round(ms)}ms` }) as CSSProperties;

/** Toute la scène attend, par exemple la fin du lever du jour. */
export const wait = (ms: number) => ({ "--wait": `${ms}ms` }) as CSSProperties;
