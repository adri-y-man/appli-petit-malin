import type { Classe, ProgrammeClasse } from "../domain/types";
import { PROGRAMME_GS } from "./programme-gs";
import { PROGRAMME_CP } from "./programme-cp";
import { PROGRAMME_CE1 } from "./programme-ce1";
import { PROGRAMME_CE2 } from "./programme-ce2";

/**
 * Programmes disponibles : GS, CP, CE1 et CE2 (la PS et la MS ont le mode Petits).
 * Les autres classes arriveront ensuite ; d'ici là, elles n'ont pas de ceintures.
 */
export const PROGRAMMES: Partial<Record<Classe, ProgrammeClasse>> = {
  GS: PROGRAMME_GS,
  CP: PROGRAMME_CP,
  CE1: PROGRAMME_CE1,
  CE2: PROGRAMME_CE2,
};

export function programmeDe(classe: Classe): ProgrammeClasse | undefined {
  return PROGRAMMES[classe];
}
