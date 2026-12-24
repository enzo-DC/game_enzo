import { church, envelope, filter, musicBox, noise, note, puff, strike, tone } from "./synth";

type Recipe = (ctx: BaseAudioContext, out: AudioNode, at: number) => void;

/** Trois coups : les lames glissent, puis se ferment. */
const ciseaux: Recipe = (ctx, out, at) => {
  [0, 0.21, 0.42].forEach((offset) => {
    const start = at + offset;
    noise(ctx, filter(ctx, envelope(ctx, out, start, 0.11, 0.22, 0.07), "bandpass", 5200, 1.4), start, 0.11);
    noise(ctx, filter(ctx, envelope(ctx, out, start + 0.1, 0.045, 0.7, 0.002), "highpass", 3000), start + 0.1, 0.045);
    tone(ctx, envelope(ctx, out, start + 0.1, 0.06, 0.08, 0.002), "triangle", start + 0.1, 0.06, [2900, 2500]);
  });
};

/** Le matin : les cloches du village, et deux oiseaux par-dessus. */
const cloches: Recipe = (ctx, out, at) => {
  ([[0, 67], [0.42, 64], [0.84, 60], [1.26, 67], [1.68, 72]] as const).forEach(([offset, midi]) => strike(ctx, out, at + offset, note(midi), 0.25, church));
  ([[0.6, 3300], [0.74, 3700], [0.88, 3300], [1.5, 4100], [1.62, 3500], [1.74, 4100], [2.1, 3600]] as const).forEach(([offset, pitch]) =>
    tone(ctx, envelope(ctx, out, at + offset, 0.09, 0.07, 0.015, 0.3), "sine", at + offset, 0.09, [pitch, pitch * 1.22, pitch * 0.94]));
};

/** Le village s'endort : une berceuse qui descend, puis une chouette. */
const berceuse: Recipe = (ctx, out, at) => {
  [81, 77, 74, 76, 72, 69].forEach((midi, i) => strike(ctx, out, at + i * (0.19 + i * 0.012), note(midi), 0.26, musicBox));
  strike(ctx, out, at + 1.5, note(62), 0.2, musicBox);
  ([[1.35, 0.17, [390, 420, 400]], [1.68, 0.6, [400, 425, 405, 418, 398, 370]]] as const).forEach(([offset, length, pitches]) => {
    const hoot = envelope(ctx, out, at + offset, length, 0.34, 0.05, 0.6);
    tone(ctx, hoot, "sine", at + offset, length, pitches);
    noise(ctx, filter(ctx, envelope(ctx, hoot, at + offset, length, 0.12, 0.05), "bandpass", 420, 3), at + offset, length);
  });
};

/** Petite fanfare : trois notes courtes, puis un accord. */
const victoire: Recipe = (ctx, out, at) => {
  const notes: readonly [offset: number, length: number, pitches: readonly number[]][] = [
    [0, 0.12, [392]],
    [0.14, 0.12, [392]],
    [0.28, 0.12, [523.25]],
    [0.44, 0.85, [523.25, 659.25, 783.99]],
  ];
  for (const [offset, length, chord] of notes) {
    for (const pitch of chord) {
      const start = at + offset;
      const horn = filter(ctx, envelope(ctx, out, start, length, 0.3 / chord.length + 0.06, 0.02), "lowpass", 2200);
      tone(ctx, horn, "sawtooth", start, length, [pitch]);
      tone(ctx, horn, "square", start, length, [pitch * 1.004]);
    }
  }
};

const wood = (pitch: number): Recipe => (ctx, out, at) => {
  strike(ctx, out, at, pitch, 0.5, [[1, 1, 0.07], [2.7, 0.4, 0.03]]);
  puff(ctx, out, at, 0.02, 0.35, "highpass", 2500);
};

/** L'explosion : un choc, un grondement qui s'éloigne, des morceaux qui retombent. */
const boum: Recipe = (ctx, out, at) => {
  tone(ctx, envelope(ctx, out, at, 1.1, 0.95, 0.004, 0.08), "sine", at, 1.1, [150, 62, 44, 36, 30]);
  puff(ctx, out, at, 0.12, 0.9, "highpass", 900);
  const rumble = filter(ctx, envelope(ctx, out, at, 1.7, 1.1, 0.006, 0.1), "lowpass", 1800);
  rumble.frequency.setValueAtTime(1800, at);
  rumble.frequency.exponentialRampToValueAtTime(90, at + 1.3);
  noise(ctx, rumble, at, 1.7);
  [0.5, 0.66, 0.79, 0.97, 1.08, 1.3].forEach((offset, i) => puff(ctx, out, at + offset, 0.05, 0.22 - i * 0.02, "bandpass", 1500 + ((i * 700) % 1900), 3));
};

