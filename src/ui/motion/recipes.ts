/** Sons fabriqués par l'app : aucun fichier à charger, rien à attendre hors ligne. */
type Recipe = (ctx: BaseAudioContext, out: AudioNode, at: number) => void;

export type SoundName = "ciseaux" | "coq" | "victoire";

/** Volume qui monte vite puis s'éteint, sans claquement. */
function envelope(ctx: BaseAudioContext, out: AudioNode, at: number, length: number, peak: number, attack = 0.01): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.setValueAtTime(peak, at + Math.max(attack, length * 0.7));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

function filter(ctx: BaseAudioContext, out: AudioNode, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.connect(out);
  return node;
}

function noise(ctx: BaseAudioContext, out: AudioNode, at: number, length: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Suite pseudo-aléatoire : un simple souffle, sans rapport avec les tirages du jeu.
  let seed = 7;
  for (let i = 0; i < data.length; i++) data[i] = ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(out);
  source.start(at);
}

function tone(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, at: number, length: number, pitches: readonly number[]) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(pitches[0], at);
  pitches.slice(1).forEach((p, i) => osc.frequency.linearRampToValueAtTime(p, at + (length * (i + 1)) / (pitches.length - 1)));
  osc.connect(out);
  osc.start(at);
  osc.stop(at + length);
}

/** Trois coups : les lames glissent, puis se ferment. */
const ciseaux: Recipe = (ctx, out, at) => {
  [0, 0.21, 0.42].forEach((offset) => {
    const start = at + offset;
    noise(ctx, filter(ctx, envelope(ctx, out, start, 0.11, 0.22, 0.07), "bandpass", 5200, 1.4), start, 0.11);
    noise(ctx, filter(ctx, envelope(ctx, out, start + 0.1, 0.045, 0.7, 0.002), "highpass", 3000), start + 0.1, 0.045);
    tone(ctx, envelope(ctx, out, start + 0.1, 0.06, 0.08, 0.002), "triangle", start + 0.1, 0.06, [2900, 2500]);
  });
};

/** Co-co-ri-co : quatre cris, le dernier long et qui retombe. */
const coq: Recipe = (ctx, out, at) => {
  const cries: readonly [offset: number, length: number, pitches: readonly number[]][] = [
    [0, 0.12, [430, 560, 520]],
    [0.15, 0.11, [520, 640, 600]],
    [0.29, 0.2, [640, 860, 800]],
    [0.52, 0.62, [760, 980, 940, 860, 620, 430]],
  ];
  for (const [offset, length, pitches] of cries) {
    const start = at + offset;
    const voice = envelope(ctx, out, start, length, 1.3, 0.02);
    // Trois bosses dans le timbre : un gosier, pas un klaxon.
    ([[950, 0.9], [1900, 0.7], [3100, 0.35]] as const).forEach(([frequency, level]) => {
      const mix = ctx.createGain();
      mix.gain.value = level;
      mix.connect(voice);
      tone(ctx, filter(ctx, mix, "bandpass", frequency, 4), "sawtooth", start, length, pitches);
    });
  }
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

export const recipes: Readonly<Record<SoundName, Recipe>> = { ciseaux, coq, victoire };
