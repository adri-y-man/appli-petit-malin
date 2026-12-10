// Le vocabulaire de l'appli : classes, cycles, domaines, ceintures, épreuves.

export const CLASSES = ["PS", "MS", "GS", "CP", "CE1", "CE2", "CM1", "CM2"] as const;
export type Classe = (typeof CLASSES)[number];

export type Cycle = 1 | 2 | 3;

export function cycleDe(classe: Classe): Cycle {
  if (classe === "PS" || classe === "MS" || classe === "GS") return 1;
  if (classe === "CP" || classe === "CE1" || classe === "CE2") return 2;
  return 3;
}

/** Ordre des ceintures. La blanche est donnée au test de rentrée. */
export const COULEURS = ["blanche", "jaune", "orange", "verte", "bleue", "noire"] as const;
export type Couleur = (typeof COULEURS)[number];

/** Période scolaire : 1 (sept.-oct.) à 5 (mai-juin). */
export type Periode = 1 | 2 | 3 | 4 | 5;

export interface Objectif {
  texte: string;
  /** true si le programme officiel date ou chiffre lui-même ce repère. */
  officiel: boolean;
}

/**
 * Deux sortes d'épreuves :
 * - « questions » : un nombre fixe de questions, sans chrono (7 sur 8 par défaut) ;
 * - « chrono » : le plus de bonnes réponses possible dans un temps donné, comme les
 *   tests de fluence du programme (par exemple 9 calculs en 3 minutes en fin de CP).
 */
export type EpreuveDef =
  | { type: "questions"; questions: number; seuil: number }
  | { type: "chrono"; secondes: number; seuil: number };

export interface CeintureDef {
  couleur: Exclude<Couleur, "blanche">;
  /** Période en fin de laquelle la ceinture est visée. */
  periode: Periode;
  objectifs: Objectif[];
  /** Identifiants des jeux qui y entraînent (voir data/jeux.ts). */
  jeux: string[];
  epreuve: EpreuveDef;
}

export interface Domaine {
  id: string;
  nom: string;
  /** Les 5 ceintures de l'année, de la jaune à la noire. */
  ceintures: CeintureDef[];
}

export interface ProgrammeClasse {
  classe: Classe;
  domaines: Domaine[];
  /** Source officielle du programme. */
  source: string;
}
