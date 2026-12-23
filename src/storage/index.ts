import { openDB, type IDBPDatabase } from "idb";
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
  return Array.isArray(value) ? value.filter(isPlayer) : [];
}
export const savePlayers = (players: readonly Player[]) => write("players", players);

export const loadSettings = (game: GameId) => read(`settings:${game}`);
export const saveSettings = (game: GameId, settings: unknown) => write(`settings:${game}`, settings);

export const loadGame = (game: GameId) => read(`game:${game}`);
export const saveGame = (game: GameId, state: unknown) => write(`game:${game}`, state);
export const clearGame = async (game: GameId) => (await db()).delete(STORE, `game:${game}`);

export const clearAll = async () => (await db()).clear(STORE);

/** Demande au navigateur de ne pas effacer les données. Sans effet s'il refuse. */
export async function requestPersistence(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // L'app marche quand même : le navigateur pourra seulement faire le ménage.
  }
}
