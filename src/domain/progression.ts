import { COULEURS, ROUGE, ceinturesDe, rangCouleur } from "./types";
import { estDomaineDecouverte } from "../data/matieres";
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
  /** Identifiant unique (ordre chronologique) : la synchronisation fusionne les essais de deux appareils sans doublon. */
  id?: string;
}

/** Un identifiant qui se trie dans l'ordre du temps, unique d'un appareil à l'autre. */
export const idHorodate = (t = Date.now()) => t.toString(36).padStart(9, "0") + Math.random().toString(36).slice(2, 7);

export interface EtatDomaine {
  couleur: Couleur;
  /** Essais d'entraînement depuis la dernière ceinture (les 20 derniers). */
  essais: Essai[];
  /** Jour de la dernière épreuve ratée : pas de nouvel essai ce jour-là. */
  epreuveRateeLe?: string;
  /**
   * Niveau estimé, pas mesuré : au test de départ, aucun jeu de ce domaine
   * n'était encore jouable. Le domaine ne compte pas dans le rythme.
   */
  estime?: boolean;
  /** Ceintures obtenues, avec la date (le test de départ compte comme une date d'obtention). */
  obtenues?: Array<{ couleur: Couleur; jour: string; parTest?: boolean }>;
}

export interface EtatProgression {
  classe: Classe;
  domaines: Record<string, EtatDomaine>;
  /**
   * false tant que le test de départ n'a pas placé l'enfant sur le chemin :
   * un enfant inscrit en décembre ne doit pas apparaître « en retard ».
   */
  place: boolean;
  /** Nombre de réponses d'entraînement par jour (les 60 derniers jours joués). */
  activite?: Record<string, number>;
  /**
   * Moment (ms) où ce chemin a commencé : il change quand le parent change la classe.
   * Entre deux appareils, le chemin le plus récent l'emporte en entier.
   */
  depuis?: number;
}

export function etatInitial(programme: ProgrammeClasse): EtatProgression {
  return {
    classe: programme.classe,
    domaines: Object.fromEntries(programme.domaines.map((d) => [d.id, { couleur: "blanche", essais: [] }])),
    place: false,
    depuis: Date.now(),
  };
}

const rang = rangCouleur;

function domaine(etat: EtatProgression, id: string): EtatDomaine {
  return etat.domaines[id] ?? { couleur: "blanche", essais: [] };
}

/** La ceinture que l'enfant prépare dans ce domaine (la rouge après la noire), ou undefined s'il a tout. */
export function prochaineCeinture(programme: ProgrammeClasse, etat: EtatProgression, domaineId: string): CeintureDef | undefined {
  const d = programme.domaines.find((x) => x.id === domaineId);
  if (!d) return undefined;
  return ceinturesDe(d)[rang(domaine(etat, domaineId).couleur)];
}

/**
 * La ceinture sur laquelle l'enfant s'entraîne : la prochaine à gagner, ou,
 * quand il les a toutes, la dernière (révision, sans épreuve).
 */
export function ceintureDeTravail(programme: ProgrammeClasse, etat: EtatProgression, domaineId: string): CeintureDef | undefined {
  const prochaine = prochaineCeinture(programme, etat, domaineId);
  if (prochaine) return prochaine;
  const d = programme.domaines.find((x) => x.id === domaineId);
  return d ? ceinturesDe(d).at(-1) : undefined;
}

export function enregistrerEssai(etat: EtatProgression, domaineId: string, reussi: boolean, jour: string): EtatProgression {
  const d = domaine(etat, domaineId);
  const essais = [...d.essais, { jour, reussi, id: idHorodate() }].slice(-FENETRE);
  const activite = { ...etat.activite, [jour]: (etat.activite?.[jour] ?? 0) + 1 };
  const jours = Object.keys(activite).sort();
  for (const j of jours.slice(0, Math.max(0, jours.length - 60))) delete activite[j];
  return { ...etat, activite, domaines: { ...etat.domaines, [domaineId]: { ...d, essais } } };
}

