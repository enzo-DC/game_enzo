import { openDB, type IDBPDatabase } from "idb";
import type { WordPair } from "@/engine/undercover/words";
import type { Player } from "@/lib/players";

export type GameId = "undercover" | "loup-garou";

const STORE = "kv";
let connection: Promise<IDBPDatabase> | undefined;

function db(): Promise<IDBPDatabase> {
  connection ??= openDB("jeux-soiree", 1, {
    upgrade: (database) => void database.createObjectStore(STORE),
    // Le navigateur peut couper la connexion en arrière-plan : on la rouvrira.
    terminated: () => (connection = undefined),
  }).catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}

const read = async (key: string): Promise<unknown> => (await db()).get(STORE, key);
const write = async (key: string, value: unknown) => void (await (await db()).put(STORE, value, key));

const isPlayer = (value: unknown): value is Player => {
  const p = value as Player | null;
  return typeof p?.id === "string" && typeof p.name === "string" && typeof p.present === "boolean";
};

export async function loadPlayers(): Promise<Player[]> {
  const value = await read("players");
  if (!Array.isArray(value)) return [];
  const players = value.filter(isPlayer).map(({ id, name, present, face }): Player => ({ id, name, present, ...(face !== undefined && { face }) }));
  // Une ancienne version gardait des photos : elles ne servent plus, on les efface du téléphone.
  if (value.some((p) => p?.photo)) await savePlayers(players).catch(() => {});
  return players;
}
export const savePlayers = (players: readonly Player[]) => write("players", players);

export const loadSettings = (game: GameId) => read(`settings:${game}`);
export const saveSettings = (game: GameId, settings: unknown) => write(`settings:${game}`, settings);

export const loadGame = (game: GameId) => read(`game:${game}`);
export const saveGame = (game: GameId, state: unknown) => write(`game:${game}`, state);
export const clearGame = async (game: GameId) => (await db()).delete(STORE, `game:${game}`);

const isPair = (value: unknown): value is WordPair => {
  const p = value as WordPair | null;
  return typeof p?.id === "string" && Array.isArray(p.words) && p.words.length === 2 && p.words.every((w) => typeof w === "string");
};

/** Paires ajoutées par les joueurs. */
export async function loadOwnPairs(): Promise<WordPair[]> {
  const value = await read("words:own");
  return Array.isArray(value) ? value.filter(isPair) : [];
}
export const saveOwnPairs = (pairs: readonly WordPair[]) => write("words:own", pairs);

/** Paires déjà jouées, de la plus ancienne à la plus récente. */
export async function loadPlayedPairs(): Promise<string[]> {
  const value = await read("words:played");
  return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
}
export const savePlayedPairs = (ids: readonly string[]) => write("words:played", ids);

export const clearAll = async () => (await db()).clear(STORE);

/** Son des animations : activé tant qu'il n'a pas été coupé. */
export const loadSound = async () => (await read("sound")) !== false;
export const saveSound = (on: boolean) => write("sound", on);

/** Demande au navigateur de ne pas effacer les données. Sans effet s'il refuse. */
export async function requestPersistence(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // L'app marche quand même : le navigateur pourra seulement faire le ménage.
  }
}
