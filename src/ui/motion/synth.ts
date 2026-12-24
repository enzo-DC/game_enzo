/** Briques des sons et des musiques, fabriqués par l'app : aucun fichier, donc rien à charger hors ligne ni aucun droit à payer. */

export const note = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Volume qui monte vite, tient, puis s'éteint, sans claquement. `hold` : part du son tenue avant de s'éteindre. */
export function envelope(ctx: BaseAudioContext, out: AudioNode, at: number, length: number, peak: number, attack = 0.01, hold = 0.7): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.setValueAtTime(peak, at + Math.max(attack, length * hold));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

export function filter(ctx: BaseAudioContext, out: AudioNode, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.connect(out);
  return node;
}

/** Souffle, toujours le même par contexte : une suite pseudo-aléatoire sans rapport avec les tirages du jeu. */
const breath = new WeakMap<BaseAudioContext, AudioBuffer>();
export function noise(ctx: BaseAudioContext, out: AudioNode, at: number, length: number) {
  let buffer = breath.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < data.length; i++) data[i] = ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
    breath.set(ctx, buffer);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(out);
  source.start(at);
  source.stop(at + length);
}

/** `pitches` : fréquences traversées pendant le son, à intervalles réguliers. */
export function tone(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, at: number, length: number, pitches: readonly number[]) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(pitches[0], at);
  pitches.slice(1).forEach((p, i) => osc.frequency.linearRampToValueAtTime(p, at + (length * (i + 1)) / (pitches.length - 1)));
  osc.connect(out);
  osc.start(at);
  osc.stop(at + length);
}

/** Note qui s'éteint toute seule : corde pincée, lame, cloche. `partials` : [rapport, force, durée]. */
export function strike(ctx: BaseAudioContext, out: AudioNode, at: number, pitch: number, level: number, partials: readonly (readonly [number, number, number])[], type: OscillatorType = "sine") {
  for (const [ratio, force, length] of partials) tone(ctx, envelope(ctx, out, at, length, level * force, 0.004, 0), type, at, length, [pitch * ratio]);
}

export const musicBox = [[1, 1, 1.5], [3.01, 0.32, 0.7], [5.4, 0.16, 0.28]] as const;
export const marimba = [[1, 1, 0.42], [3.93, 0.28, 0.12]] as const;
export const vibes = [[1, 1, 1.3], [4, 0.22, 0.5]] as const;
export const church = [[0.5, 0.5, 2.6], [1, 1, 2.1], [1.19, 0.55, 1.7], [1.5, 0.35, 1.3], [2, 0.6, 1.1], [2.52, 0.25, 0.7], [3.01, 0.2, 0.5], [4.17, 0.14, 0.3]] as const;

/** Corde grave pincée. */
export function bass(ctx: BaseAudioContext, out: AudioNode, at: number, midi: number, length: number, level: number) {
  const body = filter(ctx, envelope(ctx, out, at, length, level, 0.008, 0.15), "lowpass", 850);
  tone(ctx, body, "triangle", at, length, [note(midi)]);
  tone(ctx, body, "sawtooth", at, length, [note(midi) * 1.002]);
}

/** Souffle court et filtré : doigts qui claquent, balai, choc. */
export function puff(ctx: BaseAudioContext, out: AudioNode, at: number, length: number, level: number, type: BiquadFilterType, frequency: number, q = 1) {
  noise(ctx, filter(ctx, envelope(ctx, out, at, length, level, 0.003, 0), type, frequency, q), at, length);
}
