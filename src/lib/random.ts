type Uint32Source = () => number;

const cryptoUint32: Uint32Source = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** Entier équitable entre 0 inclus et `max` exclu. */
export function randomInt(max: number, next: Uint32Source = cryptoUint32): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32) throw new RangeError(`max invalide : ${max}`);
  // Au-delà de ce seuil, le modulo favoriserait les petites valeurs : on retire.
  const limit = 2 ** 32 - (2 ** 32 % max);
  let value = next();
  while (value >= limit) value = next();
  return value % max;
}

/** Mélange de Fisher-Yates, sans modifier la liste reçue. */
export function shuffle<T>(list: readonly T[], rng: (max: number) => number = randomInt): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
