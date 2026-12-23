"use client";

import { useMemo, useRef } from "react";
import { themeIds, themePairs, type ThemeId } from "@/data/words";
import { beginRound, createGame, dealWords, replay, undo, type State, type UndercoverEvent } from "@/engine/undercover/game";
import { drawPair, type DealtWords } from "@/engine/undercover/words";
import type { Player } from "@/lib/players";
import { randomInt } from "@/lib/random";
import { loadOwnPairs, loadPlayedPairs, savePlayedPairs } from "@/storage";
import { useSavedGame } from "@/ui/shared/useSavedGame";
import type { Settings } from "./settings";

type Game = { players: Player[]; events: UndercoverEvent[]; themes: ThemeId[]; own: boolean };

async function drawWords({ themes, own }: Pick<Game, "themes" | "own">): Promise<DealtWords> {
  const pool = [...themes.flatMap(themePairs), ...(own ? await loadOwnPairs().catch(() => []) : [])];
  const { pair, played } = drawPair(pool.length ? pool : themeIds.flatMap(themePairs), await loadPlayedPairs().catch(() => []), randomInt);
  await savePlayedPairs(played).catch(() => {});
  return pair;
}

/** Une sauvegarde illisible vaut « pas de partie ». */
function readGame(saved: unknown): Game | null {
  try {
    const game = saved as Game;
    replay(game.events);
    return Array.isArray(game.players) && Array.isArray(game.themes) ? game : null;
  } catch {
    return null;
  }
}

export function useGame() {
  const { game, loaded, unsaved, store, abandon } = useSavedGame("undercover", readGame);
  const busy = useRef(false);
  const state = useMemo<State | null>(() => (game ? replay(game.events) : null), [game]);

  function send(...events: UndercoverEvent[]) {
    if (game) store({ ...game, events: [...game.events, ...events] });
  }

  /** Évite deux tirages si on touche deux fois le bouton. */
  async function once(run: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    try {
      await run();
    } finally {
      busy.current = false;
    }
  }

  const start = (players: Player[], config: Pick<Settings, "undercovers" | "whites" | "newWordEachRound" | "revealRoles">, themes: ThemeId[], own: boolean) =>
    once(async () => {
      const words = await drawWords({ themes, own });
      const { undercovers, whites, newWordEachRound, revealRoles } = config;
      const events = createGame(players.map((p) => p.id), { undercovers, whites, newWordEachRound, revealRoles }, words, randomInt);
      store({ players, events, themes, own });
    });

  const before = undo(game?.events ?? []);

  return {
    loaded,
    unsaved,
    players: game?.players ?? [],
    state,
    /** Change à chaque action, annulation comprise. */
    moves: game?.events.length ?? 0,
    canUndo: before !== null,
    send,
    undo() {
      if (game && before) store({ ...game, events: before });
    },
    start,
    seen(id: string) {
      if (!game) return;
      const events: UndercoverEvent[] = [...game.events, { type: "seen", id }];
      const next = replay(events);
      const all = next.alive.every((p) => next.deal.seen.includes(p));
      store({ ...game, events: all ? [...events, beginRound(next, randomInt)] : events });
    },
    nextRound: () =>
      once(async () => {
        if (!game || !state) return;
        if (state.config.newWordEachRound) send(dealWords(state, await drawWords(game), randomInt));
        else send(beginRound(state, randomInt));
      }),
    replayGame: async () => {
      if (game && state) await start(game.players, state.config, game.themes, game.own);
    },
    abandon,
  };
}
