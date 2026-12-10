import type { JeuChoixDef } from "./types";
import { MAISONS_DU_NOMBRE } from "./maisons-du-nombre";
import { COMPTE_LES_OBJETS } from "./compte-les-objets";
import { JEU_DES_SYLLABES, LECTURE_FLASH } from "./jeux-lecture";
import { DIZAINES_ET_UNITES, QUELLE_FORME } from "./jeux-nombres";
import { COMPOSE_LE_MOT, TAPE_LES_SYLLABES } from "./jeux-mots";
import { CROCODILE, QUI_EN_A_LE_PLUS } from "./jeux-comparer";
import { COLLIER_DE_PERLES, ENIGMES_DU_RENARD, PROBLEMES_DU_RENARD } from "./jeux-logique";
import { COMPLETE_LA_SUITE, GRAND_LONG_LOURD, LETTRE_MANQUANTE, LETTRES_JUMELLES, SON_CACHE } from "./jeux-gs";
import { CONJUGUE, DICTEE_DU_RENARD, LIS_ET_COMPRENDS, QUELLE_HEURE, REMETS_LA_PHRASE, TROUVE_LE_BON_ARTICLE } from "./jeux-cp";

/** Comment se joue chaque jeu disponible. */
export type Moteur = { type: "calcul" } | { type: "choix"; def: JeuChoixDef<any, any> };

export const MOTEURS: Record<string, Moteur> = {
  "calcul-flash": { type: "calcul" },
  "defi-chrono": { type: "calcul" },
  "maisons-du-nombre": { type: "choix", def: MAISONS_DU_NOMBRE },
  "compte-les-objets": { type: "choix", def: COMPTE_LES_OBJETS },
  "jeu-des-syllabes": { type: "choix", def: JEU_DES_SYLLABES },
  "lecture-flash": { type: "choix", def: LECTURE_FLASH },
  "dizaines-et-unites": { type: "choix", def: DIZAINES_ET_UNITES },
  "quelle-forme": { type: "choix", def: QUELLE_FORME },
  "tape-les-syllabes": { type: "choix", def: TAPE_LES_SYLLABES },
  "compose-le-mot": { type: "choix", def: COMPOSE_LE_MOT },
  crocodile: { type: "choix", def: CROCODILE },
  "qui-en-a-le-plus": { type: "choix", def: QUI_EN_A_LE_PLUS },
  "problemes-du-renard": { type: "choix", def: PROBLEMES_DU_RENARD },
  "enigmes-du-renard": { type: "choix", def: ENIGMES_DU_RENARD },
  "collier-de-perles": { type: "choix", def: COLLIER_DE_PERLES },
  "complete-la-suite": { type: "choix", def: COMPLETE_LA_SUITE },
  "lettres-jumelles": { type: "choix", def: LETTRES_JUMELLES },
  "son-cache": { type: "choix", def: SON_CACHE },
  "grand-long-lourd": { type: "choix", def: GRAND_LONG_LOURD },
  "lettre-manquante": { type: "choix", def: LETTRE_MANQUANTE },
  "dictee-du-renard": { type: "choix", def: DICTEE_DU_RENARD },
  "remets-la-phrase": { type: "choix", def: REMETS_LA_PHRASE },
  "trouve-le-bon-article": { type: "choix", def: TROUVE_LE_BON_ARTICLE },
  conjugue: { type: "choix", def: CONJUGUE },
  "lis-et-comprends": { type: "choix", def: LIS_ET_COMPRENDS },
  "quelle-heure": { type: "choix", def: QUELLE_HEURE },
};

export function estJouable(jeuId: string): boolean {
  return jeuId in MOTEURS;
}
