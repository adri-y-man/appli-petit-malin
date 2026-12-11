// Lettres cursives à tracer, chacune en un seul geste (sans lever le doigt),
// dans un carré 100 × 100 : ligne de base à y = 80, hauteur des lettres
// courtes à y ≈ 50, lettres hautes jusqu'à y ≈ 18. Le point du i et la barre du t,
// qui demandent de lever le doigt, sont déjà dessinés en gris.

import type { CouleurVisee } from "./types";

export interface LettreTrace {
  lettre: string;
  /** Chemin SVG du geste, du point de départ au point d'arrivée. */
  d: string;
  /** Ce qui se fait en levant le doigt (point du i, barre du t) : déjà dessiné, en gris. */
  complement?: string;
  /** Lettre haute (l, t) : le cadre montre aussi le haut. */
  haute?: boolean;
}

export const LETTRES: LettreTrace[] = [
  { lettre: "l", haute: true, d: "M18 72 C34 64 52 42 54 26 C56 12 42 12 41 28 C40 48 40 72 52 79 C62 84 72 78 80 70" },
  { lettre: "e", d: "M20 72 C36 68 56 56 54 46 C52 36 38 38 36 52 C34 68 46 80 60 79 C68 78 75 73 80 68" },
  { lettre: "i", d: "M24 72 C34 66 42 56 45 48 C45 62 43 77 54 80 C63 82 71 76 78 70", complement: "M45 36 h0.1" },
  { lettre: "u", d: "M14 72 C24 64 31 56 34 48 C32 62 31 78 44 79 C57 80 61 64 62 48 C61 62 61 78 71 79 C78 80 82 75 86 70" },
  { lettre: "t", haute: true, d: "M24 72 C34 64 44 44 47 22 C45 46 44 70 55 79 C64 84 72 77 78 70", complement: "M36 42 H58" },
  { lettre: "c", d: "M64 52 C57 42 42 44 38 57 C34 70 46 82 60 79 C68 77 74 72 79 68" },
  { lettre: "o", d: "M52 48 C38 46 31 60 36 72 C41 82 58 80 61 66 C63 54 56 47 52 48 C60 46 68 47 76 50" },
  { lettre: "a", d: "M63 52 C56 43 41 46 38 60 C35 74 51 82 59 69 C62 63 63 56 63 49 C63 62 62 78 71 79 C77 80 81 75 85 70" },
];

/** Les lettres proposées selon la ceinture : d'abord les plus simples. */
export function lettresPour(couleur: CouleurVisee): LettreTrace[] {
  if (couleur === "jaune" || couleur === "orange") return LETTRES.slice(0, 4);
  if (couleur === "verte" || couleur === "bleue") return LETTRES.slice(0, 6);
  return LETTRES;
}

export const phraseTrace = (l: string) => `Trace la lettre ${l}. Commence au point vert.`;
export const PHRASES_TRACE = [...LETTRES.map((l) => phraseTrace(l.lettre)), "Bravo !", "Essaie encore, suis bien le chemin.", "Regarde comment je fais."];

/** Points d'un tracé (coordonnées SVG) : progression le long des repères, dans l'ordre. */
export function progression(reperes: Array<[number, number]>, trace: Array<[number, number]>, rayon = 11): number {
  let k = 0;
  for (const [x, y] of trace) {
    while (k < reperes.length && Math.hypot(reperes[k][0] - x, reperes[k][1] - y) <= rayon) k++;
  }
  return reperes.length ? k / reperes.length : 0;
}

/** Le tracé s'est-il trop éloigné du chemin ? (distance au repère le plus proche) */
export function ecartMax(reperes: Array<[number, number]>, trace: Array<[number, number]>): number {
  let max = 0;
  for (const [x, y] of trace) {
    let min = Infinity;
    for (const [rx, ry] of reperes) min = Math.min(min, Math.hypot(rx - x, ry - y));
    max = Math.max(max, min);
  }
  return max;
}
