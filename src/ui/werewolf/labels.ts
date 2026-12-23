import { roleOf, roles } from "@/engine/werewolf/roles";
import type { Camp, Cause, Outcome, RoleId, Side, State } from "@/engine/werewolf/types";

export const campName: Record<Camp, string> = { village: "Camp du village", loups: "Camp des loups", solitaire: "Joue en solitaire" };

export const causeName: Record<Cause, string> = {
  loups: "les loups",
  potion: "la potion de mort",
  vote: "le vote du village",
  chasseur: "le tir du Chasseur",
  chagrin: "le chagrin d’amour",
  differee: "une mort annoncée",
  narrateur: "une correction du narrateur",
};

export const outcomeText: Record<Outcome, string> = {
  killed: "victime des loups",
  saved: "visé par les loups, mais la Sorcière a donné sa potion de vie",
  shielded: "visé par les loups, mais sous protection",
  poisoned: "victime de la potion de mort",
  delayed: "mort annoncée la nuit dernière",
};

export const winnerText: Record<Side, [title: string, text: string]> = {
  village: ["Le village gagne", "Tous les Loups-Garous sont tombés."],
  loups: ["Les loups gagnent", "Le village n’a pas su les arrêter."],
  amoureux: ["Les Amoureux gagnent", "Ils sont les deux derniers en vie."],
  personne: ["Personne ne gagne", "Il n’y a plus aucun survivant."],
};

/** Bouton de validation, selon l'étape. */
const actions: Record<string, (names: string) => string> = {
  voleur: (n) => `Prendre ${n}`,
  cupidon: (n) => `Unir ${n}`,
  voyante: (n) => `Voir la carte de ${n}`,
  loups: (n) => `Dévorer ${n}`,
  "potion-vie": (n) => `Sauver ${n}`,
  "potion-mort": (n) => `Empoisonner ${n}`,
  chasseur: (n) => `Tirer sur ${n}`,
  election: (n) => `Élire ${n}`,
  succession: (n) => `Nommer ${n}`,
  vote: (n) => `Éliminer ${n}`,
  "second-vote": (n) => `Éliminer ${n}`,
};
export const actionLabel = (key: string, names: string) => (actions[key] ?? ((n: string) => `Choisir ${n}`))(names);

export const optionLabel: Record<string, string> = { terminer: "Terminer, les loups gagnent", continuer: "Continuer la partie" };

/** Ligne du journal, selon l'étape. */
const entries: Record<string, string> = {
  voleur: "Le Voleur prend",
  cupidon: "Amoureux",
  voyante: "La Voyante regarde",
  loups: "Les loups visent",
  "potion-vie": "Potion de vie",
  "potion-mort": "Potion de mort",
  chasseur: "Le Chasseur tire sur",
  election: "Élection du Capitaine",
  succession: "Nouveau Capitaine",
  vote: "Vote du village",
  "second-vote": "Second vote",
  "fin-anticipee": "Fin proposée",
  "en-vie": "Correction, en vie",
  mort: "Correction, mort",
  capitaine: "Correction, Capitaine",
};
export const entryLabel = (key: string) => entries[key] ?? key;

export const list = (names: readonly string[]) => new Intl.ListFormat("fr").format(names);

/** Rôle à illustrer pour une étape, s'il y en a un. */
export const roleForStep = (key: string): RoleId | undefined =>
  roles.find((r) => r.id === key || r.night?.some((a) => a.key === key))?.id;

const powerNames: Record<string, string> = { "potion-vie": "Potion de vie utilisée", "potion-mort": "Potion de mort utilisée" };

/** Tout ce que le narrateur doit savoir d'un joueur, en plus de son rôle. */
export function statuses(state: State, id: string): string[] {
  const { camps, roles: current, captain, lovers, used, powerless } = state;
  return [
    ...(captain === id ? ["Capitaine"] : []),
    ...(lovers.includes(id) ? ["En couple"] : []),
    ...(camps[id] !== roleOf(current[id]).camp ? [campName[camps[id]]] : []),
    ...(used[id] ?? []).map((power) => powerNames[power] ?? power),
    ...(powerless.includes(id) ? ["Sans pouvoir"] : []),
  ];
}

/** Phrase entre guillemets, avec des espaces insécables : jamais de « ? » seul à la ligne. */
export const spoken = (text: string) => `«\u00a0${text.replace(/ ([?!:;])/g, "\u00a0$1")}\u00a0»`;
