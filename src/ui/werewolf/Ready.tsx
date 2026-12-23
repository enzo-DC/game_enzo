"use client";

import { useEffect, useState } from "react";
import styles from "./werewolf.module.css";

/**
 * Boutons bloqués un court instant à l'affichage : un double appui ne répond jamais à l'écran suivant.
 * Donner une `key` différente à chaque écran.
 */
export function Ready({ children, dock = false }: { children: React.ReactNode; dock?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(timer);
  }, []);
  return (
    <fieldset className={dock ? styles.dock : styles.ready} disabled={!ready} data-waiting={!ready || undefined}>
      {children}
    </fieldset>
  );
}
