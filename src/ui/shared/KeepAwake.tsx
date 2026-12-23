"use client";

import { useWakeLock } from "./useWakeLock";

/** À placer dans une partie. Prévient seulement si le téléphone refuse. */
export function KeepAwake() {
  if (useWakeLock() !== "unavailable") return null;
  return <p>L’écran peut s’éteindre pendant la partie. Pour l’éviter, désactive le verrouillage automatique dans les réglages du téléphone.</p>;
}
