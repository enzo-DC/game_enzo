"use client";

import { useEffect, useState } from "react";
import styles from "./werewolf.module.css";

/** Minuteur du débat, facultatif. */
export function Timer() {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (minutes === null) return;
    const end = Date.now() + minutes * 60_000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds > 0) return;
      clearInterval(timer);
      navigator.vibrate?.([300, 150, 300]);
    }, 250);
    return () => clearInterval(timer);
  }, [minutes]);

  function start(chosen: number) {
    setLeft(chosen * 60);
    setMinutes(chosen);
  }

  if (minutes === null) {
    return (
      <div className={styles.timer} role="group" aria-label="Minuteur">
        {[2, 3, 5].map((m) => <button key={m} type="button" className="btn btn-quiet" onClick={() => start(m)}>{m} min</button>)}
      </div>
    );
  }
  return (
    <div className={styles.running}>
      <p role="timer" className={styles.clock}>{left === 0 ? "Temps écoulé" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</p>
      <button type="button" className="btn btn-quiet" onClick={() => setMinutes(null)}>{left === 0 ? "Relancer" : "Arrêter"}</button>
    </div>
  );
}
