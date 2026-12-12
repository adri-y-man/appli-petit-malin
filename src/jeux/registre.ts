import type { VarianteCalcul } from "./calcul-flash";
import { sansSosies, type JeuChoixDef } from "./types";
import { choixSansSosies } from "../ui/noms-objets";
import { MAISONS_DU_NOMBRE } from "./maisons-du-nombre";
import { COMPTE_LES_OBJETS } from "./compte-les-objets";
import { JEU_DES_SYLLABES, LECTURE_FLASH } from "./jeux-lecture";
import { DIZAINES_ET_UNITES, QUELLE_FORME } from "./jeux-nombres";
import { COMPOSE_LE_MOT, TAPE_LES_SYLLABES } from "./jeux-mots";
import { CROCODILE, QUI_EN_A_LE_PLUS } from "./jeux-comparer";
import { COLLIER_DE_PERLES, ENIGMES_DU_RENARD, PROBLEMES_DU_RENARD } from "./jeux-logique";
import { COMPLETE_LA_SUITE, GRAND_LONG_LOURD, LETTRE_MANQUANTE, LETTRES_JUMELLES, SON_CACHE } from "./jeux-gs";
import { MAJUSCULE_MINUSCULE, PARTAGE_DU_GOUTER, SOUS_LE_CHAPEAU, TRAIN_DES_ANIMAUX, TROUVE_L_INTRUS } from "./jeux-gs2";
import { BOUTIQUE_DU_RENARD, DIAGRAMME_DU_RENARD, DICTEE_DE_NOMBRES, DROITE_GRADUEE, REGLE_DU_RENARD, TROUVE_LE_BON_SON } from "./jeux-cp2";
import { ACCORDE, COMPTINE_DU_RENARD, JEU_DE_L_OIE, MOTS_QUI_RIMENT, OPERATIONS_POSEES, REFORME_LE_MOT, SOMME_DE_FRUITS } from "./jeux-serie4";
import { PREMIERES_LECTURES } from "./premieres-lectures";
import { LES_COULEURS } from "./les-couleurs";
import { MON_PRENOM } from "./mon-prenom";
import { PREMIERES_LETTRES } from "./premieres-lettres";
import { AUTANT_QUE } from "./autant-que";
import { HISTOIRES_DU_RENARD, PUZZLES_TANGRAM, REPETE_AVEC_MOI } from "./jeux-serie5";
import { DETECTIVE_DE_LA_PHRASE, FAMILLES_DE_MOTS, LE_BON_PETIT_MOT, LE_MOT_JUSTE, LE_TYPE_DE_PHRASE, LES_VERBES_DU_RENARD, ORDRE_ALPHABETIQUE, TRI_DES_MOTS } from "./jeux-ce1-langue";
import { ANGLAIS_COULEURS, ANGLAIS_EMOTIONS, ANGLAIS_JOURS, ANGLAIS_LETTRES, ANGLAIS_NOMBRES, ANGLAIS_OU_BALLON, ANGLAIS_OU_EST } from "./jeux-anglais";
import { FIGURES_CE2, FRACTIONS_CE2, LES_MILLIERS, MESURES_CE2, OPERATIONS_CE2 } from "./jeux-ce2-maths";
import { ACCORDS_CE2, CONJUGAISON_CE2, GRAMMAIRE_CE2, VOCABULAIRE_CE2 } from "./jeux-ce2-francais";
import { HG_FRANCE, HG_PAYSAGES, HG_PREHISTOIRE, HG_ROME, HG_ROYAUME } from "./jeux-histoire-geo-ce2";
import { HG_MILIEUX, HG_PASSE, HG_PERIODES, HG_TRACES, HG_VILLES } from "./jeux-histoire-geo-ce1";
import { HG_AVANT_APRES, HG_CALENDRIER, HG_MONDE, HG_SAISONS, HG_SE_REPERER } from "./jeux-histoire-geo";
import { SCIENCES_ANIMAUX_CE2, SCIENCES_CORPS_CE2, SCIENCES_GRANDIR, SCIENCES_MATIERE_CE2, SCIENCES_NUMERIQUE } from "./jeux-sciences-ce2";
import { SCIENCES_DENTS, SCIENCES_ELECTRICITE, SCIENCES_ETATS, SCIENCES_PESER, SCIENCES_PLANTES, SCIENCES_REPAS, SCIENCES_ROBOT, SCIENCES_SENS } from "./jeux-sciences-ce1";
import { SCIENCES_ALIMENTS, SCIENCES_BALANCE, SCIENCES_CORPS, SCIENCES_EAU, SCIENCES_GESTES, SCIENCES_OBJETS, SCIENCES_THERMOMETRE, SCIENCES_VIVANT } from "./jeux-sciences";
import { LES_SOLIDES, MESURER_ET_PESER, RANGS_ET_SUITES } from "./jeux-ce1-mesures";
import { CENTAINES_DIZAINES_UNITES, FRACTIONS_EN_PARTS, SYMETRIE, TABLES_DU_RENARD } from "./jeux-ce1-nombres";
import { CONJUGUE, DICTEE_DU_RENARD, LIS_ET_COMPRENDS, QUELLE_HEURE, REMETS_LA_PHRASE, TROUVE_LE_BON_ARTICLE } from "./jeux-cp";

