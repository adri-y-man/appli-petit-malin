import type { CeintureDef, EpreuveDef, Periode } from "../domain/types";

const COULEURS_PERIODES = ["jaune", "orange", "verte", "bleue", "noire"] as const;

export const SANS_CHRONO: EpreuveDef = { type: "questions", questions: 8, seuil: 7 };
export const chrono = (secondes: number, seuil: number): EpreuveDef => ({ type: "chrono", secondes, seuil });

/**
 * Construit les 5 ceintures d'un domaine, de la jaune (période 1) à la noire (période 5).
 * Un objectif qui commence par « ! » est un repère daté ou chiffré par le programme officiel.
 */
export function ceintures(
  lignes: Array<{ objectifs: string[]; jeux: string[]; epreuve?: EpreuveDef }>,
): CeintureDef[] {
  if (lignes.length !== 5) throw new Error("Il faut exactement 5 ceintures par domaine.");
  return lignes.map((l, i) => ({
    couleur: COULEURS_PERIODES[i],
    periode: (i + 1) as Periode,
    objectifs: l.objectifs.map((o) =>
      o.startsWith("!") ? { texte: o.slice(1), officiel: true } : { texte: o, officiel: false },
    ),
    jeux: l.jeux,
    epreuve: l.epreuve ?? SANS_CHRONO,
  }));
}

/**
 * La ceinture rouge d'un domaine, après la noire : approfondir les notions de
 * l'année et s'approcher de la classe suivante, sans prendre sur son programme.
 */
export function ceintureRouge(l: { objectifs: string[]; jeux: string[]; epreuve?: EpreuveDef }): CeintureDef {
  return { couleur: "rouge", periode: 5, objectifs: l.objectifs.map((texte) => ({ texte, officiel: false })), jeux: l.jeux, epreuve: l.epreuve ?? SANS_CHRONO };
}
