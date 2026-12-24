"use client";

import { useWakeLock } from "./useWakeLock";

/** À placer dans une partie. Prévient si le téléphone refuse, sauf avec `quiet` : une fois par partie suffit. */
export function KeepAwake({ quiet = false }: { quiet?: boolean }) {
  if (useWakeLock() !== "unavailable" || quiet) return null;
  return <p>L’écran peut s’éteindre pendant la partie. Pour l’éviter, coupe le verrouillage automatique dans les réglages du téléphone.</p>;
}