/** Y a-t-il encore une ceinture à gagner après celle-ci ? (la rouge est la dernière) */
function prochaineCeintureCouleur(c: Couleur): boolean {
  return c !== ROUGE;
}

export function epreuvePrete(etat: EtatProgression, domaineId: string, jour: string): boolean {
  const d = domaine(etat, domaineId);
  if (!prochaineCeintureCouleur(d.couleur)) return false;
  if (d.epreuveRateeLe === jour) return false;
  if (d.essais.length < ESSAIS_MINIMUM) return false;
  const reussis = d.essais.filter((e) => e.reussi).length;
  const jours = new Set(d.essais.map((e) => e.jour));
  // Après une épreuve ratée, on peut réessayer dès le lendemain, même si tout
  // l'entraînement récent a eu lieu le même jour.
  const lendemainDunEchec = d.epreuveRateeLe !== undefined && jour > d.epreuveRateeLe;
  return reussis / d.essais.length >= TAUX_MINIMUM && (jours.size >= 2 || lendemainDunEchec);
}

/** Avancement de l'entraînement vers la prochaine ceinture, de 0 à 100. */
export function avancement(etat: EtatProgression, domaineId: string, jour: string): number {
  const d = domaine(etat, domaineId);
  if (d.couleur === ROUGE) return 100;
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
    const nouveau: EtatDomaine = { couleur: cible.couleur, essais: [], obtenues: [...(d.obtenues ?? []), { couleur: cible.couleur, jour }] };
    return { etat: { ...etat, domaines: { ...etat.domaines, [domaineId]: nouveau } }, gagne: true, couleur: cible.couleur };
  }
  return { etat: { ...etat, domaines: { ...etat.domaines, [domaineId]: { ...d, epreuveRateeLe: jour } } }, gagne: false };
}

/* ---------- test de départ ---------- */

// Le test de départ fait monter l'enfant ceinture par ceinture, dans chaque
// domaine : 4 questions au niveau de la ceinture, 3 bonnes pour la valider et
// passer à la suivante. Il s'arrête à la première ceinture non validée.
// Pour ne pas lasser un enfant très à l'aise : après un sans-faute, on saute
// une ceinture ; s'il échoue juste après un saut, on revient tester la ceinture
// sautée (et on ne saute plus dans ce domaine).

export const QUESTIONS_PAR_PALIER = 4;
export const SEUIL_PALIER = 3;

export type PalierTest = { domaineId: string; couleur: Exclude<Couleur, "blanche"> };

export interface EtatTest {
  valides: Record<string, Couleur>;
  /** Domaines où le test est fini. */
  termines: string[];
  /** Domaines où au moins un palier a été passé. */
  testes: string[];
  /** Prochain rang imposé (après un saut ou un retour en arrière). */
  forces: Record<string, number>;
  /** Domaines où l'on ne saute plus. */
  sansSaut: string[];
  /** Rang validé juste avant un saut en cours. */
  sauts: Record<string, number>;
  /** Rang raté juste après un saut : on ne le repasse pas. */
  rates?: Record<string, number>;
}

export const etatTestInitial = (): EtatTest => ({ valides: {}, termines: [], testes: [], forces: {}, sansSaut: [], sauts: {} });

/** Le palier suivant à tester, d'après ce que l'enfant a déjà validé. */
export function palierSuivant(
  programme: ProgrammeClasse,
  valides: Record<string, Couleur>,
  termines: Set<string>,
  testable: (c: CeintureDef) => boolean,
  forces: Record<string, number> = {},
): PalierTest | undefined {
  for (const d of programme.domaines) {
    if (termines.has(d.id)) continue;
    const r = forces[d.id] ?? rang(valides[d.id] ?? "blanche") + 1;
    const c = ceinturesDe(d)[r - 1];
    if (c && testable(c)) return { domaineId: d.id, couleur: c.couleur as PalierTest["couleur"] };
  }
  return undefined;
}

