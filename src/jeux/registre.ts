import type { JeuChoixDef } from "./types";
import { MAISONS_DU_NOMBRE } from "./maisons-du-nombre";
import { COMPTE_LES_OBJETS } from "./compte-les-objets";

/** Comment se joue chaque jeu disponible. */
export type Moteur = { type: "calcul" } | { type: "choix"; def: JeuChoixDef<any> };

export const MOTEURS: Record<string, Moteur> = {
  "calcul-flash": { type: "calcul" },
  "defi-chrono": { type: "calcul" },
  "maisons-du-nombre": { type: "choix", def: MAISONS_DU_NOMBRE },
  "compte-les-objets": { type: "choix", def: COMPTE_LES_OBJETS },
};

export function estJouable(jeuId: string): boolean {
  return jeuId in MOTEURS;
}
