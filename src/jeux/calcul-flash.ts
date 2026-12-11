import type { Classe, Couleur } from "../domain/types";

// Calcul flash : séries de calcul mental organisées par procédure, comme le
// programme du cycle 2 (BO du 31 octobre 2024). Au CP, toutes les réponses
// restent entre 0 et 100 ; au CE1, jusqu'à 1 000.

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

  /* ----- CE1 ----- */
  "table-2": { nom: "Table de 2", generer: (r) => table(r, 2, "table-2") },
  "table-5": { nom: "Table de 5", generer: (r) => table(r, 5, "table-5") },
  "table-10": { nom: "Table de 10", generer: (r) => table(r, 10, "table-10") },
  "table-3": { nom: "Table de 3", generer: (r) => table(r, 3, "table-3") },
  "table-4": { nom: "Table de 4", generer: (r) => table(r, 4, "table-4") },
  "tables-a-trou": {
    nom: "Tables de 2 à 5 dans les deux sens",
    generer: (r) => {
      const t = entre(r, 2, 5);
      const n = entre(r, 1, 10);
      return r() < 0.5 ? q(`${t} × ? = ${t * n}`, n, "tables-a-trou") : q(`? × ${t} = ${t * n}`, n, "tables-a-trou");
    },
  },
  "plus-moins-9-11": {
    nom: "Ajouter ou retrancher 9, 11, 19, 21",
    generer: (r) => {
      const k = [9, 11, 19, 21][entre(r, 0, 3)];
      if (r() < 0.5) {
        const n = entre(r, 12, 99 - k);
        return q(`${n} + ${k} = ?`, n + k, "plus-moins-9-11");
      }
      const n = entre(r, k + 5, 99);
      return q(`${n} − ${k} = ?`, n - k, "plus-moins-9-11");
    },
  },
  "somme-2-chiffres": {
    nom: "Additionner deux nombres à deux chiffres",
    generer: (r) => {
      const a = entre(r, 12, 68);
      const b = entre(r, 11, 99 - a);
      return q(`${a} + ${b} = ?`, a + b, "somme-2-chiffres");
    },
  },
  "difference-2-chiffres": {
    nom: "Soustraire deux nombres à deux chiffres",
    generer: (r) => {
      const a = entre(r, 31, 99);
      const b = entre(r, 11, a - 6);
      return q(`${a} − ${b} = ?`, a - b, "difference-2-chiffres");
    },
  },
  "complement-100-ce1": {
    nom: "Compléments à 100",
    generer: (r) => {
      const n = entre(r, 11, 89);
      return q(`${n} + ? = 100`, 100 - n, "complement-100-ce1");
    },
  },
  "fois-10": {
    nom: "Multiplier par 10",
    generer: (r) => {
      const n = entre(r, 2, 99);
      return r() < 0.5 ? q(`${n} × 10 = ?`, n * 10, "fois-10") : q(`10 × ${n} = ?`, n * 10, "fois-10");
    },
  },
  centaines: {
    nom: "Ajouter ou retrancher des centaines",
    generer: (r) => {
      const c = entre(r, 1, 5) * 100;
      if (r() < 0.5) {
        const n = r() < 0.5 ? entre(r, 1, 4) * 100 : entre(r, 101, 999 - c);
        return q(`${n} + ${c} = ?`, n + c, "centaines");
      }
      const n = r() < 0.5 ? entre(r, c / 100 + 1, 9) * 100 : entre(r, c + 1, 999);
      return q(`${n} − ${c} = ?`, n - c, "centaines");
    },
  },
  "doubles-centaines": {
    nom: "Doubles et moitiés jusqu'à 1 000",
    generer: (r) => {
      const n = [15, 25, 30, 40, 45, 50, 60, 75, 100, 150, 200, 250, 300, 400, 500][entre(r, 0, 14)];
      return r() < 0.5 ? q(`Le double de ${n} = ?`, 2 * n, "doubles-centaines") : q(`La moitié de ${2 * n} = ?`, n, "doubles-centaines");
    },
  },
};

/** Une multiplication de la table de t, dans un sens ou dans l'autre (3 × 7, 7 × 3). */
function table(r: Rand, t: number, procedure: string): QuestionCalcul {
  const n = entre(r, 1, 10);
  return r() < 0.5 ? q(`${t} × ${n} = ?`, t * n, procedure) : q(`${n} × ${t} = ?`, t * n, procedure);
}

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

/**
 * CE1 : on reprend le CP en début d'année, puis les tables dans l'ordre 2-5-10,
 * puis 3-4 (voir docs/decisions.md), les calculs à deux chiffres et les centaines.
 */
export const PROCEDURES_CE1: Record<Exclude<Couleur, "blanche">, string[]> = {
  jaune: ["tables-addition", "egalites-a-trou", "complement-dizaine", "dizaines", "passer-dizaine"],
  orange: ["table-2", "table-5", "table-10", "doubles-50", "complement-100"],
  verte: ["plus-moins-9-11", "somme-2-chiffres", "complement-100-ce1", "table-2", "table-5"],
  bleue: ["table-3", "table-4", "fois-10", "difference-2-chiffres"],
  noire: ["table-2", "table-3", "table-4", "table-5", "table-10", "somme-2-chiffres", "difference-2-chiffres", "complement-100-ce1", "plus-moins-9-11", "fois-10"],
  // Au-delà : les centaines, les tables dans les deux sens, les doubles jusqu'à 1 000.
  rouge: ["centaines", "tables-a-trou", "doubles-centaines", "difference-2-chiffres"],
};

export function proceduresDe(classe: Classe | undefined, couleur: Exclude<Couleur, "blanche">): string[] {
  return (classe === "CE1" ? PROCEDURES_CE1 : PROCEDURES_PAR_CEINTURE)[couleur];
}

/** Une série de n questions pour une ceinture, sans deux questions identiques d'affilée. */
/**
 * Variantes du calcul mental, pour que chaque jeu ait son caractère :
 * - « equations » : le nombre à trouver est un terme du calcul (7 + ? = 12) ;
 * - « deux-termes » : seulement des calculs « a + b = ? » ou « a − b = ? ».
 */
export type VarianteCalcul = "equations" | "deux-termes";

const CALCUL_SIMPLE = /^(\d+) ([+−×]) (\d+) = \?$/;

/** « 7 + 5 = ? » devient « 7 + ? = 12 » ou « ? + 5 = 12 ». */
export function enEquation(question: QuestionCalcul, rand: Rand): QuestionCalcul {
  const m = question.enonce.match(CALCUL_SIMPLE);
  if (!m) return question;
  const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
  const resultat = question.reponse;
  return rand() < 0.5 ? { ...question, enonce: `${a} ${op} ? = ${resultat}`, reponse: b } : { ...question, enonce: `? ${op} ${b} = ${resultat}`, reponse: a };
}

export function serie(couleur: Exclude<Couleur, "blanche">, n: number, rand: Rand = Math.random, variante?: VarianteCalcul, classe?: Classe): QuestionCalcul[] {
  const procs = proceduresDe(classe, couleur);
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
  while (res.length < n) res.push(...serie(couleur, n - res.length, rand, undefined, classe).filter((q, k, a) => k === 0 || q.enonce !== a[k - 1].enonce));
  return res.slice(0, n);
}
