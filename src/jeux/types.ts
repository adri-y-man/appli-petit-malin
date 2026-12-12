import type { JSX } from "preact";
import type { Classe, Couleur } from "../domain/types";

export type Rand = () => number;
export type CouleurVisee = Exclude<Couleur, "blanche">;

export type Reponse = number | string;

/** Une question à choix : l'enfant touche une des réponses proposées. */
export interface QuestionChoix<D = unknown, R extends Reponse = Reponse> {
  /** Consigne dite par le renard (et écrite à l'écran). */
  phrase: string;
  /** Texte écrit à l'écran, quand il ne doit pas trahir la réponse (sinon : la phrase). */
  affiche?: string;
  choix: R[];
  reponse: R;
  /** Lecture flash : le modèle est montré ce temps-là (ms), puis caché ; les choix n'apparaissent qu'ensuite. */
  flash?: number;
  /** Ce qu'il faut dessiner (propre à chaque jeu). */
  donnees: D;
}

/** Ce que le jeu sait de l'enfant (pour « Mon prénom »). */
export interface ContexteJeu {
  prenom?: string;
  /** Les saisons du lieu de vie de l'enfant (le programme demande les saisons « en fonction du lieu de vie »). */
  saisons?: "quatre" | "tropicales";
}

/** Juste après la réponse de l'enfant (null tant qu'il n'a pas répondu). */
export type Apres = "juste" | "faux" | null;

/** Un jeu à choix : un générateur de questions et une façon de les dessiner. */
export interface JeuChoixDef<D = unknown, R extends Reponse = Reponse> {
  id: string;
  titre: string;
  /** Génère n questions adaptées à la classe et à la ceinture visée. */
  generer: (classe: Classe, couleur: CouleurVisee, n: number, rand?: Rand, contexte?: ContexteJeu) => QuestionChoix<D, R>[];
  /**
   * Dessine la question ; « cache » est vrai une fois le temps de flash écoulé.
   * « apres » vaut « faux » juste après une erreur : le dessin peut alors montrer
   * la bonne réponse en mouvement (correction animée).
   */
  dessin: (q: QuestionChoix<D, R>, cache: boolean, apres?: Apres) => JSX.Element;
  /** Durée de la correction animée (ms) : la question suivante attend la fin de l'animation. */
  dureeCorrection?: (q: QuestionChoix<D, R>) => number;
  /** La consigne passe uniquement par l'oreille : grand bouton « réécouter » à l'écran. */
  ecoute?: boolean;
  /** Réponses en lettres (mots, syllabes) : police de lecture, taille adaptée. */
  texte?: boolean;
  /** Réponses en images : dessin de chaque choix (sinon, la valeur écrite). */
  rendreChoix?: (x: R, q: QuestionChoix<D, R>) => JSX.Element;
  /** Nom d'un choix pour les lecteurs d'écran (réponses en images). */
  libelle?: (x: R) => string;
  /** Phrase dite après une erreur (sinon « Presque ! C'était <réponse>. »). */
  correction?: (q: QuestionChoix<D, R>) => string;
  /** Toutes les phrases que le jeu peut dire, pour générer la voix à l'avance. */
  phrases: () => string[];
}

/** Correction dite par défaut. Au-delà de 100, on montre la réponse sans la dire (sinon, des centaines de phrases à enregistrer). */
export const PRESQUE_REGARDE = "Presque ! Regarde bien la bonne réponse.";
export const correctionDefaut = (r: Reponse) => (typeof r === "number" && r > 100 ? PRESQUE_REGARDE : `Presque ! C'était ${r}.`);

export const entre = (rand: Rand, min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

/** Mélange (Fisher-Yates). */
export function melanger<T>(t: T[], rand: Rand): T[] {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Trois choix : la bonne réponse et deux voisines plausibles, dans [min, max]. */
export function troisChoix(reponse: number, min: number, max: number, rand: Rand, pieges: number[] = []): number[] {
  const candidats = [...pieges, reponse - 1, reponse + 1, reponse - 2, reponse + 2].filter(
    (x, i, arr) => x !== reponse && x >= min && x <= max && arr.indexOf(x) === i,
  );
  const autres = melanger(candidats.slice(0, Math.max(2, pieges.length)), rand).slice(0, 2);
  while (autres.length < 2) {
    const x = entre(rand, min, max);
    if (x !== reponse && !autres.includes(x)) autres.push(x);
  }
  return melanger([reponse, ...autres], rand);
}

/**
 * Le même jeu, sans jamais proposer ensemble deux réponses qui se ressemblent
 * (voir choixSansSosies) : les questions concernées sont tirées à nouveau.
 */
export function sansSosies<D, R extends Reponse>(def: JeuChoixDef<D, R>, ok: (choix: R[]) => boolean): JeuChoixDef<D, R> {
  return {
    ...def,
    generer: (classe, couleur, n, rand, contexte) => {
      const res: QuestionChoix<D, R>[] = [];
      for (let essai = 0; res.length < n && essai < 20; essai++) res.push(...def.generer(classe, couleur, n, rand, contexte).filter((q) => ok(q.choix)));
      return res.slice(0, n);
    },
  };
}
