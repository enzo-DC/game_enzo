"use client";

import Link from "next/link";
import { useState } from "react";
import { wordFor, type State } from "@/engine/undercover/game";
import type { Player } from "@/lib/players";
import { Deal } from "@/ui/shared/Deal";
import { KeepAwake } from "@/ui/shared/KeepAwake";
import { Modal } from "@/ui/shared/Modal";
import { PassPhone } from "@/ui/shared/PassPhone";
import { Avatar } from "@/ui/shared/players/Avatar";
import { Screen } from "@/ui/shared/Screen";
import { SecretCard } from "@/ui/shared/SecretCard";
import { End } from "./End";
import { Guess, Missed } from "./Guess";
import { roleName } from "./roleName";
import styles from "./undercover.module.css";
import type { useGame } from "./useGame";
import { Vote } from "./Vote";

type Props = { game: ReturnType<typeof useGame>; state: State; onSetup: () => void };

export function Game({ game, state, onSetup }: Props) {
  const [quitting, setQuitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  /** Moment où la table est passée au vote. Oublié dès qu'il se passe autre chose. */
  const [votingAt, setVotingAt] = useState<number | null>(null);
  const voting = state.phase === "talk" && votingAt === game.moves;
  const player = (id: string) => game.players.find((p) => p.id === id)!;
  const alive = state.alive.map(player);
  const title = state.phase === "end" ? "Fin de partie" : state.round === 0 || state.phase === "deal" ? "Les cartes" : `Manche ${state.round}`;

  function undo() {
    if (voting) return setVotingAt(null);
    // Une élimination annulée ramène au vote, pas aux indices.
    if (state.phase !== "missed") setVotingAt(game.moves - 1);
    game.undo();
  }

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
        return <End state={state} player={player} onReplay={game.replayGame} onSetup={onSetup} />;
    }
  }

  return (
    <Screen title={title} world="undercover" actions={(voting || game.canUndo) && !reviewing && <button type="button" onClick={undo}>Annuler</button>} onBack={() => (reviewing ? setReviewing(false) : setQuitting(true))}>
      {game.unsaved && <p role="alert" className={styles.problem}>Le téléphone n’arrive pas à sauvegarder. Ne ferme pas l’app avant la fin.</p>}
      {content()}
      {state.phase !== "end" && <KeepAwake />}
      {quitting && (
        <Modal title="Quitter la partie ?" onClose={() => setQuitting(false)}>
          {state.phase !== "end" && <p>Si tu reviens à l’accueil, tu pourras la reprendre plus tard.</p>}
          <button type="button" className="btn btn-wide" onClick={() => setQuitting(false)}>Continuer à jouer</button>
          <Link href="/" className="btn btn-wide btn-quiet">Revenir à l’accueil</Link>
          <button type="button" className="btn btn-wide btn-danger" onClick={onSetup}>Abandonner la partie</button>
        </Modal>
      )}
    </Screen>
  );
}

/** Même mise en page pour tous : seul le texte change, et un Civil ne se distingue pas d'un Undercover. */
function Word({ state, id }: { state: State; id: string }) {
  const word = wordFor(state, id);
  return (
    <>
      <span className={styles.wordIntro}>{word === null ? "Tu n’as pas de mot" : "Ton mot"}</span>
      <strong className={styles.word}>{word ?? "Mister White"}</strong>
      <span className={styles.wordHelp}>{word === null ? "Écoute et fais semblant." : "Donne un indice sans le dire."}</span>
    </>
  );
}

function Out({ state, player, onNext }: { state: State; player: Player | null; onNext: () => void }) {
  const role = player && state.roles[player.id];
  return (
    <section className={styles.center}>
      {player && role ? (
        <>
          <Avatar player={player} large />
          <h2>{player.name} quitte la partie</h2>
          <p className={styles.big}>
            {role === "white" ? "Mister White a raté son mot." : state.config.revealRoles ? `Son rôle : ${roleName[role]}` : "Son rôle reste secret."}
          </p>
        </>
      ) : (
        <h2>Tout le monde reste</h2>
      )}
      <p>{state.alive.length} joueurs encore en jeu.</p>
      <button type="button" className="btn btn-wide" onClick={onNext}>
        {state.config.newWordEachRound ? "Distribuer le nouveau mot" : "Manche suivante"}
      </button>
    </section>
  );
}

function Review({ players, state, onDone }: { players: Player[]; state: State; onDone: () => void }) {
  const [chosen, setChosen] = useState<Player | null>(null);
  const [ready, setReady] = useState(false);
  if (!chosen) {
    return (
      <section className={styles.block}>
        <h2>Qui veut revoir sa carte ?</h2>
        <div className={styles.targets}>
          {players.map((p) => (
            <button key={p.id} type="button" className={styles.target} onClick={() => setChosen(p)}>
              <Avatar player={p} /><span>{p.name}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }
  if (!ready) return <PassPhone player={chosen} onReady={() => setReady(true)} />;
  return (
    <section className={styles.block}>
      <SecretCard onSeen={() => {}}><Word state={state} id={chosen.id} /></SecretCard>
      <button type="button" className="btn btn-wide" onClick={onDone}>C’est bon</button>
    </section>
  );
}
