import type { JSX } from "preact";
import type { Classe, Couleur } from "../domain/types";

export type Rand = () => number;
export type CouleurVisee = Exclude<Couleur, "blanche">;

/** Une question à choix : l'enfant touche une des réponses proposées. */
export interface QuestionChoix<D = unknown> {
  /** Consigne dite par le renard (et écrite à l'écran). */
  phrase: string;
  choix: number[];
  reponse: number;
  /** Ce qu'il faut dessiner (propre à chaque jeu). */
  donnees: D;
}

/** Un jeu à choix : un générateur de questions et une façon de les dessiner. */
export interface JeuChoixDef<D = unknown> {
  id: string;
  titre: string;
  /** Génère n questions adaptées à la classe et à la ceinture visée. */
  generer: (classe: Classe, couleur: CouleurVisee, n: number, rand?: Rand) => QuestionChoix<D>[];
  dessin: (q: QuestionChoix<D>) => JSX.Element;
  /** Toutes les phrases que le jeu peut dire, pour générer la voix à l'avance. */
  phrases: () => string[];
}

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
