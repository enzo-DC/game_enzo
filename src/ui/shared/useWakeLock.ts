"use client";

import { useEffect, useState } from "react";

export type WakeLockStatus = "pending" | "active" | "unavailable";

/** Garde l'écran allumé tant que le composant est affiché. */
export function useWakeLock(): WakeLockStatus {
  const [status, setStatus] = useState<WakeLockStatus>("pending");

  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let stopped = false;

    async function request() {
      if (document.visibilityState !== "visible" || (lock && !lock.released)) return;
      try {
        const obtained = await navigator.wakeLock.request("screen");
        if (stopped) return void obtained.release();
        lock = obtained;
        setStatus("active");
      } catch {
        // API absente, batterie faible, ou iPhone avant iOS 18.4 en app installée.
        if (!stopped) setStatus("unavailable");
      }
    }

    void request();
    // Le téléphone relâche le verrou quand l'app passe en arrière-plan.
    document.addEventListener("visibilitychange", request);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);

  return status;
}
