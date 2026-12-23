import { MAX_NAME_LENGTH, type NameProblem } from "@/lib/players";

export const nameProblemText: Record<NameProblem, string> = {
  empty: "Écris un nom.",
  long: `Choisis un nom de ${MAX_NAME_LENGTH} caractères maximum.`,
  duplicate: "Ce nom est déjà pris. Ajoute une initiale, par exemple.",
};
