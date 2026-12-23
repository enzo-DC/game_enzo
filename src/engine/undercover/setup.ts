export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;

export type Counts = { undercovers: number; whites: number };
export type ConfigProblem = "few-players" | "many-players" | "no-infiltrator" | "few-civilians";

const SMALL_TABLES: Record<number, [undercovers: number, whites: number]> = {
  3: [1, 0], 4: [1, 0], 5: [1, 1], 6: [1, 1], 7: [2, 1], 8: [2, 1], 9: [3, 1], 10: [3, 1],
};

export function recommended(players: number): Counts {
  const [undercovers, whites] = SMALL_TABLES[players] ?? [Math.min(6, Math.floor(players / 3)), players >= 14 ? 2 : 1];
  return { undercovers, whites };
}

export function configProblem(players: number, { undercovers, whites }: Counts): ConfigProblem | null {
  if (players < MIN_PLAYERS) return "few-players";
  if (players > MAX_PLAYERS) return "many-players";
  const infiltrators = undercovers + whites;
  if (infiltrators < 1) return "no-infiltrator";
  return players - infiltrators <= infiltrators ? "few-civilians" : null;
}
