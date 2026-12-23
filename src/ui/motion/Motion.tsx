"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { unlockSound, useSoundOn } from "./sound";

/** Appui plus long que ça : on n'attend pas qu'il se termine. */
const HOLD = 200;

/**
 * Un appui termine les animations en cours : la partie n'attend jamais un dessin.
 * Tout se fige d'abord sous le doigt, sinon ce qu'on touche sauterait à sa place et l'appui serait perdu.
 */
function skipOnPress(signal: AbortSignal) {
  let frozen: Animation[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  function finish() {
    clearTimeout(timer);
    frozen.forEach((animation) => animation.finish());
    frozen = [];
  }
  document.addEventListener("pointerdown", () => {
    finish();
    frozen = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === "running");
    frozen.forEach((animation) => animation.pause());
    timer = setTimeout(finish, HOLD);
  }, { capture: true, signal });
  document.addEventListener("click", () => {
    clearTimeout(timer);
    // Après la réponse du bouton touché.
    timer = setTimeout(finish, 0);
  }, { capture: true, signal });
}

export function Motion() {
  const pathname = usePathname();
  useSoundOn();

  useEffect(() => {
    const listeners = new AbortController();
    skipOnPress(listeners.signal);
    document.addEventListener("click", unlockSound, { capture: true, signal: listeners.signal });
    return () => listeners.abort();
  }, []);

  // L'accueil ne se monte qu'à l'ouverture de l'app, pas à chaque retour.
  useEffect(() => {
    if (pathname !== "/") document.documentElement.dataset.opened = "";
  }, [pathname]);

  return null;
}
