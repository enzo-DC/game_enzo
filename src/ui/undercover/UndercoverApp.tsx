"use client";

import { useState } from "react";
import { PlayersScreen } from "@/ui/shared/players/PlayersScreen";
import { Screen } from "@/ui/shared/Screen";
import { Game } from "./Game";
import { OwnWords } from "./OwnWords";
import { Setup } from "./Setup";
import { useGame } from "./useGame";

type View = "resume" | "setup" | "players" | "words" | "game";

export function UndercoverApp() {
  const game = useGame();
  const [chosen, setView] = useState<View | null>(null);
  if (!game.loaded) return <Screen title="Undercover" world="undercover">{null}</Screen>;

  const ongoing = game.state !== null && game.state.phase !== "end";
  const view = chosen ?? (ongoing ? "resume" : "setup");

  if (view === "game" && game.state) {
    return <Game game={game} state={game.state} onSetup={() => { game.abandon(); setView("setup"); }} />;
  }
  if (view === "players") {
    return (
      <Screen title="Joueurs" world="undercover" onBack={() => setView("setup")}>
        <button type="button" className="btn btn-wide" onClick={() => setView("setup")}>C’est bon</button>
        <PlayersScreen />
      </Screen>
    );
  }
  if (view === "words") {
    return (
      <Screen title="Mes mots" world="undercover" onBack={() => setView("setup")}>
        <OwnWords />
      </Screen>
    );
  }
  if (view === "resume") {
    return (
      <Screen title="Undercover" world="undercover">
        <p>Une partie est en cours avec {game.players.map((p) => p.name).join(", ")}.</p>
        <button type="button" className="btn btn-wide" onClick={() => setView("game")}>Reprendre la partie</button>
        <button type="button" className="btn btn-wide btn-quiet" onClick={() => { game.abandon(); setView("setup"); }}>
          Abandonner et en faire une autre
        </button>
      </Screen>
    );
  }
  return (
    <Screen title="Undercover" world="undercover">
      <Setup
        onPlayers={() => setView("players")}
        onWords={() => setView("words")}
        onStart={async (players, settings) => {
          await game.start(players, settings, settings.themes, settings.own);
          setView("game");
        }}
      />
    </Screen>
  );
}
