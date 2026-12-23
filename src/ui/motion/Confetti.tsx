import { at, enter } from "./enter";

const inks = ["vermillon", "rose", "paille", "blanc", "corail"];

/** Dispersion fixe : ce décor n'a pas besoin de hasard. */
const bits = Array.from({ length: 36 }, (_, i) => ({
  ...at((i * i * 37) % 900),
  "--drift": `${((i * 29) % 90) - 45}px`,
  insetInlineStart: `${(i * 61) % 97}%`,
  scale: 0.9 + ((i * 7) % 5) / 6,
  background: `var(--${inks[i % inks.length]})`,
}));

export function Confetti() {
  return <div className={enter.confetti} aria-hidden="true">{bits.map((style, i) => <span key={i} style={style} />)}</div>;
}
