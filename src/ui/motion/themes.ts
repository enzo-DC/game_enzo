import { bass, filter, envelope, marimba, musicBox, noise, note, puff, strike, tone, vibes } from "./synth";

export type ThemeName = "accueil" | "undercover" | "loup-garou";

type Sound = (ctx: BaseAudioContext, out: AudioNode, at: number) => void;
/** Pose un son dans le tour. `long` : il dure plus de trois secondes. */
type Add = (at: number, sound: Sound, long?: boolean) => void;

type Theme = {
  /** Durée d'un tour, en secondes : la musique tourne en boucle sans couture. */
  length: number;
  /** Pour que les trois musiques paraissent aussi fortes. */
  level: number;
  write: (add: Add) => void;
};

/** [temps, note] : une mélodie s'écrit en temps depuis le début du tour. */
type Line = readonly (readonly [beat: number, midi: number])[];

/** L'accueil : un air de fête sautillant, contrebasse et marimba. */
const accueil: Theme = (() => {
  const beat = 60 / 116;
  /** Deuxième moitié du temps en retard : ça balance. */
  const swing = (b: number) => (Math.floor(b) + (b % 1 >= 0.5 ? 0.64 : (b % 1) * 1.28)) * beat;
  const chords = [[41, 57, 60, 62], [38, 57, 60, 66], [43, 58, 62, 65], [36, 58, 60, 64], [41, 57, 60, 62], [38, 57, 60, 66], [43, 58, 62, 64], [41, 57, 60, 65]] as const;
  const tune: Line = [
    [0, 81], [0.5, 77], [1.5, 79], [2, 77], [3, 72], [4, 78], [4.5, 74], [5.5, 81], [6.5, 78],
    [8, 82], [8.5, 79], [9.5, 77], [10, 74], [11, 77], [12, 76], [12.5, 79], [13.5, 82], [14.5, 79],
    [16, 81], [16.5, 77], [17.5, 79], [18, 77], [19, 84], [20, 82], [20.5, 81], [21.5, 78], [22.5, 74],
    [24, 79], [24.5, 82], [25.5, 81], [26, 79], [27, 76], [28, 77], [29.5, 72], [30, 77],
  ];
  return {
    length: 32 * beat,
    level: 1.35,
    write(add) {
      chords.forEach(([root, ...chord], bar) => {
        const b = bar * 4;
        add(swing(b), (ctx, out, at) => bass(ctx, out, at, root, 0.42, 0.5));
        add(swing(b + 2), (ctx, out, at) => bass(ctx, out, at, root + 7 - (root > 40 ? 12 : 0), 0.42, 0.42));
        for (const k of [1, 3]) {
          chord.forEach((midi) => add(swing(b + k), (ctx, out, at) => strike(ctx, out, at, note(midi), 0.075, [[1, 1, 0.16], [2, 0.5, 0.1]], "triangle")));
          add(swing(b + k), (ctx, out, at) => puff(ctx, out, at, 0.07, 0.12, "bandpass", 2100, 1.2));
        }
        for (const k of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]) add(swing(b + k), (ctx, out, at) => puff(ctx, out, at, 0.035, k % 1 ? 0.045 : 0.025, "highpass", 6500));
      });
      tune.forEach(([b, midi]) => add(swing(b), (ctx, out, at) => strike(ctx, out, at, note(midi), 0.24, marimba)));
    },
  };
})();

/** Undercover : une filature, contrebasse qui marche et doigts qui claquent. */
const undercover: Theme = (() => {
  const beat = 60 / 108;
  const swing = (b: number) => (Math.floor(b) + (b % 1 ? 0.66 : 0)) * beat;
  const walk = [
    40, 43, 47, 49, 50, 49, 47, 42, 40, 43, 47, 49, 52, 50, 47, 46,
    45, 48, 52, 54, 55, 52, 48, 47, 42, 45, 48, 52, 47, 45, 42, 39,
  ];
  const tune: Line = [
    [2.5, 76], [3, 79], [3.5, 82], [4, 81], [6.5, 79], [7, 76],
    [10.5, 74], [11, 76], [12.5, 70], [13, 71],
    [18.5, 81], [19, 84], [19.5, 87], [20, 86], [22, 84], [22.5, 81],
    [25, 81], [25.5, 78], [26.5, 76], [28, 75], [29.5, 78], [30, 83],
  ];
  return {
    length: 32 * beat,
    level: 0.95,
    write(add) {
      walk.forEach((midi, b) => {
        add(swing(b), (ctx, out, at) => bass(ctx, out, at, midi, 0.5, 0.5));
        if (b % 2) add(swing(b), (ctx, out, at) => puff(ctx, out, at, 0.09, 0.42, "bandpass", 1900, 2.2));
        add(swing(b), (ctx, out, at) => puff(ctx, out, at, 0.09, 0.03, "highpass", 5000));
        if (b % 2) add(swing(b + 0.5), (ctx, out, at) => puff(ctx, out, at, 0.05, 0.035, "highpass", 6000));
      });
      tune.forEach(([b, midi]) => add(swing(b), (ctx, out, at) => strike(ctx, out, at, note(midi), 0.15, vibes)));
      // Un accord feutré au début de chaque phrase, comme un rideau qu'on écarte.
      ([[0, [55, 59, 66]], [8, [55, 59, 64]], [16, [55, 60, 66]], [24, [52, 57, 60]], [28, [51, 57, 59]]] as const).forEach(([b, chord]) =>
        chord.forEach((midi) => add(b * beat, (ctx, out, at) => tone(ctx, filter(ctx, envelope(ctx, out, at, 1.6, 0.045, 0.12, 0.3), "lowpass", 1100), "sawtooth", at, 1.6, [note(midi)]))));
    },
  };
})();

