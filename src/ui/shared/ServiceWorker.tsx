"use client";

import { useEffect } from "react";

/** Active le mode hors ligne. Une nouvelle version n'est utilisée qu'au prochain lancement, jamais en pleine partie. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch((error) => {
      console.warn("Mode hors ligne indisponible", error);
    });
  }, []);
  return null;
}
