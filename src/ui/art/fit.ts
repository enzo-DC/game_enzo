/** Longueur du mot le plus long, pour que le CSS réduise la taille du texte au lieu de couper ce mot. */
export const longestWord = (text: string) => Math.max(...text.split(/[ -]/).map((w) => [...w].length));

/** À poser en `style` ; le CSS lit `--longest`. */
export const fit = (text: string) => ({ "--longest": longestWord(text) }) as React.CSSProperties;
