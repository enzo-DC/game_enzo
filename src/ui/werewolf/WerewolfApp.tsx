"use client";

import { useState } from "react";
import { PlayersScreen } from "@/ui/shared/players/PlayersScreen";
import { Screen } from "@/ui/shared/Screen";
import { Game } from "./Game";
import { Setup } from "./Setup";
import { useWolfGame } from "./useWolfGame";

type View = "resume" | "setup" | "players" | "game";
const TITLE = "Loup-Garou";

export function WerewolfApp() {
  const game = useWolfGame();
  const [chosen, setView] = useState<View | null>(null);
  if (!game.loaded) return <Screen title={TITLE} world="loup-garou">{null}</Screen>;

  const ongoing = game.state !== null && game.state.stage !== "fin";
  const view = chosen ?? (ongoing ? "resume" : "setup");
  const leave = () => {
    game.abandon();
    setView("setup");
  };

  if (view === "game" && game.state) return <Game game={game} state={game.state} onSetup={leave} />;
  if (view === "players") {
    return (
      <Screen title="Joueurs" world="loup-garou" onBack={() => setView("setup")}>
        <button type="button" className="btn btn-wide" onClick={() => setView("setup")}>C’est bon</button>
        <PlayersScreen />
      </Screen>
    );
  }
  if (view === "resume") {
    return (
      <Screen title={TITLE} world="loup-garou">
        <p>Une partie est en cours avec {game.players.map((p) => p.name).join(", ")}.</p>
        <button type="button" className="btn btn-wide" onClick={() => setView("game")}>Reprendre la partie</button>
        <button type="button" className="btn btn-wide btn-quiet" onClick={leave}>Abandonner et en faire une autre</button>
      </Screen>
    );
  }
  return (
    <Screen title={TITLE} world="loup-garou">
      <Setup
        onPlayers={() => setView("players")}
        onStart={(players, { captain, revealRoles }, composition) => {
          game.start(players, composition, { captain, revealRoles });
          setView("game");
        }}
      />
    </Screen>
  );
}
