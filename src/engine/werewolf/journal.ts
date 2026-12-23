import { apply, currentStep, replay, type WolfEvent } from "./game";

export type JournalEntry = {
  /** « nuit 2 » ou « jour 2 ». */
  when: string;
  /** Clé de l'étape, ou de la correction : « en-vie », « mort », « capitaine ». */
  key: string;
  actors: readonly string[];
  picked: readonly string[];
};

/** Tous les choix de la partie, dans l'ordre. Les simples annonces n'y sont pas. */
export function journal(events: readonly WolfEvent[]): JournalEntry[] {
  const entries: JournalEntry[] = [];
  let state = replay(events.slice(0, 1));
  for (const event of events.slice(1)) {
    const when = `${state.stage} ${state.night.number}`;
    if (event.type === "answer") {
      const step = currentStep(state)!;
      if (step.choice.type !== "ack") entries.push({ when, key: step.key, actors: step.actors, picked: event.picked });
    } else if (event.type === "judge") {
      entries.push({ when, key: "juge-signe", actors: [], picked: [] });
    } else if (event.type === "correct") {
      entries.push({ when, key: event.alive ? "en-vie" : "mort", actors: [], picked: [event.id] });
    } else if (event.type === "captain") {
      entries.push({ when, key: "capitaine", actors: [], picked: event.id ? [event.id] : [] });
    }
    state = apply(state, event);
  }
  return entries;
}
