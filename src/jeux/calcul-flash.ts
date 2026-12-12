import type { Classe, Couleur } from "../domain/types";

// Calcul flash : séries de calcul mental organisées par procédure, comme le
// programme du cycle 2 (BO du 31 octobre 2024). Au CP, toutes les réponses
// restent entre 0 et 100 ; au CE1, jusqu'à 1 000 ; au CE2, jusqu'à 10 000.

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
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => [`table-${t}`, { nom: `Table de ${t}`, generer: (r: Rand) => table(r, t, `table-${t}`) }])),
  "tables-a-trou": {
    // Programme : « 4 × … = 12 ; 5 × 3 = … ; 10 = 2 × … », A et B entre 0 et 10.
    nom: "Les tables de multiplication dans les deux sens",
    generer: (r) => {
      const t = entre(r, 2, 10);
      const n = entre(r, 1, 10);
      const k = r();
      if (k < 0.4) return q(`${t} × ? = ${t * n}`, n, "tables-a-trou");
      if (k < 0.7) return q(`${t * n} = ${t} × ?`, n, "tables-a-trou");
      return q(`${t} × ${n} = ?`, t * n, "tables-a-trou");
    },
  },
  "doubles-ce1": {
    // Les listes du programme de CE1.
    nom: "Doubles et moitiés à connaitre",
    generer: (r) => {
      if (r() < 0.5) {
        const n = [...Array.from({ length: 15 }, (_, k) => k + 1), 20, 25, 30, 35, 40, 45, 50, 100, 150, 200, 250, 300, 500][entre(r, 0, 27)];
        return q(`Le double de ${n} = ?`, 2 * n, "doubles-ce1");
      }
      const n = [...Array.from({ length: 15 }, (_, k) => 2 * (k + 1)), 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 1000][entre(r, 0, 27)];
      return q(`La moitié de ${n} = ?`, n / 2, "doubles-ce1");
    },
  },
  "fois-25": {
    nom: "Les multiples de 25 (25, 50, 75, 100)",
    generer: (r) => {
      const n = entre(r, 1, 4);
      return r() < 0.5 ? q(`${n} × 25 = ?`, n * 25, "fois-25") : q(`${n * 25} = ${n} × ?`, 25, "fois-25");
    },
  },
  "plus-9-19-29": {
    nom: "Ajouter 9, 19 ou 29, soustraire 9",
    generer: (r) => {
      if (r() < 0.3) {
        const n = entre(r, 12, 990);
        return q(`${n} − 9 = ?`, n - 9, "plus-9-19-29");
      }
      const k = [9, 19, 29][entre(r, 0, 2)];
      const n = entre(r, 12, 970);
      return q(`${n} + ${k} = ?`, n + k, "plus-9-19-29");
    },
  },
  "moins-petit": {
    // 523 − 7 : passer par la dizaine inférieure.
    nom: "Soustraire un petit nombre en passant la dizaine",
    generer: (r) => {
      const n = entre(r, 2, 99) * 10 + entre(r, 1, 7);
      const k = entre(r, (n % 10) + 1, 8);
      return q(`${n} − ${k} = ?`, n - k, "moins-petit");
    },
  },
  "dizaines-3-chiffres": {
    // 234 + 60 ; 541 − 20 ; 746 + 80 (avec retenue).
    nom: "Ajouter ou soustraire des dizaines",
    generer: (r) => {
      const d = entre(r, 1, 9) * 10;
      if (r() < 0.55) {
        const n = entre(r, 101, 999 - d);
        return q(`${n} + ${d} = ?`, n + d, "dizaines-3-chiffres");
      }
      const n = entre(r, 100 + d, 999);
      return q(`${n} − ${d} = ?`, n - d, "dizaines-3-chiffres");
    },
  },
  "moitie-pair": {
    // Moitié de 470 : 400 + 70, donc 200 + 35.
    nom: "La moitié d'un nombre pair",
    generer: (r) => {
      const n = 2 * entre(r, 11, 499);
      return q(`La moitié de ${n} = ?`, n / 2, "moitie-pair");
    },
  },
  "produit-11-19": {
    // 13 × 7 = 10 × 7 + 3 × 7.
    nom: "Multiplier un nombre de 11 à 19",
    generer: (r) => {
      const a = entre(r, 11, 19);
      const b = entre(r, 2, 9);
      return r() < 0.5 ? q(`${a} × ${b} = ?`, a * b, "produit-11-19") : q(`${b} × ${a} = ?`, a * b, "produit-11-19");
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
  // ---------- CE2 : nombres et résultats jusqu'à 10 000 ----------
  "doubles-ce2": {
    // Les listes du programme de CE2.
    nom: "Doubles et moitiés du CE2",
    generer: (r) => {
      if (r() < 0.5) {
        const liste = [...Array.from({ length: 20 }, (_, k) => k + 1), 20, 25, 30, 35, 40, 45, 50, 60, 75, 100, 150, 200, 250, 300, 400, 500, 600];
        const n = liste[entre(r, 0, liste.length - 1)];
        return q(`Le double de ${n} = ?`, 2 * n, "doubles-ce2");
      }
      const liste = [...Array.from({ length: 20 }, (_, k) => 2 * (k + 1)), 40, 50, 60, 70, 80, 90, 100, 120, 150, 200, 300, 400, 500, 600, 800, 1000, 1200];
      const n = liste[entre(r, 0, liste.length - 1)];
      return q(`La moitié de ${ecrire(n)} = ?`, n / 2, "doubles-ce2");
    },
  },
  "decompositions-60": {
    nom: "Les décompositions de 60 et les multiples de 25",
    generer: (r) => {
      if (r() < 0.6) {
        const [a, b] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]][entre(r, 0, 5)];
        return r() < 0.5 ? q(`60 = ${a} × ?`, b, "decompositions-60") : q(`${a} × ${b} = ?`, 60, "decompositions-60");
      }
      const n = entre(r, 1, 4);
      return q(`${n} × 25 = ?`, n * 25, "decompositions-60");
    },
  },
  "fois-10-100": {
    nom: "Multiplier par 10 ou par 100",
    generer: (r) => {
      if (r() < 0.5) {
        const n = entre(r, 11, 999);
        return q(`${n} × 10 = ?`, n * 10, "fois-10-100");
      }
      const n = entre(r, 2, 99);
      return q(`${n} × 100 = ?`, n * 100, "fois-10-100");
    },
  },
  "plus-8-39": {
    nom: "Ajouter 8, 9, 18, 19, 28, 29, 38 ou 39",
    generer: (r) => {
      const k = [8, 9, 18, 19, 28, 29, 38, 39][entre(r, 0, 7)];
      const n = entre(r, 120, 9900);
      return q(`${ecrire(n)} + ${k} = ?`, n + k, "plus-8-39");
    },
  },
  "moins-9-39": {
    nom: "Soustraire 9, 19, 29 ou 39",
    generer: (r) => {
      const k = [9, 19, 29, 39][entre(r, 0, 3)];
      const n = entre(r, 120, 9999);
      return q(`${ecrire(n)} − ${k} = ?`, n - k, "moins-9-39");
    },
  },
  "fois-4-8": {
    nom: "Multiplier par 4 ou par 8",
    generer: (r) => {
      if (r() < 0.6) {
        const n = entre(r, 11, 60);
        return q(`${n} × 4 = ?`, n * 4, "fois-4-8");
      }
      const n = entre(r, 11, 30);
      return q(`${n} × 8 = ?`, n * 8, "fois-4-8");
    },
  },
  "fois-dizaines": {
    nom: "Multiplier par un nombre entier de dizaines (6 × 40)",
    generer: (r) => {
      const a = entre(r, 2, 9);
      const d = entre(r, 2, 9) * 10;
      return r() < 0.5 ? q(`${a} × ${d} = ?`, a * d, "fois-dizaines") : q(`${d} × ${a} = ?`, a * d, "fois-dizaines");
    },
  },
  "produit-decompose": {
    // 23 × 7 = 20 × 7 + 3 × 7.
    nom: "Multiplier un nombre de 11 à 99 par un nombre à un chiffre",
    generer: (r) => {
      const a = entre(r, 11, 99);
      const b = entre(r, 2, 9);
      return q(`${a} × ${b} = ?`, a * b, "produit-decompose");
    },
  },
  "milliers-ce2": {
    nom: "Ajouter ou retirer des centaines et des milliers",
    generer: (r) => {
      const k = r() < 0.5 ? entre(r, 1, 9) * 100 : entre(r, 1, 5) * 1000;
      if (r() < 0.5) {
        const n = entre(r, 1000, 9999 - k);
        return q(`${ecrire(n)} + ${ecrire(k)} = ?`, n + k, "milliers-ce2");
      }
      const n = entre(r, k + 1000, 9999);
      return q(`${ecrire(n)} − ${ecrire(k)} = ?`, n - k, "milliers-ce2");
    },
  },
};

