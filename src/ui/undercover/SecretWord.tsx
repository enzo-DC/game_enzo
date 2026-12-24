"use client";

import { useLayoutEffect, useRef } from "react";
import { fit } from "@/ui/art/fit";
import styles from "./undercover.module.css";

/** Plus petite taille du mot, en pixels. */
const SMALLEST = 16;
/** Plus bas que cette part de la largeur de la carte, le col du manteau mord sur le texte. */
const COLLAR = 0.86;

/** Contenu de la carte secrète : même mise en page pour tous, seul le texte change. */
export function SecretWord({ intro, word, help }: { intro: string; word: string; help: string }) {
  const wordRef = useRef<HTMLElement>(null);
  const helpRef = useRef<HTMLSpanElement>(null);

  // Le CSS règle la taille sur la largeur. Ici, sur la hauteur : un mot long ne doit jamais finir sous le bouton.
  useLayoutEffect(() => {
    const text = wordRef.current!;
    const last = helpRef.current!;
    const card = text.parentElement!;
    // Hors de la carte, la page peut défiler : rien à réduire.
    if (last.offsetParent !== card) return;
    const floor = Math.min(card.clientHeight - parseFloat(getComputedStyle(card).paddingBottom), card.clientWidth * COLLAR);
    text.style.fontSize = "";
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (size > SMALLEST && last.offsetTop + last.offsetHeight > floor) {
      size = Math.max(SMALLEST, size - 2);
      text.style.fontSize = `${size}px`;
    }
  }, [word, help]);

  return (
    <>
      <span className={styles.wordIntro}>{intro}</span>
      <strong ref={wordRef} className={styles.word} style={fit(word)}>{word}</strong>
      <span ref={helpRef} className={styles.wordHelp}>{help}</span>
    </>
  );
}
