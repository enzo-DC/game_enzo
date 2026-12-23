import { fit } from "@/ui/art/fit";
import styles from "./undercover.module.css";

/** Contenu de la carte secrète : même mise en page pour tous, seul le texte change. */
export function SecretWord({ intro, word, help }: { intro: string; word: string; help: string }) {
  return (
    <>
      <span className={styles.wordIntro}>{intro}</span>
      <strong className={styles.word} style={fit(word)}>{word}</strong>
      <span className={styles.wordHelp}>{help}</span>
    </>
  );
}
