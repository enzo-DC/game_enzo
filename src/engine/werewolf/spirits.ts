import { hasUsed, holders, inPlay, isLonely, living, neighbours, wolves, isWolf } from "./state";
import type { Question, State } from "./types";
import { solitaryRoles } from "./solitary";

/** Questions de la Gitane : quand elles ont un sens, et leur réponse au matin. */
const questions: Record<Question, { makesSense: (state: State) => boolean; answer: (state: State) => boolean }> = {
  "trois-loups": { makesSense: () => true, answer: (s) => wolves(s).length >= 3 },
  "capitaine-entoure": {
    makesSense: (s) => s.captain !== null,
    answer: (s) => [s.night.captain!, ...neighbours(s, s.night.captain!)].some((id) => isWolf(s, id)),
  },
  "voyante-en-vie": { makesSense: (s) => inPlay(s, "voyante"), answer: (s) => living(s, holders(s, "voyante")).length > 0 },
  "solitaire-en-vie": { makesSense: (s) => solitaryRoles.some((role) => s.deck.includes(role)), answer: (s) => s.alive.some((id) => isLonely(s, id)) },
  "couple-uni": { makesSense: (s) => s.lovers.length === 2 && living(s, s.lovers).length === 2, answer: ({ lovers: [a, b], camps }) => camps[a] === camps[b] },
};

export const openQuestions = (state: State, id: string) =>
  (Object.keys(questions) as Question[]).filter((q) => !hasUsed(state, id, q) && questions[q].makesSense(state));

export const answerOf = (state: State, question: Question) => questions[question].answer(state);
