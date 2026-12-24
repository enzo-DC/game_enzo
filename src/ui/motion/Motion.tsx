"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { hushWhenHidden, unlockSound, useSoundOn } from "./sound";

/** Appui plus long que ça : on n'attend pas qu'il se termine pour finir le reste de l'écran. */
const HOLD = 200;
/** Doigt levé sans clic, après avoir glissé à côté : le clic, lui, arrive avant. */
const RELEASE = 50;
/** Doigt qui n'a pas vraiment bougé, en pixels. */
const STILL = 12;

/**
 * Un appui termine les animations en cours : la partie n'attend jamais un dessin. Les décors qui tournent en boucle continuent.
 * Tout se fige d'abord sous le doigt, sinon ce qu'on touche sauterait à sa place et l'appui serait perdu.
 */
function skipOnPress(signal: AbortSignal) {
  let frozen: Animation[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let press: { button: HTMLElement | null; x: number; y: number } | null = null;
  /** Termine tout, sauf ce qui porte `held` : le bouton touché ne bouge pas tant que le doigt est posé. */
  function finish(held?: Element | null) {
    clearTimeout(timer);
    const kept = frozen.filter(({ effect }) => held && effect instanceof KeyframeEffect && effect.target?.contains(held));
    frozen.filter((animation) => !kept.includes(animation)).forEach((animation) => animation.finish());
    frozen = kept;
  }
  document.addEventListener("pointerdown", ({ target, clientX, clientY }) => {
    finish();
    frozen = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity);
    frozen.forEach((animation) => animation.pause());
    // La carte secrète se lit doigt posé : elle, elle rejoint sa place.
    const held = target instanceof Element ? target.closest<HTMLElement>("a, summary, button:not([data-hold])") : null;
    press = { button: held, x: clientX, y: clientY };
    timer = setTimeout(finish, HOLD, held);
  }, { capture: true, signal });
  for (const end of ["pointerup", "pointercancel"]) {
    document.addEventListener(end, () => {
      clearTimeout(timer);
      timer = setTimeout(finish, RELEASE);
    }, { capture: true, signal });
  }
  document.addEventListener("click", (event) => {
    const { button = null, x = 0, y = 0 } = press ?? {};
    press = null;
    // La pause attend l'image suivante : le bouton a pu avancer d'une pose, et le clic tomber à côté. L'appui compte quand même.
    if (button?.isConnected && !button.contains(event.target as Node) && Math.hypot(event.clientX - x, event.clientY - y) < STILL) {
      event.stopImmediatePropagation();
      event.preventDefault();
      button.click();
      return;
    }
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
    document.addEventListener("visibilitychange", hushWhenHidden, { signal: listeners.signal });
    return () => listeners.abort();
  }, []);

  // L'accueil ne se monte qu'à l'ouverture de l'app, pas à chaque retour.
  useEffect(() => {
    if (pathname !== "/") document.documentElement.dataset.opened = "";
  }, [pathname]);

  return null;
}
