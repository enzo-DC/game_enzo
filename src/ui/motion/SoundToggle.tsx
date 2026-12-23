"use client";

import { setSound, useSoundOn } from "./sound";

/** Le réglage est gardé d'une soirée à l'autre. */
export function SoundToggle() {
  const on = useSoundOn();
  return <button type="button" className="btn btn-text" onClick={() => setSound(!on)}>{on ? "Couper le son" : "Remettre le son"}</button>;
}