/** Un nombre écrit à la française : une espace fine entre les milliers et les centaines. */
function ecrire(n: number): string {
  return n >= 1000 ? `${Math.floor(n / 1000)}\u202f${String(n % 1000).padStart(3, "0")}` : String(n);
}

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
 * CE1 (BO n°41 du 31 octobre 2024) : les procédures du CP sont reprises toute
 * l'année ; les tables de multiplication s'étalent sur l'année (2-5-10, 3-4,
 * 6-7, 8-9) ; les procédures du programme (ajouter 9, 19, 29 ; 523 − 7 ;
 * moitié de 470 ; 13 × 7 ; × 10) ; tous les nombres restent sous 1 000.
 */
export const PROCEDURES_CE1: Record<Exclude<Couleur, "blanche">, string[]> = {
  jaune: ["tables-addition", "egalites-a-trou", "complement-dizaine", "passer-dizaine", "doubles-moities", "dizaines-3-chiffres"],
  orange: ["table-2", "table-5", "table-10", "doubles-ce1", "plus-9-19-29"],
  verte: ["table-3", "table-4", "moins-petit", "dizaines-3-chiffres", "centaines", "fois-25"],
  bleue: ["table-6", "table-7", "fois-10", "moitie-pair", "doubles-ce1"],
  // Fin d'année : 12 résultats en 3 minutes, toutes procédures confondues.
  noire: ["table-8", "table-9", "produit-11-19", "plus-9-19-29", "moins-petit", "dizaines-3-chiffres", "centaines", "moitie-pair", "doubles-ce1", "fois-10", "tables-a-trou"],
  // Au-delà : toutes les tables dans les deux sens, et des calculs plus longs.
  rouge: ["tables-a-trou", "produit-11-19", "moitie-pair", "somme-2-chiffres", "difference-2-chiffres", "complement-100-ce1"],
};

