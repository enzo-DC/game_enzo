import { roleOf, roles } from "@/engine/werewolf/roles";
import type { Camp, Cause, News, Outcome, RoleCategory, RoleId, Side, State, Step } from "@/engine/werewolf/types";

export const campName: Record<Camp, string> = { village: "Camp du village", loups: "Camp des loups", solitaire: "Joue en solitaire" };

export const causeName: Record<Cause, string> = {
  loups: "les loups",
  potion: "la potion de mort",
  vote: "le vote du village",
  chasseur: "le tir du Chasseur",
  chagrin: "le chagrin d’amour",
  differee: "l’épée rouillée du Chevalier",
  egalite: "l’égalité au vote",
  narrateur: "une correction du narrateur",
};

export const outcomeText: Record<Outcome, string> = {
  killed: "victime des loups",
  saved: "visé par les loups, mais la Sorcière a donné sa potion de vie",
  shielded: "visé par les loups, mais sous protection",
  poisoned: "victime de la potion de mort",
  delayed: "victime de l’épée rouillée du Chevalier",
  survived: "visé par les loups, mais l’Ancien survit à la première attaque",
  infected: "infection : ce joueur devient loup et garde son pouvoir. Préviens-le en secret",
};

export const winnerText: Record<Side, [title: string, text: string]> = {
  village: ["Le village gagne", "Tous les Loups-Garous sont tombés."],
  loups: ["Les loups gagnent", "Le village n’a pas su les arrêter."],
  amoureux: ["Les Amoureux gagnent", "Ils sont les deux derniers en vie."],
  "loup-blanc": ["Le Loup-Garou Blanc gagne", "Il ne reste que lui."],
  flute: ["Le Joueur de Flûte gagne", "Tous les survivants sont sous son charme."],
  ange: ["L’Ange gagne", "Il voulait mourir le premier jour, c’est fait."],
  sectaire: ["L’Abominable Sectaire gagne", "Le groupe opposé a disparu."],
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
  salvateur: (n) => `Protéger ${n}`,
  renard: (n) => `Flairer ${n}`,
  corbeau: (n) => `Accuser ${n}`,
  comedien: (n) => `Jouer ${n}`,
  "enfant-sauvage": (n) => `Prendre ${n} pour modèle`,
  "infect-pere": (n) => `Infecter ${n}`,
  "grand-mechant": (n) => `Dévorer aussi ${n}`,
  "loup-blanc": (n) => `Dévorer ${n}`,
  "joueur-flute": (n) => `Charmer ${n}`,
  sectaire: () => "Valider ce groupe",
  "bouc-emissaire": () => "Valider les votants",
  election: (n) => `Élire ${n}`,
  succession: (n) => `Nommer ${n}`,
  vote: (n) => `Éliminer ${n}`,
  "second-vote": (n) => `Éliminer ${n}`,
};
export const tieLabel = (scapegoat: boolean) => (scapegoat ? "Égalité, le Bouc émissaire meurt" : "Égalité, on revote");

export const actionLabel = (key: string, names: string) => (actions[key] ?? ((n: string) => `Choisir ${n}`))(names);

/** Bouton pour ne pas agir : il répond à la question posée. */
const passes: Record<string, string> = {
  "potion-vie": "Garder la potion",
  "potion-mort": "Garder la potion",
  voleur: "Garder sa carte",
  comedien: "Ne rien jouer",
  "infect-pere": "Ne pas infecter",
};
export const passLabel = (key: string) => passes[key] ?? "Ne rien faire";

export const optionLabel: Record<string, string> = {
  terminer: "Terminer, les loups gagnent",
  continuer: "Continuer la partie",
  village: "Le village",
  loups: "Les loups",
  oui: "La Servante prend la carte",
  non: "La Servante refuse",
  "trois-loups": "Reste-t-il au moins trois loups ?",
  "capitaine-entoure": "Y a-t-il un loup parmi le Capitaine et ses deux voisins ?",
  "voyante-en-vie": "La Voyante est-elle encore en vie ?",
  "solitaire-en-vie": "Un joueur solitaire est-il encore en vie ?",
  "couple-uni": "Les Amoureux sont-ils du même camp ?",
};

/** Annonce du matin, à lire à tout le village. */
export function newsText(news: News, name: (id: string) => string): string {
  switch (news.key) {
    case "ours":
      return news.growls ? "L’ours grogne !" : "L’ours ne grogne pas.";
    case "esprits":
      return `La Gitane a demandé aux esprits : ${optionLabel[news.question]} Ils répondent : ${news.answer ? "oui" : "non"}.`;
    case "corbeau":
      return `Le Corbeau accuse ${name(news.player)} : deux voix de plus contre ce joueur au prochain vote.`;
  }
}

