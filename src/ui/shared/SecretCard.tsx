"use client";

import { useEffect, useRef, useState } from "react";
import { Cut } from "@/ui/art/Cut";
import { CardBack } from "./CardBack";
import styles from "./SecretCard.module.css";
import { SpyCoat, SpyFace, SpyHat } from "./SpyFace";

export type Look = "carte" | "espion";
type Props = {
  children: React.ReactNode;
  onSeen: () => void;
  /** À qui est la carte. */
  title?: string;
  /** « carte » : une carte à jouer. « espion » : un visage caché derrière son col. */
  look?: Look;
};

/** Le contenu n'existe dans la page que pendant l'appui. */
export function SecretCard({ children, onSeen, title, look = "carte" }: Props) {
  const [visible, setVisible] = useState(false);
  /** La carte a déjà été montrée : elle se referme au lieu d'apparaître fermée. */
  const [used, setUsed] = useState(false);
  const pointer = useRef<number | null>(null);

  function show() {
    setVisible(true);
    setUsed(true);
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

  const spy = look === "espion";
  return (
    <div className={styles.holder} data-look={look} data-used={used || undefined}>
      {spy ? (
        <div className={styles.head}><SpyHat />{title && <div className={styles.band}><Cut size={title.length > 16 ? 1.75 : 2.4} className={styles.owner}>{title}</Cut></div>}</div>
      ) : (
        title && <Cut size={2.1} className={styles.owner}>{title}</Cut>
      )}
      <button
        type="button"
        data-hold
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
          <span className={styles.face} data-testid="secret">{spy && <SpyFace shut={false} />}{children}{spy && <SpyCoat />}</span>
        ) : spy ? (
          <span className={styles.back}><SpyFace shut closing={used} /><span className={`paper ${styles.label}`}>Maintiens pour regarder</span></span>
        ) : (
          <CardBack label="Maintiens pour regarder" />
        )}
      </button>
    </div>
  );
}
