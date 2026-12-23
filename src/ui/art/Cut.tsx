import styles from "./Cut.module.css";

type Props = {
  children: string;
  as?: "h1" | "h2";
  /** Taille voulue, en rem. Diminue si un mot ne tient pas sur la ligne. */
  size?: number;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
};

/** Titre en lettres posées une par une, un peu de travers. Lu d'un bloc par un lecteur d'écran. */
export function Cut({ children: text, as: Tag = "h2", size = 2.5, id, className = "", style }: Props) {
  const words = text.split(" ");
  const longest = Math.max(...words.map((w) => [...w].length));
  return (
    <Tag id={id} aria-label={text} className={`${styles.cut} ${className}`} style={{ ...style, "--size": `${size}rem`, "--longest": longest } as React.CSSProperties}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">{i > 0 && " "}<span className={styles.word}>{[...w].map((c, k) => <span key={k}>{c}</span>)}</span></span>
      ))}
    </Tag>
  );
}