export const categoryName: Record<RoleCategory, string> = {
  loups: "Les loups",
  village: "Le village",
  changeant: "Peuvent changer de camp",
  solitaire: "Jouent en solitaire",
};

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
  salvateur: "Le Salvateur protège",
  renard: "Le Renard flaire",
  corbeau: "Le Corbeau accuse",
  comedien: "Le Comédien joue",
  gitane: "La Gitane demande",
  "enfant-sauvage": "Modèle de l’Enfant sauvage",
  "chien-loup": "Camp du Chien-Loup",
  "infect-pere": "L’Infect Père des Loups infecte",
  "grand-mechant": "Le Grand Méchant Loup vise aussi",
  "loup-blanc": "Le Loup-Garou Blanc dévore",
  "joueur-flute": "Le Joueur de Flûte charme",
  sectaire: "Groupe opposé au Sectaire",
  "bouc-emissaire": "Le Bouc émissaire laisse voter",
  servante: "Réponse de la Servante",
  "juge-signe": "Le Juge bègue fait son signe",
  "en-vie": "Correction, en vie",
  mort: "Correction, mort",
  capitaine: "Correction, Capitaine",
};
const picksRole = ["voleur", "comedien"];
const picksOption = ["fin-anticipee", "chien-loup", "gitane", "servante"];

export function entryText(key: string, picked: readonly string[], name: (id: string) => string): string {
  const label = entries[key] ?? key;
  if (key === "juge-signe") return label;
  const isRole = picksRole.includes(key);
  const isOption = picksOption.includes(key);
  if (!picked.length) return `${label} : ${isRole || isOption ? "rien" : "personne"}`;
  return `${label} : ${list(picked.map((id) => (isRole ? roleOf(id as RoleId).name : isOption ? optionLabel[id] : name(id))))}`;
}

export const list = (names: readonly string[]) => new Intl.ListFormat("fr").format(names);

/** Rôle à illustrer pour une étape, s'il y en a un. */
export const roleForStep = (key: string): RoleId | undefined =>
  roles.find((r) => r.id === key || r.night?.some((a) => a.key === key))?.id;

/** Qui agit pendant l'étape, à afficher à côté des noms. */
export function callerName(state: State, step: Step): string {
  const [first] = step.actors;
  if (step.key === "amoureux") return "Les Amoureux";
  if (step.key === "charmes") return "Joueurs charmés";
  if (step.key === "succession") return "Le Capitaine";
  if (step.key === "loups") return "Les loups";
  // Le Comédien joue sous le nom d'un autre rôle.
  if (first && state.roles[first] === "comedien") return "Le Comédien";
  const role = roleForStep(step.key) ?? (first && state.roles[first]);
  return role ? roleOf(role).name : "";
}

/** Titre des joueurs à toucher, pour ne pas les confondre avec ceux qui agissent. */
export function targetsTitle(step: Step, max: number, count: number): string {
  if (step.key === "potion-vie") return count > 1 ? "Victimes des loups" : "Victime des loups";
  return max > 1 ? "Joueurs désignés" : "Joueur désigné";
}

const powerNames: Record<string, string> = {
  "potion-vie": "Potion de vie utilisée",
  "potion-mort": "Potion de mort utilisée",
  infection: "Infection utilisée",
  "seconde-vie": "A déjà survécu aux loups",
  "second-vote": "Second vote déjà demandé",
};

/** Tout ce que le narrateur doit savoir d'un joueur, en plus de son rôle. */
export function statuses(state: State, id: string, name: (id: string) => string): string[] {
  const { camps, roles: current, captain, lovers, used, powerless, models, borrowed } = state;
  return [
    ...(captain === id ? ["Capitaine"] : []),
    ...(lovers.includes(id) ? ["En couple"] : []),
    ...(camps[id] !== roleOf(current[id]).camp ? [campName[camps[id]]] : []),
    ...(models[id] ? [`Modèle : ${name(models[id])}`] : []),
    ...(borrowed?.id === id ? [`Joue ${roleOf(borrowed.role).name} jusqu’à la nuit prochaine`] : []),
    ...(state.charmed.includes(id) ? ["Sous le charme de la Flûte"] : []),
    ...(state.sect.includes(id) ? ["Groupe opposé au Sectaire"] : []),
    ...(state.raven === id ? ["Deux voix de plus au vote"] : []),
    ...(state.unmasked.includes(id) ? ["Ne vote plus"] : []),
    ...(state.veiled.includes(id) ? ["Rôle inconnu de la table"] : []),
    ...(used[id] ?? []).flatMap((power) => powerNames[power] ?? []),
    ...(powerless.includes(id) ? ["Sans pouvoir"] : []),
  ];
}

/** Phrase entre guillemets, avec des espaces insécables : jamais de « ? » seul à la ligne. */
export const spoken = (text: string) => `«\u00a0${text.replace(/ ([?!:;])/g, "\u00a0$1")}\u00a0»`;
