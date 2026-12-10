// Verrou parental : une question qu'un enfant de primaire ne sait pas résoudre de tête.
// Apple et Google l'exigent pour la catégorie Enfants avant l'espace parent,
// un achat ou un lien externe.

export interface QuestionVerrou {
  texte: string;
  reponse: number;
}

/** rand : fonction qui renvoie un nombre dans [0, 1[ (Math.random par défaut). */
export function questionVerrou(rand: () => number = Math.random): QuestionVerrou {
  const a = 12 + Math.floor(rand() * 8); // 12 à 19
  const b = 11 + Math.floor(rand() * 9); // 11 à 19
  return { texte: `Combien font ${a} × ${b} ?`, reponse: a * b };
}

export function verifierVerrou(q: QuestionVerrou, saisie: string): boolean {
  const n = Number(saisie.trim());
  return Number.isInteger(n) && n === q.reponse;
}
