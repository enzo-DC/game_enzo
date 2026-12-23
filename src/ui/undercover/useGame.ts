"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { themeIds, themePairs, type ThemeId } from "@/data/words";
import { beginRound, createGame, replay, type State, type UndercoverEvent } from "@/engine/undercover/game";
import { drawPair, type DealtWords } from "@/engine/undercover/words";
import type { Player } from "@/lib/players";
import { randomInt } from "@/lib/random";
import { clearGame, loadGame, loadOwnPairs, loadPlayedPairs, saveGame, savePlayedPairs } from "@/storage";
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
  const [game, setGame] = useState<Game | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    let active = true;
    loadGame("undercover")
      .catch(() => undefined)
      .then((saved) => {
        if (!active) return;
        setGame(readGame(saved));
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const state = useMemo<State | null>(() => (game ? replay(game.events) : null), [game]);

  const store = useCallback((next: Game) => {
    setGame(next);
    saveGame("undercover", next).then(() => setUnsaved(false), () => setUnsaved(true));
  }, []);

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

  return {
    loaded,
    unsaved,
    players: game?.players ?? [],
    state,
    send,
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
        if (state.config.newWordEachRound) send({ type: "words", words: await drawWords(game) });
        else send(beginRound(state, randomInt));
      }),
    replayGame: async () => {
      if (game && state) await start(game.players, state.config, game.themes, game.own);
    },
    abandon() {
      setGame(null);
      void clearGame("undercover").catch(() => {});
    },
  };
}