export function palierDuTest(programme: ProgrammeClasse, t: EtatTest, testable: (c: CeintureDef) => boolean): PalierTest | undefined {
  return palierSuivant(programme, t.valides, new Set(t.termines), testable, t.forces);
}

/** Enregistre le résultat d'un palier et décide de la suite (saut, retour, arrêt). */
export function avancerTest(programme: ProgrammeClasse, t: EtatTest, palier: PalierTest, bonnes: number, testable: (c: CeintureDef) => boolean): EtatTest {
  const d = palier.domaineId;
  const domaine = programme.domaines.find((x) => x.id === d)!;
  const liste = ceinturesDe(domaine);
  const r = rang(palier.couleur);
  const forces = { ...t.forces };
  delete forces[d];
  const sauts = { ...t.sauts };
  const res: EtatTest = { ...t, forces, sauts, testes: t.testes.includes(d) ? t.testes : [...t.testes, d] };
  if (bonnes >= SEUIL_PALIER) {
    delete sauts[d];
    res.valides = { ...t.valides, [d]: palier.couleur };
    // La ceinture suivante vient d'être ratée (avant le retour en arrière) : le domaine est fini.
    if (t.rates?.[d] === r + 1) return { ...res, termines: [...t.termines, d] };
    const cible = liste[r + 1]; // rang r + 2
    if (bonnes === QUESTIONS_PAR_PALIER && !t.sansSaut.includes(d) && cible && testable(cible) && testable(liste[r])) {
      forces[d] = r + 2;
      sauts[d] = r;
    }
    return res;
  }
  // Échec juste après un saut : on revient à la ceinture sautée.
  if (t.sauts[d] !== undefined && t.sauts[d] === r - 2) {
    delete sauts[d];
    forces[d] = r - 1;
    return { ...res, sansSaut: [...t.sansSaut, d], rates: { ...t.rates, [d]: r } };
  }
  return { ...res, termines: [...t.termines, d] };
}

/**
 * Applique le résultat du test. Les domaines testés prennent la ceinture validée ;
 * les autres reçoivent la ceinture attendue à cette période, marquée « estimée ».
 */
export function placer(
  programme: ProgrammeClasse,
  etat: EtatProgression,
  valides: Record<string, Couleur>,
  testes: Set<string>,
  periode: Periode,
  jour: string,
): EtatProgression {
  const attendue = COULEURS[periode - 1];
  const domaines = Object.fromEntries(
    programme.domaines.map((d): [string, EtatDomaine] => {
      // Les matières découverte ne sont ni testées ni estimées : l'enfant les apprend en classe, il part de la ceinture blanche.
      if (estDomaineDecouverte(d.id)) return [d.id, etat.domaines[d.id] ?? { couleur: "blanche", essais: [] }];
      if (!testes.has(d.id)) return [d.id, { couleur: attendue, essais: [], estime: true }];
      const couleur = valides[d.id] ?? "blanche";
      return [d.id, { couleur, essais: [], obtenues: [{ couleur, jour, parTest: true }] }];
    }),
  );
  return { ...etat, domaines, place: true };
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
  // La rouge est un bonus : elle compte comme la noire pour le rythme.
  const acquis = Math.min(5, rang(domaine(etat, domaineId).couleur)); // blanche = 0, jaune = 1…
  const attendu = periode - 1;
  if (acquis > attendu) return "en avance";
  if (acquis === attendu) return "dans le rythme";
  return "à renforcer";
}

export function rythmeGlobal(programme: ProgrammeClasse, etat: EtatProgression, periode: Periode): Rythme {
  // Les matières découverte s'apprennent à leur rythme : elles ne comptent pas dans le rythme de l'année.
  const r = programme.domaines.filter((d) => !etat.domaines[d.id]?.estime && !estDomaineDecouverte(d.id)).map((d) => rythmeDomaine(etat, d.id, periode));
  if (r.length === 0) return "dans le rythme"; // rien de mesuré pour l'instant
  if (r.includes("à renforcer")) return "à renforcer";
  if (r.every((x) => x === "en avance")) return "en avance";
  return "dans le rythme";
}
