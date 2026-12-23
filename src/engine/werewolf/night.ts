import { roleOf, roles } from "./roles";
import { inPlay, knownDead, living, powersOf } from "./state";
import type { Night, NightAction, RoleId, State, Step } from "./types";

type Call = { action: NightAction; role: RoleId; borrowed?: boolean };

const calls: readonly Call[] = roles
  .flatMap((role) => (role.night ?? []).map((action) => ({ action, role: role.id })))
  .sort((a, b) => a.action.order - b.action.order);
const afterActor = calls.findIndex((c) => c.action.key === "comedien-fin") + 1;

/** Ordre d'appel de cette nuit. Le Comédien joue son rôle emprunté juste après l'avoir choisi. */
function callsOf(state: State): readonly Call[] {
  if (!state.borrowed) return calls;
  const { role } = state.borrowed;
  const played = calls.filter((c) => c.role === role).map((c) => ({ ...c, borrowed: true }));
  return [...calls.slice(0, afterActor), ...played, ...calls.slice(afterActor)];
}

export const newNight = (number: number): Night => ({
  number, cursor: 0, answers: {}, attacks: [], shields: [], healed: [], poisoned: [],
  infected: [], question: null, captain: null,
});

function actorsOf(state: State, { action, role, borrowed }: Call) {
  if (borrowed) return living(state, [state.borrowed!.id]);
  return living(state, action.actors?.(state) ?? state.players.filter((id) => state.roles[id] === role && powersOf(state, id).length));
}

function appearance(state: State, call: Call): "act" | "bluff" | "skip" {
  const { action, role, borrowed } = call;
  if (action.nights && !action.nights(state.night.number)) return "skip";
  const actors = actorsOf(state, call);
  if (actors.length) return action.mode?.(state, actors) ?? "act";
  if (action.followUp || borrowed || !inPlay(state, role)) return "skip";
  // La table sait que le rôle est mort seulement si les cartes sont révélées.
  if (knownDead(state, role)) return "skip";
  return state.elderFell && state.options.revealRoles && roleOf(role).category === "village" ? "skip" : "bluff";
}

/** Avance jusqu'à la prochaine étape à jouer. `null` si la nuit est finie. */
export function seekStep(state: State): State | null {
  const tonight = callsOf(state);
  for (let cursor = state.night.cursor; cursor < tonight.length; cursor++) {
    if (appearance(state, tonight[cursor]) !== "skip") return { ...state, night: { ...state.night, cursor } };
  }
  return null;
}

export function nightStep(state: State): Step {
  const call = callsOf(state)[state.night.cursor];
  const { action, borrowed } = call;
  const bluff = appearance(state, call) === "bluff";
  const actors = bluff ? [] : actorsOf(state, call);
  const sleep = typeof action.sleep === "function" ? action.sleep(state, actors) : action.sleep;
  const base = {
    id: `nuit-${state.night.number}-${action.key}`,
    key: action.key,
    actors,
    bluff,
    say: borrowed && action.borrowedSay ? action.borrowedSay : typeof action.say === "string" ? action.say : action.say(state),
    sleep: sleep && borrowed ? "Le Comédien se rendort." : sleep,
  };
  if (bluff) return { ...base, notes: ["Fais semblant : attends quelques secondes."], choice: { type: "ack" } };
  const notes = [
    ...(action.notes?.(state) ?? []),
    ...(action.key === "loups" ? state.alive.flatMap((id) => roleOf(state.roles[id]).duringWolves ?? []) : []),
  ];
  const show = action.show?.(state);
  return { ...base, notes, choice: action.choice(state, actors), show, screenShown: action.screenShown || show !== undefined, flair: action.flair?.(state) };
}

export function answerNight(state: State, step: Step, picked: readonly string[]): State {
  const { action } = callsOf(state)[state.night.cursor];
  const noted: State = {
    ...state,
    night: { ...state.night, cursor: state.night.cursor + 1, answers: step.bluff ? state.night.answers : { ...state.night.answers, [action.key]: picked } },
  };
  if (step.bluff || !action.apply) return noted;
  const next = action.apply(noted, picked, step.actors);
  // Changer de rôle donne le camp de ce rôle et des pouvoirs neufs.
  const changed = next.players.filter((id) => next.roles[id] !== state.roles[id]);
  return changed.reduce<State>(
    (s, id) => ({ ...s, camps: { ...s.camps, [id]: roleOf(s.roles[id]).camp }, used: { ...s.used, [id]: [] } }),
    next,
  );
}
