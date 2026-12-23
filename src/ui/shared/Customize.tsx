import styles from "./game.module.css";

type Props = { summary: string; open: boolean; onToggle: (open: boolean) => void; children: React.ReactNode };

/** Réglages facultatifs, repliés : la partie conseillée se lance sans les ouvrir. */
export function Customize({ summary, open, onToggle, children }: Props) {
  return (
    <details className={styles.group} open={open} onToggle={(e) => e.target === e.currentTarget && onToggle(e.currentTarget.open)}>
      <summary><span>Personnaliser</span><small>{summary}</small></summary>
      <div className={styles.custom}>{children}</div>
    </details>
  );
}
