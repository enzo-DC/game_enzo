"use client";

import { useWakeLock } from "./useWakeLock";

/** À placer dans une partie. Prévient seulement si le téléphone refuse, et si l'écran a la place (`quiet` : non). */
export function KeepAwake({ quiet = false }: { quiet?: boolean }) {
  if (useWakeLock() !== "unavailable" || quiet) return null;
  return <p>L’écran peut s’éteindre pendant la partie. Pour l’éviter, désactive le verrouillage automatique dans les réglages du téléphone.</p>;
}
