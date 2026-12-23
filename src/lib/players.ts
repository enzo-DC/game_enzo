export const MAX_NAME_LENGTH = 16;

/** L'ordre du tableau est l'ordre autour de la table, dans le sens horaire. */
export type Player = {
  id: string;
  name: string;
  present: boolean;
  /** Image carrée en data URL. */
  photo?: string;
};

export type NameProblem = "empty" | "long" | "duplicate";

const cleanName = (raw: string) => raw.trim().replace(/\s+/g, " ").normalize("NFC");
const sameName = (a: string, b: string) => a.toLocaleLowerCase("fr") === b.toLocaleLowerCase("fr");
const nameLength = (name: string) => [...new Intl.Segmenter("fr").segment(name)].length;

export function checkName(players: readonly Player[], raw: string, exceptId?: string): NameProblem | null {
  const name = cleanName(raw);
  if (!name) return "empty";
  if (nameLength(name) > MAX_NAME_LENGTH) return "long";
  return players.some((p) => p.id !== exceptId && sameName(p.name, name)) ? "duplicate" : null;
}

function validName(players: readonly Player[], raw: string, exceptId?: string): string {
  const problem = checkName(players, raw, exceptId);
  if (problem) throw new Error(`Nom refusé : ${problem}`);
  return cleanName(raw);
}

const update = (players: readonly Player[], id: string, change: Partial<Player>) =>
  players.map((p) => (p.id === id ? { ...p, ...change } : p));

export const addPlayer = (players: readonly Player[], name: string, id: string): Player[] => [
  ...players,
  { id, name: validName(players, name), present: true },
];

export const renamePlayer = (players: readonly Player[], id: string, name: string) =>
  update(players, id, { name: validName(players, name, id) });

export const setPresent = (players: readonly Player[], id: string, present: boolean) =>
  update(players, id, { present });

export const setPhoto = (players: readonly Player[], id: string, photo: string | undefined) =>
  update(players, id, { photo });

export const removePlayer = (players: readonly Player[], id: string) => players.filter((p) => p.id !== id);

export const presentPlayers = (players: readonly Player[]) => players.filter((p) => p.present);

export function movePlayer(players: readonly Player[], id: string, toIndex: number): Player[] {
  const moved = players.find((p) => p.id === id);
  if (!moved) return [...players];
  const rest = removePlayer(players, id);
  rest.splice(Math.max(0, toIndex), 0, moved);
  return rest;
}
