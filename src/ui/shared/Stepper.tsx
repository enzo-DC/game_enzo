import styles from "./Stepper.module.css";

type Props = { label: string; /** Texte sous le nom, sur toute la largeur. */ hint?: string; value: number; max: number; onChange: (value: number) => void };

export function Stepper({ label, hint, value, max, onChange }: Props) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" className="paper" aria-label={`Moins de ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" className="paper" aria-label={`Plus de ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      {hint && <small>{hint}</small>}
    </div>
  );
}