/** CE2 : les procédures du CP et du CE1 restent travaillées, sur des nombres jusqu'à 10 000. */
export const PROCEDURES_CE2: Record<Exclude<Couleur, "blanche">, string[]> = {
  jaune: ["egalites-a-trou", "milliers-ce2", "dizaines-3-chiffres", "plus-9-19-29", "table-2", "table-5"],
  orange: ["tables-a-trou", "doubles-ce2", "decompositions-60", "table-3", "table-4"],
  verte: ["fois-10-100", "plus-8-39", "moins-9-39", "table-6", "table-7", "doubles-ce2"],
  bleue: ["fois-4-8", "fois-dizaines", "table-8", "table-9", "milliers-ce2", "tables-a-trou"],
  // Fin d'année : 15 résultats en 3 minutes, toutes procédures confondues.
  noire: ["produit-decompose", "fois-4-8", "fois-dizaines", "fois-10-100", "plus-8-39", "moins-9-39", "doubles-ce2", "decompositions-60", "tables-a-trou", "milliers-ce2"],
  rouge: ["produit-decompose", "tables-a-trou", "fois-4-8", "moitie-pair", "plus-8-39", "moins-9-39"],
};

export function proceduresDe(classe: Classe | undefined, couleur: Exclude<Couleur, "blanche">): string[] {
  return (classe === "CE2" ? PROCEDURES_CE2 : classe === "CE1" ? PROCEDURES_CE1 : PROCEDURES_PAR_CEINTURE)[couleur];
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
