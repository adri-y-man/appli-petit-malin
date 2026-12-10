import { COULEURS } from "./types";
import type { CeintureDef, Classe, Couleur, Periode, ProgrammeClasse } from "./types";

// Règles des ceintures (voir docs/decisions.md) :
// - l'enfant s'entraîne dans les jeux de sa prochaine ceinture ;
// - l'épreuve se débloque quand l'entraînement est réussi à 85 % au moins,
//   sur au moins 10 essais répartis sur 2 jours différents ;
// - épreuve réussie : ceinture gagnée, l'entraînement repart de zéro ;
// - épreuve ratée : on réessaie le lendemain, sans rien perdre.

export const ESSAIS_MINIMUM = 10;
export const TAUX_MINIMUM = 0.85;
export const FENETRE = 20;

export interface Essai {
  jour: string; // AAAA-MM-JJ
  reussi: boolean;
}

export interface EtatDomaine {
  couleur: Couleur;
  /** Essais d'entraînement depuis la dernière ceinture (les 20 derniers). */
  essais: Essai[];
  /** Jour de la dernière épreuve ratée : pas de nouvel essai ce jour-là. */
  epreuveRateeLe?: string;
}

export interface EtatProgression {
  classe: Classe;
  domaines: Record<string, EtatDomaine>;
  /**
   * false tant que le test de départ n'a pas placé l'enfant sur le chemin :
   * un enfant inscrit en décembre ne doit pas apparaître « en retard ».
   */
  place: boolean;
}

export function etatInitial(programme: ProgrammeClasse): EtatProgression {
  return {
    classe: programme.classe,
    domaines: Object.fromEntries(programme.domaines.map((d) => [d.id, { couleur: "blanche", essais: [] }])),
    place: false,
  };
}

function rang(c: Couleur): number {
  return COULEURS.indexOf(c);
}

function domaine(etat: EtatProgression, id: string): EtatDomaine {
  return etat.domaines[id] ?? { couleur: "blanche", essais: [] };
}

/** La ceinture que l'enfant prépare dans ce domaine, ou undefined s'il a la noire. */
export function prochaineCeinture(programme: ProgrammeClasse, etat: EtatProgression, domaineId: string): CeintureDef | undefined {
  const d = programme.domaines.find((x) => x.id === domaineId);
  if (!d) return undefined;
  return d.ceintures[rang(domaine(etat, domaineId).couleur)];
}

export function enregistrerEssai(etat: EtatProgression, domaineId: string, reussi: boolean, jour: string): EtatProgression {
  const d = domaine(etat, domaineId);
  const essais = [...d.essais, { jour, reussi }].slice(-FENETRE);
  return { ...etat, domaines: { ...etat.domaines, [domaineId]: { ...d, essais } } };
}

export function epreuvePrete(etat: EtatProgression, domaineId: string, jour: string): boolean {
  const d = domaine(etat, domaineId);
  if (d.couleur === "noire") return false;
  if (d.epreuveRateeLe === jour) return false;
  if (d.essais.length < ESSAIS_MINIMUM) return false;
  const reussis = d.essais.filter((e) => e.reussi).length;
  const jours = new Set(d.essais.map((e) => e.jour));
  return reussis / d.essais.length >= TAUX_MINIMUM && jours.size >= 2;
}

/** Avancement de l'entraînement vers la prochaine ceinture, de 0 à 100. */
export function avancement(etat: EtatProgression, domaineId: string, jour: string): number {
  const d = domaine(etat, domaineId);
  if (d.couleur === "noire") return 100;
  if (epreuvePrete(etat, domaineId, jour)) return 100;
  const reussis = d.essais.filter((e) => e.reussi).length;
  return Math.min(95, Math.round((reussis / ESSAIS_MINIMUM) * 100));
}

export interface ResultatEpreuve {
  etat: EtatProgression;
  gagne: boolean;
  /** Couleur obtenue en cas de réussite. */
  couleur?: Couleur;
}

export function resultatEpreuve(
  programme: ProgrammeClasse,
  etat: EtatProgression,
  domaineId: string,
  bonnes: number,
  jour: string,
): ResultatEpreuve {
  const cible = prochaineCeinture(programme, etat, domaineId);
  const d = domaine(etat, domaineId);
  if (!cible) return { etat, gagne: false };
  if (bonnes >= cible.epreuve.seuil) {
    const nouveau: EtatDomaine = { couleur: cible.couleur, essais: [] };
    return { etat: { ...etat, domaines: { ...etat.domaines, [domaineId]: nouveau } }, gagne: true, couleur: cible.couleur };
  }
  return { etat: { ...etat, domaines: { ...etat.domaines, [domaineId]: { ...d, epreuveRateeLe: jour } } }, gagne: false };
}

export type Rythme = "en avance" | "dans le rythme" | "à renforcer";

/** Phrase affichée au parent, par exemple « Léo est dans le rythme ». */
export function phraseRythme(prenom: string, r: Rythme): string {
  if (r === "à renforcer") return `${prenom} a des points à renforcer`;
  return `${prenom} est ${r}`;
}

/**
 * Où en est l'enfant par rapport au calendrier : en période p, la ceinture de la
 * période p − 1 devrait être acquise (la jaune en période 2, par exemple).
 */
export function rythmeDomaine(etat: EtatProgression, domaineId: string, periode: Periode): Rythme {
  const acquis = rang(domaine(etat, domaineId).couleur); // blanche = 0, jaune = 1…
  const attendu = periode - 1;
  if (acquis > attendu) return "en avance";
  if (acquis === attendu) return "dans le rythme";
  return "à renforcer";
}

export function rythmeGlobal(programme: ProgrammeClasse, etat: EtatProgression, periode: Periode): Rythme {
  const r = programme.domaines.map((d) => rythmeDomaine(etat, d.id, periode));
  if (r.includes("à renforcer")) return "à renforcer";
  if (r.every((x) => x === "en avance")) return "en avance";
  return "dans le rythme";
}
