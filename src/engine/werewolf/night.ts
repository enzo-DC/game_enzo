import { roleOf, roles } from "./roles";
import { holders, living } from "./state";
import type { Night, NightAction, RoleId, State, Step } from "./types";

const actions = roles
  .flatMap((role) => (role.night ?? []).map((action) => ({ action, role: role.id })))
  .sort((a, b) => a.action.order - b.action.order);

export const newNight = (number: number): Night => ({
  number, cursor: 0, answers: {}, attacks: [], shields: [], healed: [], poisoned: [],
});

const actorsOf = (state: State, action: NightAction, role: RoleId) =>
  living(state, action.actors?.(state) ?? holders(state, role).filter((id) => !state.powerless.includes(id)));

function appearance(state: State, action: NightAction, role: RoleId): "act" | "bluff" | "skip" {
  if (action.nights && !action.nights(state.night.number)) return "skip";
  const actors = actorsOf(state, action, role);
  if (actors.length) return action.mode?.(state, actors) ?? "act";
  if (action.followUp) return "skip";
  if (![...state.deck, ...state.center].includes(role)) return "skip";
  // La table sait que le rôle est mort seulement si les cartes sont révélées.
  const owners = holders(state, role);
  const knownDead = owners.length > 0 && living(state, owners).length === 0 && state.options.revealRoles;
  return knownDead ? "skip" : "bluff";
}

/** Avance jusqu'à la prochaine étape à jouer. `null` si la nuit est finie. */
export function seekStep(state: State): State | null {
  for (let cursor = state.night.cursor; cursor < actions.length; cursor++) {
    const { action, role } = actions[cursor];
    if (appearance(state, action, role) !== "skip") return { ...state, night: { ...state.night, cursor } };
  }
  return null;
}

export function nightStep(state: State): Step {
  const { action, role } = actions[state.night.cursor];
  const bluff = appearance(state, action, role) === "bluff";
  const actors = bluff ? [] : actorsOf(state, action, role);
  const base = {
    id: `nuit-${state.night.number}-${action.key}`,
    key: action.key,
    actors,
    bluff,
    say: typeof action.say === "string" ? action.say : action.say(state),
    sleep: typeof action.sleep === "function" ? action.sleep(state, actors) : action.sleep,
  };
  if (bluff) return { ...base, notes: ["Fais semblant : attends quelques secondes."], choice: { type: "ack" } };
  const notes = [
    ...(action.notes?.(state) ?? []),
    ...(action.key === "loups" ? state.alive.flatMap((id) => roleOf(state.roles[id]).duringWolves ?? []) : []),
  ];
  return { ...base, notes, choice: action.choice(state, actors), show: action.show?.(state) };
}

export function answerNight(state: State, step: Step, picked: readonly string[]): State {
  const { action } = actions[state.night.cursor];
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
