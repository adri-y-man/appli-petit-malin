import type { Couleur } from "../domain/types";

// Calcul flash : séries de calcul mental organisées par procédure, comme le
// programme de CP (BO du 31 octobre 2024). Toutes les réponses restent dans
// le champ numérique du CP : de 0 à 100.

export interface QuestionCalcul {
  /** Texte affiché, avec « ? » à la place du nombre cherché. */
  enonce: string;
  reponse: number;
  procedure: string;
}

type Rand = () => number;
const entre = (rand: Rand, min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

/** Une procédure du programme : un nom et un générateur de questions. */
interface Procedure {
  nom: string;
  generer: (rand: Rand) => QuestionCalcul;
}

const q = (enonce: string, reponse: number, procedure: string): QuestionCalcul => ({ enonce, reponse, procedure });

export const PROCEDURES: Record<string, Procedure> = {
  "complement-10": {
    nom: "Compléments à 10",
    generer: (r) => {
      const a = entre(r, 1, 9);
      return q(`${a} + ? = 10`, 10 - a, "complement-10");
    },
  },
  "plus-moins-1-2": {
    nom: "+1, +2, −1, −2",
    generer: (r) => {
      const k = entre(r, 1, 2);
      if (r() < 0.5) {
        const n = entre(r, 0, 18);
        return q(`${n} + ${k} = ?`, n + k, "plus-moins-1-2");
      }
      const n = entre(r, k, 20);
      return q(`${n} − ${k} = ?`, n - k, "plus-moins-1-2");
    },
  },
  "tables-addition-5": {
    nom: "Tables d'addition jusqu'à 5 + 5",
    generer: (r) => {
      const a = entre(r, 0, 5);
      const b = entre(r, 0, 5);
      return q(`${a} + ${b} = ?`, a + b, "tables-addition-5");
    },
  },
  "tables-addition": {
    nom: "Tables d'addition",
    generer: (r) => {
      const a = entre(r, 0, 10);
      const b = entre(r, 0, 10);
      return q(`${a} + ${b} = ?`, a + b, "tables-addition");
    },
  },
  "doubles-moities": {
    nom: "Doubles et moitiés jusqu'à 20",
    generer: (r) => {
      const n = entre(r, 1, 10);
      return r() < 0.5 ? q(`Le double de ${n} = ?`, 2 * n, "doubles-moities") : q(`La moitié de ${2 * n} = ?`, n, "doubles-moities");
    },
  },
  "plus-10": {
    nom: "Ajouter 10",
    generer: (r) => {
      const n = entre(r, 0, 89);
      return q(`${n} + 10 = ?`, n + 10, "plus-10");
    },
  },
  "egalites-a-trou": {
    nom: "Tables d'addition dans les deux sens",
    generer: (r) => {
      const a = entre(r, 0, 10);
      const b = entre(r, 0, 10);
      return r() < 0.5 ? q(`${a} + ? = ${a + b}`, b, "egalites-a-trou") : q(`${a + b} = ${a} + ?`, b, "egalites-a-trou");
    },
  },
  dizaines: {
    nom: "Ajouter ou soustraire 20, 30… 90",
    generer: (r) => {
      const d = entre(r, 2, 9) * 10;
      if (r() < 0.5) {
        const n = entre(r, 0, 100 - d);
        return q(`${n} + ${d} = ?`, n + d, "dizaines");
      }
      const n = entre(r, d, 100);
      return q(`${n} − ${d} = ?`, n - d, "dizaines");
    },
  },
  "complement-dizaine": {
    nom: "Complément à la dizaine supérieure",
    generer: (r) => {
      let n = entre(r, 11, 98);
      if (n % 10 === 0) n += 1;
      const sup = Math.ceil(n / 10) * 10;
      return q(`${n} + ? = ${sup}`, sup - n, "complement-dizaine");
    },
  },
  "passer-dizaine": {
    nom: "Ajouter en passant la dizaine (47 + 8)",
    generer: (r) => {
      const u = entre(r, 2, 9); // chiffre des unités, jamais 0
      const n = entre(r, 1, 8) * 10 + u; // de 12 à 89
      const k = entre(r, 10 - u + 1 > 9 ? 9 : 10 - u + 1, 9); // assez grand pour franchir la dizaine
      return q(`${n} + ${k} = ?`, n + k, "passer-dizaine");
    },
  },
  "retirer-dizaine": {
    nom: "Retirer en passant la dizaine (43 − 8)",
    generer: (r) => {
      const u = entre(r, 0, 7);
      const n = entre(r, 2, 9) * 10 + u; // de 20 à 97
      const k = entre(r, u + 2 > 9 ? 9 : u + 2, 9); // assez grand pour franchir la dizaine
      return q(`${n} − ${k} = ?`, n - k, "retirer-dizaine");
    },
  },
  "doubles-50": {
    nom: "Doubles et moitiés jusqu'à 100",
    generer: (r) => {
      const n = entre(r, 11, 50);
      return r() < 0.5 ? q(`Le double de ${n} = ?`, 2 * n, "doubles-50") : q(`La moitié de ${2 * n} = ?`, n, "doubles-50");
    },
  },
  "complement-100": {
    nom: "Compléments à 100 par dizaines",
    generer: (r) => {
      const n = entre(r, 1, 9) * 10;
      return q(`${n} + ? = 100`, 100 - n, "complement-100");
    },
  },
  "plus-9": {
    nom: "Ajouter 9",
    generer: (r) => {
      const n = entre(r, 1, 90);
      return q(`${n} + 9 = ?`, n + 9, "plus-9");
    },
  },
};

/** Procédures travaillées pour chaque ceinture de calcul mental du CP. */
export const PROCEDURES_PAR_CEINTURE: Record<Exclude<Couleur, "blanche">, string[]> = {
  jaune: ["complement-10", "plus-moins-1-2", "tables-addition-5"],
  orange: ["tables-addition", "doubles-moities", "plus-10"],
  verte: ["egalites-a-trou", "dizaines", "complement-dizaine"],
  bleue: ["passer-dizaine", "plus-9", "complement-dizaine"],
  noire: ["complement-10", "plus-moins-1-2", "tables-addition", "doubles-moities", "plus-10", "egalites-a-trou", "dizaines", "complement-dizaine", "passer-dizaine", "plus-9"],
  // Au-delà du programme : les mêmes notions, dans les deux sens et plus loin dans les nombres.
  rouge: ["retirer-dizaine", "doubles-50", "complement-100", "passer-dizaine", "egalites-a-trou"],
};

/** Une série de n questions pour une ceinture, sans deux questions identiques d'affilée. */
/**
 * Variantes du calcul mental, pour que chaque jeu ait son caractère :
 * - « equations » : le nombre à trouver est un terme du calcul (7 + ? = 12) ;
 * - « deux-termes » : seulement des calculs « a + b = ? » ou « a − b = ? ».
 */
export type VarianteCalcul = "equations" | "deux-termes";

const CALCUL_SIMPLE = /^(\d+) ([+−]) (\d+) = \?$/;

/** « 7 + 5 = ? » devient « 7 + ? = 12 » ou « ? + 5 = 12 ». */
export function enEquation(question: QuestionCalcul, rand: Rand): QuestionCalcul {
  const m = question.enonce.match(CALCUL_SIMPLE);
  if (!m) return question;
  const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
  const resultat = question.reponse;
  return rand() < 0.5 ? { ...question, enonce: `${a} ${op} ? = ${resultat}`, reponse: b } : { ...question, enonce: `? ${op} ${b} = ${resultat}`, reponse: a };
}

export function serie(couleur: Exclude<Couleur, "blanche">, n: number, rand: Rand = Math.random, variante?: VarianteCalcul): QuestionCalcul[] {
  const procs = PROCEDURES_PAR_CEINTURE[couleur];
  const res: QuestionCalcul[] = [];
  let essais = 0;
  while (res.length < n && essais < n * 40) {
    essais++;
    const proc = PROCEDURES[procs[Math.floor(rand() * procs.length)]];
    let question = proc.generer(rand);
    if (variante === "deux-termes" && !CALCUL_SIMPLE.test(question.enonce)) continue;
    if (variante === "equations") question = enEquation(question, rand);
    if (res.length && res[res.length - 1].enonce === question.enonce) continue;
    res.push(question);
  }
  // Ceinture sans calcul simple (rare) : on complète avec la série ordinaire.
  while (res.length < n) res.push(...serie(couleur, n - res.length, rand).filter((q, k, a) => k === 0 || q.enonce !== a[k - 1].enonce));
  return res.slice(0, n);
}
