"use client";

import { useEffect, useEffectEvent } from "react";

/** Page factice retirée un instant après la fermeture, sauf si un autre écran la reprend. */
let leaving: ReturnType<typeof setTimeout> | undefined;
const trapped = () => Boolean((history.state as { partie?: boolean } | null)?.partie);
const trap = () => history.pushState({ partie: true }, "");

/**
 * Le geste « retour » du téléphone fait comme la flèche de l'écran, au lieu de quitter la page.
 * Une page factice, à la même adresse, est posée dans l'historique : c'est elle que le geste enlève, et on la remet.
 */
export function useBackGesture(onBack: () => void) {
  const back = useEffectEvent(onBack);

  useEffect(() => {
    clearTimeout(leaving);
    if (!trapped()) trap();
    const pop = () => {
      if (trapped()) return;
      trap();
      back();
    };
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      // Partie abandonnée : sans la page factice, « retour » remarche du premier coup.
      leaving = setTimeout(() => trapped() && history.back());
    };
  }, []);
}