/** Mort de la nuit, la même pour toutes les causes : un souffle qui monte, puis un coup sourd. */
const glas: Recipe = (ctx, out, at) => {
  tone(ctx, envelope(ctx, out, at, 1.3, 0.8, 0.005, 0.1), "sine", at, 1.3, [98, 58, 49, 46]);
  puff(ctx, out, at, 0.16, 0.6, "lowpass", 700);
  [50, 53, 56, 62].forEach((midi) => tone(ctx, filter(ctx, envelope(ctx, out, at, 1.2, 0.13, 0.01, 0.15), "lowpass", 900), "sawtooth", at, 1.2, [note(midi)]));
};

const tir: Recipe = (ctx, out, at) => {
  puff(ctx, out, at, 0.09, 1.1, "highpass", 700);
  puff(ctx, out, at, 0.5, 1, "lowpass", 1300);
  tone(ctx, envelope(ctx, out, at, 0.28, 0.8, 0.003, 0.05), "sine", at, 0.28, [210, 70, 45]);
  // L'écho.
  puff(ctx, out, at + 0.27, 0.4, 0.22, "lowpass", 800);
  puff(ctx, out, at + 0.55, 0.4, 0.09, "lowpass", 600);
};

/** Le cœur se fend, puis deux notes tristes. */
const coeur: Recipe = (ctx, out, at) => {
  [0, 0.05, 0.09].forEach((offset) => puff(ctx, out, at + offset, 0.04, 0.6, "bandpass", 1900 - offset * 9000, 2));
  ([[0.2, 0.42, 67], [0.62, 0.95, 63]] as const).forEach(([offset, length, midi]) => {
    const p = note(midi);
    const bow = filter(ctx, envelope(ctx, out, at + offset, length, 0.5, 0.09, 0.5), "lowpass", 1500);
    const sway = Array.from({ length: Math.round(length * 12) }, (_, i) => p * (i % 2 ? 1.008 : 0.992));
    tone(ctx, bow, "sawtooth", at + offset, length, [p * 1.03, ...sway, p * 0.96]);
  });
};

const lame: Recipe = (ctx, out, at) => {
  noise(ctx, filter(ctx, envelope(ctx, out, at, 0.13, 0.4, 0.1), "bandpass", 3600, 1.5), at, 0.13);
  strike(ctx, out, at + 0.13, 1480, 0.2, [[1, 1, 0.9], [1.47, 0.7, 0.7], [2.09, 0.6, 0.5], [3.3, 0.4, 0.3]]);
  puff(ctx, out, at + 0.13, 0.06, 0.7, "highpass", 2200);
};

/** Un sifflet qui descend, puis la casse. */
const chute: Recipe = (ctx, out, at) => {
  tone(ctx, envelope(ctx, out, at, 0.5, 0.34, 0.03), "sine", at, 0.5, [1500, 1250, 900, 420]);
  [0.56, 0.66, 0.73, 0.86].forEach((offset, i) => {
    puff(ctx, out, at + offset, 0.13, 0.8 - i * 0.15, "lowpass", 900 + i * 350);
    tone(ctx, envelope(ctx, out, at + offset, 0.14, 0.5 - i * 0.1, 0.004, 0.1), "triangle", at + offset, 0.14, [160 + i * 45, 80]);
  });
};

/** Roulement de tambour, puis le coup de théâtre. */
const demasque: Recipe = (ctx, out, at) => {
  for (let i = 0; i < 16; i++) puff(ctx, out, at + i * 0.04, 0.05, 0.12 + i * 0.018, "bandpass", 1700, 0.8);
  const hit = at + 0.65;
  puff(ctx, out, hit, 0.9, 0.35, "highpass", 5000);
  [52, 59, 64, 67, 70].forEach((midi) => tone(ctx, filter(ctx, envelope(ctx, out, hit, 0.8, 0.24, 0.01, 0.25), "lowpass", 2400), "sawtooth", hit, 0.8, [note(midi)]));
};

/** Une feuille qui tombe en voletant, puis se plaque. */
const papier: Recipe = (ctx, out, at) => {
  [0, 0.13, 0.25].forEach((offset, i) => noise(ctx, filter(ctx, envelope(ctx, out, at + offset, 0.13, 0.35, 0.05, 0.3), "bandpass", 1500 + i * 500, 1.2), at + offset, 0.13));
  puff(ctx, out, at + 0.36, 0.1, 0.9, "bandpass", 1000, 0.8);
  [0.46, 0.5, 0.56, 0.6, 0.68].forEach((offset, i) => puff(ctx, out, at + offset, 0.03, 0.3 - i * 0.04, "highpass", 3500));
};

export const recipes = {
  ciseaux, cloches, berceuse, victoire, tic: wood(1250), tac: wood(930), boum, glas, tir, coeur, lame, chute, demasque, papier,
} satisfies Record<string, Recipe>;

export type SoundName = keyof typeof recipes;
