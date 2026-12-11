import { CLASSES, rangCouleur, type Classe, type Couleur } from "./types";
import { positionScolaire } from "./calendrier";
import type { EtatProgression } from "./progression";
import type { EtatPetits } from "./petits";

// Le passage d'une année scolaire à l'autre. Chaque profil retient l'année de sa
// classe ; à la rentrée (septembre), l'appli propose au parent la classe suivante.
// Avant tout changement de classe, le bilan de l'année est gardé.

export interface Bilan {
  annee: string; // « 2026-2027 »
  classe: Classe;
  /** Ceinture atteinte dans chaque domaine (GS et au-delà). */
  ceintures?: Record<string, Couleur>;
  /** Mode Petits : autocollants gagnés et séances faites. */
  autocollants?: number;
  seances?: number;
  /** Nombre de jours où l'enfant a joué. */
  jours: number;
}

export function classeSuivante(c: Classe): Classe | undefined {
  return CLASSES[CLASSES.indexOf(c) + 1];
}

export const anneeCourante = (d = new Date()) => positionScolaire(d).annee;

/**
 * Une nouvelle année a-t-elle commencé pour ce profil ? Seulement à partir de
 * septembre : en juillet et en août, l'année qui vient de finir reste l'année en cours.
 */
export function nouvelleAnnee(annee: string | undefined, d = new Date()): boolean {
  const p = positionScolaire(d);
  return annee !== undefined && !p.vacancesEte && annee < p.annee;
}

export function bilanDe(classe: Classe, annee: string, etat?: EtatProgression, petits?: EtatPetits): Bilan | undefined {
  const joursChemin = Object.keys(etat?.activite ?? {}).length;
  const joursPetits = new Set(petits?.seances.map((s) => s.jour) ?? []).size;
  const ceintures = etat ? Object.fromEntries(Object.entries(etat.domaines).map(([id, d]) => [id, d.couleur])) : undefined;
  const aProgresse = (ceintures && Object.values(ceintures).some((c) => rangCouleur(c) > 0)) || joursChemin > 0 || (petits?.autocollants.length ?? 0) > 0;
  if (!aProgresse) return undefined;
  return {
    annee,
    classe,
    jours: Math.max(joursChemin, joursPetits),
    ...(ceintures ? { ceintures } : {}),
    ...(petits ? { autocollants: petits.autocollants.length, seances: petits.seances.length } : {}),
  };
}