/** Loup-Garou : une boîte à musique inquiétante, une valse la nuit, et un loup au loin. */
const loupGarou: Theme = (() => {
  const beat = 60 / 104;
  const chords = [[38, 57, 62, 65], [38, 57, 62, 65], [43, 58, 62, 67], [38, 57, 62, 65], [34, 58, 62, 65], [43, 58, 62, 67], [33, 57, 61, 64], [33, 55, 61, 64], [38, 57, 62, 65], [39, 58, 63, 67], [33, 55, 61, 64], [38, 57, 62, 65]] as const;
  const tune: Line = [
    [0, 74], [1, 77], [2, 81], [3, 80], [4, 81], [6, 82], [7, 81], [8, 79], [9, 81], [11, 77],
    [12, 77], [13, 74], [14, 70], [15, 67], [16, 70], [17, 74], [18, 73], [19, 76], [20, 79], [21, 76], [23, 73],
    [24, 74], [25, 77], [26, 81], [27, 82], [28, 79], [29, 75], [30, 73], [31, 76], [32, 73], [33, 74],
  ];
  return {
    length: 36 * beat,
    level: 1.35,
    write(add) {
      chords.forEach(([root, ...chord], bar) => {
        const b = bar * 3;
        add(b * beat, (ctx, out, at) => bass(ctx, out, at, root, 0.8, 0.42));
        for (const k of [1, 2]) chord.forEach((midi) => add((b + k) * beat, (ctx, out, at) => strike(ctx, out, at, note(midi), 0.05, [[1, 1, 0.22], [2, 0.4, 0.12]], "triangle")));
      });
      tune.forEach(([b, midi]) => add(b * beat, (ctx, out, at) => strike(ctx, out, at, note(midi), 0.21, musicBox)));
      // Le vent, en trois souffles qui se recouvrent.
      [0, 12, 24].forEach((b, i) => add(b * beat, (ctx, out, at) => {
        const wind = filter(ctx, envelope(ctx, out, at, 11.8 * beat, 0.11, 4.5 * beat, 0.5), "bandpass", 380 + i * 90, 2.5);
        noise(ctx, wind, at, 11.8 * beat);
      }, true));
      add(33.2 * beat, (ctx, out, at) => {
        const throat = filter(ctx, envelope(ctx, out, at, 1.5, 0.09, 0.3, 0.45), "lowpass", 1200);
        tone(ctx, throat, "triangle", at, 1.5, [290, 430, 520, 530, 524, 470, 340]);
      });
    },
  };
})();

export const themes: Readonly<Record<ThemeName, Theme>> = { accueil, undercover, "loup-garou": loupGarou };

/** Assez pour ces instruments, et deux fois moins de mémoire que la qualité CD. */
const RATE = 24000;

/** Plus long son court, en secondes, avec ce qui résonne après. */
const TAIL = 3;
const SLICE = 2;

/**
 * Calcule un tour par petits morceaux : tout d'un coup, chaque note pèserait pendant toute la durée du calcul.
 * Ce qui résonne après la fin est reporté au début, donc la boucle n'a pas de couture.
 */
export async function renderTheme(name: ThemeName): Promise<AudioBuffer> {
  const { length, level, write } = themes[name];
  const total = Math.round(length * RATE);
  const loop = new AudioBuffer({ length: total, sampleRate: RATE, numberOfChannels: 1 });
  const mix = loop.getChannelData(0);
  const slices = new Map<number, { at: number; sound: Sound }[]>();
  write((at, sound, long) => {
    const slice = long ? -1 : Math.floor(at / SLICE);
    slices.set(slice, [...(slices.get(slice) ?? []), { at, sound }]);
  });
  for (const [slice, sounds] of slices) {
    const from = slice < 0 ? 0 : slice * SLICE;
    const ctx = new OfflineAudioContext(1, Math.ceil((slice < 0 ? length + 1 : SLICE + TAIL) * RATE), RATE);
    for (const { at, sound } of sounds) sound(ctx, ctx.destination, at - from);
    const part = (await ctx.startRendering()).getChannelData(0);
    const offset = Math.round(from * RATE);
    for (let i = 0; i < part.length; i++) mix[(offset + i) % total] += part[i] * level;
  }
  return loop;
}
