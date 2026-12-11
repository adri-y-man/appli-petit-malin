import type { Classe } from "./types";
import type { CouleurVisee } from "../jeux/types";

// Le mode Petits (PS et MS) : pas de ceinture ni d'épreuve (voir docs/decisions.md).
// - Une séance courte (6 minutes et 3 jeux en PS, 10 minutes et 5 jeux en MS).
// - Après chaque activité, un autocollant pour l'album (les dessins de l'appli).
// - Fin de séance : le renard va dormir et propose à l'adulte une activité sans écran.
// - Une séance par jour ; le parent peut en autoriser une autre depuis son espace.
// Repère : la commission sur les écrans (2024) déconseille les écrans avant 6 ans,
// ou au mieux un usage limité, occasionnel et accompagné par un adulte.

/** Durée et nombre de jeux d'une séance : plus court en petite section. */
export function formatSeance(classe: Classe): { dureeMs: number; activites: number } {
  return classe === "PS" ? { dureeMs: 6 * 60 * 1000, activites: 3 } : { dureeMs: 10 * 60 * 1000, activites: 5 };
}

export interface ActivitePetits {
  jeuId: string;
  /** Réglage du jeu : « jaune » = le niveau le plus simple. */
  couleur: CouleurVisee;
  questions: number;
}

/** Les activités de chaque classe, alignées sur le programme de l'école maternelle. */
export function activitesPetits(classe: Classe): ActivitePetits[] {
  if (classe === "PS")
    return [
      { jeuId: "les-couleurs", couleur: "jaune", questions: 4 },
      { jeuId: "compte-les-objets", couleur: "jaune", questions: 4 },
      { jeuId: "mon-prenom", couleur: "jaune", questions: 3 },
      { jeuId: "autant-que", couleur: "jaune", questions: 3 },
      { jeuId: "quelle-forme", couleur: "jaune", questions: 4 },
      { jeuId: "qui-en-a-le-plus", couleur: "jaune", questions: 4 },
      { jeuId: "grand-long-lourd", couleur: "jaune", questions: 4 },
      { jeuId: "collier-de-perles", couleur: "jaune", questions: 3 },
      { jeuId: "comptine-du-renard", couleur: "jaune", questions: 3 },
    ];
  return [
    { jeuId: "compte-les-objets", couleur: "jaune", questions: 5 },
    { jeuId: "maisons-du-nombre", couleur: "jaune", questions: 4 },
    { jeuId: "mon-prenom", couleur: "orange", questions: 4 },
    { jeuId: "autant-que", couleur: "jaune", questions: 4 },
    { jeuId: "comptine-du-renard", couleur: "jaune", questions: 4 },
    { jeuId: "quelle-forme", couleur: "orange", questions: 5 },
    { jeuId: "qui-en-a-le-plus", couleur: "orange", questions: 5 },
    { jeuId: "collier-de-perles", couleur: "orange", questions: 4 },
    { jeuId: "grand-long-lourd", couleur: "orange", questions: 4 },
    { jeuId: "mots-qui-riment", couleur: "jaune", questions: 4 },
    { jeuId: "les-couleurs", couleur: "orange", questions: 4 },
  ];
}

export const estPetit = (classe: Classe) => classe === "PS" || classe === "MS";

export interface Seance {
  id: string;
  jour: string; // AAAA-MM-JJ
  /** Nombre d'activités terminées. */
  activites: number;
  minutes: number;
  /** Identifiant de l'idée sans écran proposée à la fin. */
  idee?: string;
}

export interface EtatPetits {
  /** Autocollants gagnés, dans l'ordre (identifiants de dessins). */
  autocollants: string[];
  /** Séances terminées (les 60 dernières). */
  seances: Seance[];
  /** Jour où le parent a autorisé une séance de plus. */
  seanceEnPlusLe?: string;
}

export const etatPetitsVide = (): EtatPetits => ({ autocollants: [], seances: [] });

/** L'enfant peut-il commencer une séance aujourd'hui ? */
export function seancePossible(e: EtatPetits, jour: string): boolean {
  const faites = e.seances.filter((s) => s.jour === jour).length;
  return faites === 0 || (e.seanceEnPlusLe === jour && faites === 1);
}

/** Les activités d'une séance : on tourne dans la liste, en reprenant là où la dernière séance s'est arrêtée. */
export function activitesDeLaSeance(classe: Classe, e: EtatPetits): ActivitePetits[] {
  const toutes = activitesPetits(classe);
  const depart = e.seances.reduce((n, s) => n + s.activites, 0) % toutes.length;
  return Array.from({ length: Math.min(formatSeance(classe).activites, toutes.length) }, (_, k) => toutes[(depart + k) % toutes.length]);
}

/** Le prochain autocollant : le premier de l'album qui manque encore, page après page. */
export function prochainAutocollant(e: EtatPetits, ordre: string[]): string | undefined {
  const deja = new Set(e.autocollants);
  return ordre.find((id) => !deja.has(id));
}

export function terminerSeance(e: EtatPetits, s: Seance): EtatPetits {
  return { ...e, seances: [...e.seances, s].slice(-60) };
}
