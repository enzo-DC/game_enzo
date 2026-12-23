import { themeIds, type ThemeId } from "@/data/words";
import { configProblem, recommended, type Counts } from "@/engine/undercover/setup";

export type Settings = Counts & {
  /** Nombre de joueurs pour lequel la répartition a été choisie. */
  players: number;
  newWordEachRound: boolean;
  revealRoles: boolean;
  themes: ThemeId[];
  own: boolean;
};

/** Relit les réglages sauvegardés. La répartition revient au conseil si le nombre de joueurs a changé. */
export function readSettings(saved: unknown, players: number): Settings {
  const s = (typeof saved === "object" && saved !== null ? saved : {}) as Partial<Settings>;
  const counts = { undercovers: Number(s.undercovers), whites: Number(s.whites) };
  const keep = s.players === players && configProblem(players, counts) === null && Number.isInteger(counts.undercovers + counts.whites);
  return {
    ...(keep ? counts : recommended(players)),
    players,
    newWordEachRound: s.newWordEachRound === true,
    revealRoles: s.revealRoles !== false,
    themes: Array.isArray(s.themes) ? themeIds.filter((id) => s.themes!.includes(id)) : [...themeIds],
    own: s.own !== false,
  };
}