/** Comment se joue chaque jeu disponible. */
export type Moteur = { type: "calcul"; variante?: VarianteCalcul } | { type: "choix"; def: JeuChoixDef<any, any> } | { type: "trace" };

export const MOTEURS: Record<string, Moteur> = {
  "calcul-flash": { type: "calcul" },
  "defi-chrono": { type: "calcul" },
  // Variantes du calcul mental, avec les procédures de la ceinture en cours.
  "calculs-2-termes": { type: "calcul", variante: "deux-termes" },
  "premieres-equations": { type: "calcul", variante: "equations" },
  "maisons-du-nombre": { type: "choix", def: MAISONS_DU_NOMBRE },
  "compte-les-objets": { type: "choix", def: COMPTE_LES_OBJETS },
  "les-couleurs": { type: "choix", def: LES_COULEURS },
  "mon-prenom": { type: "choix", def: MON_PRENOM },
  "premieres-lettres": { type: "choix", def: PREMIERES_LETTRES },
  "autant-que": { type: "choix", def: AUTANT_QUE },
  "jeu-des-syllabes": { type: "choix", def: JEU_DES_SYLLABES },
  "premieres-lectures": { type: "choix", def: sansSosies(PREMIERES_LECTURES, choixSansSosies) },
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
  "son-cache": { type: "choix", def: sansSosies(SON_CACHE, choixSansSosies) },
  "grand-long-lourd": { type: "choix", def: GRAND_LONG_LOURD },
  "lettre-manquante": { type: "choix", def: LETTRE_MANQUANTE },
  "dictee-du-renard": { type: "choix", def: DICTEE_DU_RENARD },
  "remets-la-phrase": { type: "choix", def: REMETS_LA_PHRASE },
  "trouve-le-bon-article": { type: "choix", def: TROUVE_LE_BON_ARTICLE },
  conjugue: { type: "choix", def: CONJUGUE },
  "lis-et-comprends": { type: "choix", def: LIS_ET_COMPRENDS },
  "quelle-heure": { type: "choix", def: QUELLE_HEURE },
  "train-des-animaux": { type: "choix", def: sansSosies(TRAIN_DES_ANIMAUX, choixSansSosies) },
  "sous-le-chapeau": { type: "choix", def: SOUS_LE_CHAPEAU },
  "partage-du-gouter": { type: "choix", def: PARTAGE_DU_GOUTER },
  "trouve-l-intrus": { type: "choix", def: TROUVE_L_INTRUS },
  "majuscule-minuscule": { type: "choix", def: MAJUSCULE_MINUSCULE },
  "trouve-le-bon-son": { type: "choix", def: TROUVE_LE_BON_SON },
  "dictee-de-nombres": { type: "choix", def: DICTEE_DE_NOMBRES },
  "droite-graduee": { type: "choix", def: DROITE_GRADUEE },
  "boutique-du-renard": { type: "choix", def: BOUTIQUE_DU_RENARD },
  "regle-du-renard": { type: "choix", def: REGLE_DU_RENARD },
  "diagramme-du-renard": { type: "choix", def: DIAGRAMME_DU_RENARD },
  "somme-de-fruits": { type: "choix", def: SOMME_DE_FRUITS },
  "jeu-de-l-oie": { type: "choix", def: JEU_DE_L_OIE },
  "comptine-du-renard": { type: "choix", def: COMPTINE_DU_RENARD },
  "mots-qui-riment": { type: "choix", def: sansSosies(MOTS_QUI_RIMENT, choixSansSosies) },
  "reforme-le-mot": { type: "choix", def: sansSosies(REFORME_LE_MOT, choixSansSosies) },
  accorde: { type: "choix", def: ACCORDE },
  "operations-posees": { type: "choix", def: OPERATIONS_POSEES },
  "histoires-du-renard": { type: "choix", def: HISTOIRES_DU_RENARD },
  "repete-avec-moi": { type: "choix", def: REPETE_AVEC_MOI },
  "puzzles-tangram": { type: "choix", def: PUZZLES_TANGRAM },
  "trace-la-lettre": { type: "trace" },
  // CE1
  "le-mot-juste": { type: "choix", def: LE_MOT_JUSTE },
  "ordre-alphabetique": { type: "choix", def: ORDRE_ALPHABETIQUE },
  "familles-de-mots": { type: "choix", def: FAMILLES_DE_MOTS },
  "tri-des-mots": { type: "choix", def: TRI_DES_MOTS },
  "detective-de-la-phrase": { type: "choix", def: DETECTIVE_DE_LA_PHRASE },
  "le-bon-petit-mot": { type: "choix", def: LE_BON_PETIT_MOT },
  "les-verbes-du-renard": { type: "choix", def: LES_VERBES_DU_RENARD },
  "le-type-de-phrase": { type: "choix", def: LE_TYPE_DE_PHRASE },
  "centaines-dizaines-unites": { type: "choix", def: CENTAINES_DIZAINES_UNITES },
  "tables-du-renard": { type: "choix", def: TABLES_DU_RENARD },
  "fractions-en-parts": { type: "choix", def: FRACTIONS_EN_PARTS },
  symetrie: { type: "choix", def: SYMETRIE },
  "mesurer-et-peser": { type: "choix", def: MESURER_ET_PESER },
  "les-solides": { type: "choix", def: LES_SOLIDES },
  "rangs-et-suites": { type: "choix", def: RANGS_ET_SUITES },
  // Anglais (CP, CE1)
  "anglais-ou-est": { type: "choix", def: ANGLAIS_OU_EST },
  "anglais-couleurs": { type: "choix", def: ANGLAIS_COULEURS },
  "anglais-nombres": { type: "choix", def: ANGLAIS_NOMBRES },
  "anglais-lettres": { type: "choix", def: ANGLAIS_LETTRES },
  "anglais-jours": { type: "choix", def: ANGLAIS_JOURS },
  "anglais-emotions": { type: "choix", def: ANGLAIS_EMOTIONS },
  "anglais-ou-ballon": { type: "choix", def: ANGLAIS_OU_BALLON },
  "sciences-vivant": { type: "choix", def: SCIENCES_VIVANT },
  "sciences-corps": { type: "choix", def: SCIENCES_CORPS },
  "sciences-aliments": { type: "choix", def: SCIENCES_ALIMENTS },
  "sciences-balance": { type: "choix", def: SCIENCES_BALANCE },
  "sciences-eau": { type: "choix", def: SCIENCES_EAU },
  "sciences-thermometre": { type: "choix", def: SCIENCES_THERMOMETRE },
  "sciences-objets": { type: "choix", def: SCIENCES_OBJETS },
  "sciences-gestes": { type: "choix", def: SCIENCES_GESTES },
  "sciences-peser": { type: "choix", def: SCIENCES_PESER },
  "sciences-matiere-ce2": { type: "choix", def: SCIENCES_MATIERE_CE2 },
  "sciences-grandir": { type: "choix", def: SCIENCES_GRANDIR },
  "sciences-animaux-ce2": { type: "choix", def: SCIENCES_ANIMAUX_CE2 },
  "sciences-corps-ce2": { type: "choix", def: SCIENCES_CORPS_CE2 },
  "sciences-numerique": { type: "choix", def: SCIENCES_NUMERIQUE },
  "sciences-etats": { type: "choix", def: SCIENCES_ETATS },
  "sciences-electricite": { type: "choix", def: SCIENCES_ELECTRICITE },
  "sciences-plantes": { type: "choix", def: SCIENCES_PLANTES },
  "sciences-sens": { type: "choix", def: SCIENCES_SENS },
  "sciences-repas": { type: "choix", def: SCIENCES_REPAS },
  "sciences-dents": { type: "choix", def: SCIENCES_DENTS },
  "sciences-robot": { type: "choix", def: SCIENCES_ROBOT },
  "les-milliers": { type: "choix", def: LES_MILLIERS },
  "fractions-ce2": { type: "choix", def: FRACTIONS_CE2 },
  "operations-ce2": { type: "choix", def: OPERATIONS_CE2 },
  "mesures-ce2": { type: "choix", def: MESURES_CE2 },
  "figures-ce2": { type: "choix", def: FIGURES_CE2 },
  "conjugaison-ce2": { type: "choix", def: CONJUGAISON_CE2 },
  "grammaire-ce2": { type: "choix", def: GRAMMAIRE_CE2 },
  "accords-ce2": { type: "choix", def: ACCORDS_CE2 },
  "vocabulaire-ce2": { type: "choix", def: VOCABULAIRE_CE2 },
  "histoire-geo-saisons": { type: "choix", def: HG_SAISONS },
  "histoire-geo-calendrier": { type: "choix", def: HG_CALENDRIER },
  "histoire-geo-avant-apres": { type: "choix", def: HG_AVANT_APRES },
  "histoire-geo-se-reperer": { type: "choix", def: HG_SE_REPERER },
  "histoire-geo-monde": { type: "choix", def: HG_MONDE },
  "histoire-geo-passe": { type: "choix", def: HG_PASSE },
  "histoire-geo-prehistoire": { type: "choix", def: HG_PREHISTOIRE },
  "histoire-geo-rome": { type: "choix", def: HG_ROME },
  "histoire-geo-royaume": { type: "choix", def: HG_ROYAUME },
  "histoire-geo-france": { type: "choix", def: HG_FRANCE },
  "histoire-geo-paysages": { type: "choix", def: HG_PAYSAGES },
  "histoire-geo-periodes": { type: "choix", def: HG_PERIODES },
  "histoire-geo-traces": { type: "choix", def: HG_TRACES },
  "histoire-geo-villes": { type: "choix", def: HG_VILLES },
  "histoire-geo-milieux": { type: "choix", def: HG_MILIEUX },
};

export function estJouable(jeuId: string): boolean {
  return jeuId in MOTEURS;
}
