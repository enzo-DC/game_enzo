"use client";

import Link from "next/link";
import { useState } from "react";
import { wordFor, type State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { Cut } from "@/ui/art/Cut";
import { useMusic } from "@/ui/motion/sound";
import { SoundToggle } from "@/ui/motion/SoundToggle";
import { Fallen } from "@/ui/scenes/Fallen";
import type { Manner } from "@/ui/scenes/manners";
import { Scenes, useScenes } from "@/ui/scenes/Scenes";
import { Deal } from "@/ui/shared/Deal";
import { KeepAwake } from "@/ui/shared/KeepAwake";
import { Modal } from "@/ui/shared/Modal";
import { PassPhone } from "@/ui/shared/PassPhone";
import { PlayerTile } from "@/ui/shared/players/PlayerTile";
import { Screen } from "@/ui/shared/Screen";
import { SecretCard } from "@/ui/shared/SecretCard";
import { useBackGesture } from "@/ui/shared/useBackGesture";
import { End } from "./End";
import { Guess, Missed } from "./Guess";
import { roleName } from "./roleName";
import { SecretWord } from "./SecretWord";
import styles from "./undercover.module.css";
import type { useGame } from "./useGame";
import { Vote } from "./Vote";

type Props = { game: ReturnType<typeof useGame>; state: State; onSetup: () => void };

/** Sans rôle annoncé, tout le monde part de la même façon : la scène ne doit rien dire. */
function leaving(state: State, id: string): Manner {
  const role = state.roles[id];
  if (role === "white") return "feuille";
  if (!state.config.revealRoles && state.phase !== "end") return "secret";
  return role === "civil" ? "innocent" : "masque";
}

export function Game({ game, state, onSetup }: Props) {
  useMusic(null);
  const scenes = useScenes();
  const [quitting, setQuitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  /** Moment où la table est passée au vote. Oublié dès qu'il se passe autre chose. */
  const [votingAt, setVotingAt] = useState<number | null>(null);
  const voting = state.phase === "talk" && votingAt === game.moves;
  const player = (id: string) => game.players.find((p) => p.id === id)!;
  const alive = state.alive.map(player);
  const title = state.phase === "end" ? "Fin de partie" : state.round === 0 || state.phase === "deal" ? "Les cartes" : `Manche ${state.round}`;

  // Le dernier éliminé a sa scène aussi, avant l'écran de fin.
  const gone = state.phase === "out" || (state.phase === "end" && state.winner !== "white") ? state.lastOut : null;
  if (gone) scenes.cue(`${game.moves}-${gone}`, [{ name: "mort", player: player(gone), manner: leaving(state, gone) }]);

  function undo() {
    if (voting) return setVotingAt(null);
    // Une élimination annulée ramène au vote, pas aux indices.
    if (state.phase !== "missed") setVotingAt(game.moves - 1);
    game.undo();
  }

  const back = () => (reviewing ? setReviewing(false) : setQuitting(!quitting));
  useBackGesture(back);

  function content() {
    if (reviewing) {
      return <Review players={alive} state={state} onDone={() => setReviewing(false)} />;
    }
    switch (state.phase) {
      case "deal":
        return (
          <>
            {state.round > 0 && <p className={styles.notice}>Nouveau mot, mais chacun garde le même rôle.</p>}
            <Deal
              players={state.turns.map(player)}
              cardCount={state.deck.length}
              deal={state.deal}
              onPick={(id, card) => game.send({ type: "pick", id, card })}
              onSeen={game.seen}
              look="espion"
              renderCard={(_, p) => <Word state={state} id={p.id} />}
            />
          </>
        );
      case "talk":
        return (
          <Vote
            key={game.moves}
            state={state}
            player={player}
            voting={voting}
            onVote={() => setVotingAt(game.moves)}
            onOut={(id) => { setVotingAt(null); game.send({ type: "eliminate", id }); }}
            onNobody={() => { setVotingAt(null); game.send({ type: "nobody" }); }}
            onReview={() => setReviewing(true)}
          />
        );
      case "guess":
        return <Guess player={player(state.lastOut!)} words={state.words} onGuess={(text, correct) => game.send({ type: "guess", text, correct })} />;
      case "missed":
        return (
          <Missed
            player={player(state.lastOut!)}
            guess={state.guess!}
            word={state.words.civil}
            onContest={() => game.send({ type: "contest" })}
            onAccept={() => game.send({ type: "accept" })}
          />
        );
      case "out":
        return <Out state={state} player={state.lastOut ? player(state.lastOut) : null} onNext={game.nextRound} />;
      case "end":
        // L'écran de fin attend : sinon sa fête se jouerait cachée derrière la scène.
        return scenes.queue.length ? null : <End state={state} player={player} onReplay={game.replayGame} onSetup={onSetup} />;
    }
  }

  return (
    <Screen title={title} world="undercover" actions={(voting || game.canUndo) && !reviewing && <button type="button" className="paper" onClick={undo}>Annuler</button>} onBack={back}>
      {game.unsaved && <p role="alert" className={styles.problem}>Le téléphone n’arrive pas à sauvegarder. Ne ferme pas l’app avant la fin.</p>}
      {content()}
      <Scenes scenes={scenes} />
      {state.phase !== "end" && <KeepAwake quiet={state.phase !== "deal" || state.round > 0 || state.deal.seen.length > 0} />}
      {quitting && (
        <Modal title="Quitter la partie ?" onClose={() => setQuitting(false)}>
          {state.phase !== "end" && <p>Si tu reviens à l’accueil, tu pourras la reprendre plus tard.</p>}
          <button type="button" className="btn btn-wide" onClick={() => setQuitting(false)}>Continuer à jouer</button>
          <Link href="/" replace className="btn btn-wide btn-quiet">Revenir à l’accueil</Link>
          <SoundToggle />
          <button type="button" className="btn btn-wide btn-danger" onClick={onSetup}>Abandonner la partie</button>
        </Modal>
      )}
    </Screen>
  );
}

/** Même mise en page pour tous : seul le texte change, et un Civil ne se distingue pas d'un Undercover. */
function Word({ state, id }: { state: State; id: string }) {
  const word = wordFor(state, id);
  return word === null ? (
    <SecretWord intro="Tu n’as pas de mot" word="Mister White" help="Écoute et fais semblant." />
  ) : (
    <SecretWord intro="Ton mot" word={word} help="Donne un indice sans le dire." />
  );
}

function Out({ state, player, onNext }: { state: State; player: Player | null; onNext: () => void }) {
  const role = player && state.roles[player.id];
  return (
    <>
    <section className={styles.center}>
      {player && role ? (
        <>
          <div className={styles.gone}><Fallen player={player} manner={leaving(state, player.id)} /></div>
          <Cut size={3}>{`${player.name} quitte la partie`}</Cut>
          <p className={styles.big}>
            {role === "white" ? "Mister White a raté son mot." : state.config.revealRoles ? `Son rôle : ${roleName[role]}` : "Son rôle reste secret."}
          </p>
        </>
      ) : (
        <Cut size={3.6}>Tout le monde reste</Cut>
      )}
      <p>{state.alive.length} joueurs encore en jeu.</p>
    </section>
    <div className={styles.dock}>
      <button type="button" className="btn btn-wide" onClick={onNext}>
        {state.config.newWordEachRound ? "Distribuer le nouveau mot" : "Manche suivante"}
      </button>
    </div>
    </>
  );
}

function Review({ players, state, onDone }: { players: Player[]; state: State; onDone: () => void }) {
  const [chosen, setChosen] = useState<Player | null>(null);
  const [ready, setReady] = useState(false);
  if (!chosen) {
    return (
      <section className={styles.block}>
        <Cut size={2.8}>{"Qui veut revoir sa carte\u00a0?"}</Cut>
        <div className={styles.targets}>
          {players.map((p) => (
            <PlayerTile key={p.id} player={p} onPick={() => setChosen(p)} />
          ))}
        </div>
      </section>
    );
  }
  if (!ready) return <PassPhone player={chosen} onReady={() => setReady(true)} />;
  return (
    <section className={styles.secret}>
      <SecretCard title={`La carte de ${chosen.name}`} look="espion" onSeen={() => {}}><Word state={state} id={chosen.id} /></SecretCard>
      <button type="button" className="btn btn-wide" onClick={onDone}>C’est bon</button>
    </section>
  );
}
