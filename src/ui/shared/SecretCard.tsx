"use client";

import { useEffect, useRef, useState } from "react";
import { CardBack } from "./CardBack";
import styles from "./SecretCard.module.css";

type Props = { children: React.ReactNode; onSeen: () => void };

/** Le contenu n'existe dans la page que pendant l'appui. */
export function SecretCard({ children, onSeen }: Props) {
  const [visible, setVisible] = useState(false);
  const pointer = useRef<number | null>(null);

  function show() {
    setVisible(true);
    onSeen();
  }
  function hide() {
    pointer.current = null;
    setVisible(false);
  }

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    document.addEventListener("visibilitychange", hide, { signal });
    window.addEventListener("blur", hide, { signal });
    window.addEventListener("pagehide", hide, { signal });
    return () => listeners.abort();
  }, []);

  return (
    <button
      type="button"
      className={styles.card}
      aria-label={visible ? undefined : "Maintiens pour voir ta carte"}
      onPointerDown={(e) => {
        if (e.button !== 0 || pointer.current !== null) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        show();
      }}
      onPointerUp={(e) => e.pointerId === pointer.current && hide()}
      onPointerCancel={(e) => e.pointerId === pointer.current && hide()}
      onLostPointerCapture={(e) => e.pointerId === pointer.current && hide()}
      onKeyDown={(e) => {
        if (e.key !== " " && e.key !== "Enter") return;
        e.preventDefault();
        if (!e.repeat) show();
      }}
      onKeyUp={hide}
      onBlur={hide}
      onContextMenu={(e) => e.preventDefault()}
    >
      {visible ? (
        <span className={styles.face} data-testid="secret">{children}</span>
      ) : (
        <CardBack label="Maintiens pour regarder" />
      )}
    </button>
  );
}
