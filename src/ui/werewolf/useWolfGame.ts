"use client";

import { useMemo } from "react";
import { createGame, replay, undo, type WolfEvent } from "@/engine/werewolf/game";
import type { GameOptions, RoleId } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { randomInt } from "@/lib/random";
import { useSavedGame } from "@/ui/shared/useSavedGame";

type Game = { players: Player[]; events: WolfEvent[] };

/** Une sauvegarde illisible vaut « pas de partie ». */
function readGame(saved: unknown): Game | null {
  try {
    const game = saved as Game;
    replay(game.events);
    return Array.isArray(game.players) ? game : null;
  } catch {
    return null;
  }
}

export function useWolfGame() {
  const { game, loaded, unsaved, store, abandon } = useSavedGame("loup-garou", readGame);
  const state = useMemo(() => (game ? replay(game.events) : null), [game]);
  const events = game?.events ?? [];
  const before = undo(events);

  return {
    loaded,
    unsaved,
    abandon,
    state,
    events,
    players: game?.players ?? [],
    canUndo: before !== null,
    send(event: WolfEvent) {
      if (game) store({ ...game, events: [...game.events, event] });
    },
    undo() {
      if (game && before) store({ ...game, events: before });
    },
    start(players: Player[], composition: readonly RoleId[], options: GameOptions) {
      store({ players, events: createGame(players.map((p) => p.id), composition, options, randomInt) });
    },
  };
}

export type WolfGame = ReturnType<typeof useWolfGame>;
