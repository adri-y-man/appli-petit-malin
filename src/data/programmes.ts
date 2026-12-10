import type { Classe, ProgrammeClasse } from "../domain/types";
import { PROGRAMME_GS } from "./programme-gs";
import { PROGRAMME_CP } from "./programme-cp";

/**
 * Programmes disponibles. Vague 1 : GS et CP. Les autres classes arriveront
 * avec les vagues 2 et 3 ; d'ici là, elles n'ont pas de ceintures.
 */
export const PROGRAMMES: Partial<Record<Classe, ProgrammeClasse>> = {
  GS: PROGRAMME_GS,
  CP: PROGRAMME_CP,
};

export function programmeDe(classe: Classe): ProgrammeClasse | undefined {
  return PROGRAMMES[classe];
}
