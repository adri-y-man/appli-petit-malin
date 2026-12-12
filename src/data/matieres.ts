import type { ProgrammeClasse } from "../domain/types";

// Les matières de l'école élémentaire, qui regroupent les domaines de ceintures
// (voir docs/matieres.md). En maternelle, les domaines ne sont pas regroupés.

export type Matiere = "francais" | "maths" | "anglais" | "sciences" | "histoire-geo";
export const NOMS_MATIERES: Record<Matiere, string> = {
  francais: "Français",
  maths: "Mathématiques",
  anglais: "Anglais",
  sciences: "Sciences et technologie",
  "histoire-geo": "Histoire-géographie",
};
const MATIERE_DE: Record<string, Matiere> = {
  lecture: "francais",
  ecriture: "francais",
  langue: "francais",
  calcul: "maths",
  "nombres-problemes": "maths",
  anglais: "anglais",
  sciences: "sciences",
  "histoire-geo": "histoire-geo",
};
export const matiereDe = (domaineId: string): Matiere | undefined => MATIERE_DE[domaineId];

/**
 * Les matières « découverte » : l'enfant les apprend en classe au fil de l'année.
 * Elles ne passent pas par le test de départ, ne comptent pas dans le rythme de
 * l'année et n'ont qu'une place par jour sur le chemin, à tour de rôle.
 */
const DECOUVERTE = new Set(["anglais", "sciences", "histoire-geo"]);
export const estDomaineDecouverte = (domaineId: string) => DECOUVERTE.has(domaineId);
/** Les jeux d'un domaine découverte commencent par l'identifiant du domaine. */
export const estJeuDecouverte = (jeuId: string) => [...DECOUVERTE].some((d) => jeuId.startsWith(`${d}-`));

/** Le domaine découverte du jour : chacun son tour, un jour sur n. */
export function decouverteDuJour(prog: ProgrammeClasse, jour: string): string | undefined {
  const liste = prog.domaines.filter((d) => estDomaineDecouverte(d.id)).map((d) => d.id);
  if (!liste.length) return undefined;
  const n = Math.floor(Date.parse(`${jour}T12:00:00Z`) / 86_400_000);
  return liste[((n % liste.length) + liste.length) % liste.length];
}

/** Les domaines rangés par matière, dans l'ordre du programme ; vide si la classe n'a pas de matières. */
export function parMatiere(prog: ProgrammeClasse): Array<{ matiere: Matiere; domaines: ProgrammeClasse["domaines"] }> {
  if (!prog.domaines.every((d) => matiereDe(d.id))) return [];
  const res: Array<{ matiere: Matiere; domaines: ProgrammeClasse["domaines"] }> = [];
  for (const d of prog.domaines) {
    const m = matiereDe(d.id)!;
    const g = res.find((x) => x.matiere === m);
    if (g) g.domaines.push(d);
    else res.push({ matiere: m, domaines: [d] });
  }
  return res;
}
