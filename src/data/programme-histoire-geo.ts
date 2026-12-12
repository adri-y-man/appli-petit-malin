import type { Domaine } from "../domain/types";
import { ceintureRouge, ceintures } from "./construire";

// Histoire-géographie au CP, d'après le programme du cycle 2 (2026). En histoire, le
// programme ne fixe pas de durée : les trois thèmes sont travaillés ensemble toute
// l'année. En géographie, « Autour de l'école » dure trois périodes, puis « Des
// représentations du monde » deux périodes : les ceintures suivent cet ordre.
// Le domaine ne fait pas partie du test de départ : l'enfant commence à la ceinture blanche.

export function domaineHistoireGeoCP(): Domaine {
  return {
    id: "histoire-geo",
    nom: "Histoire-géo",
    ceintures: ceintures([
      { objectifs: ["Les saisons et leurs caractéristiques", "Le matin, le midi, le soir", "Devant, derrière, à gauche, à droite…"], jeux: ["histoire-geo-saisons", "histoire-geo-avant-apres", "histoire-geo-se-reperer"] },
      { objectifs: ["!Les sept jours de la semaine", "Hier, aujourd'hui, demain", "Reconnaître un objet vu d'en haut"], jeux: ["histoire-geo-calendrier", "histoire-geo-avant-apres", "histoire-geo-se-reperer"] },
      { objectifs: ["!Les douze mois de l'année", "Les outils pour mesurer le temps", "Se repérer sur le plan du quartier", "L'alternance du jour et de la nuit"], jeux: ["histoire-geo-calendrier", "histoire-geo-se-reperer", "histoire-geo-saisons"] },
      { objectifs: ["Globe et planisphère", "Les continents et les océans", "Passé, présent, futur", "Les générations"], jeux: ["histoire-geo-monde", "histoire-geo-avant-apres", "histoire-geo-se-reperer"] },
      { objectifs: ["Nord, sud, est, ouest", "Situer la France", "Les grands foyers de peuplement", "!L'année (12 mois), la semaine (7 jours), la journée (24 heures)"], jeux: ["histoire-geo-monde", "histoire-geo-calendrier", "histoire-geo-avant-apres", "histoire-geo-saisons"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["histoire-geo-monde", "histoire-geo-calendrier", "histoire-geo-avant-apres", "histoire-geo-se-reperer", "histoire-geo-saisons"] }),
  };
}

/**
 * Histoire-géographie au CE1. En histoire, pas de durée : les trois thèmes se travaillent
 * ensemble toute l'année. En géographie, « La Terre est peuplée » (une ou deux périodes)
 * puis « Les lieux où vivent les êtres humains » (trois ou quatre périodes).
 */
export function domaineHistoireGeoCE1(): Domaine {
  return {
    id: "histoire-geo",
    nom: "Histoire-géo",
    ceintures: ceintures([
      { objectifs: ["Passé proche et passé lointain", "!Années, décennies, siècles, millénaires", "Les cinq grandes périodes sur la frise", "Une grande ville par continent"], jeux: ["histoire-geo-passe", "histoire-geo-periodes", "histoire-geo-villes"] },
      { objectifs: ["Les traces du passé et leur période", "Ville et village", "Les trois zones climatiques"], jeux: ["histoire-geo-traces", "histoire-geo-villes", "histoire-geo-milieux", "histoire-geo-passe"] },
      { objectifs: ["Des figures de chaque période", "Archéologue, historien, archiviste", "Forêt, désert, prairie, savane"], jeux: ["histoire-geo-periodes", "histoire-geo-traces", "histoire-geo-milieux"] },
      { objectifs: ["Montagne, plaine, plateau, vallée", "Fleuve ou rivière", "Ranger des moments du passé"], jeux: ["histoire-geo-milieux", "histoire-geo-passe", "histoire-geo-periodes"] },
      { objectifs: ["!Les dates : 476, 1492, 1789", "!Andes, Alpes, Atlas, Himalaya, Rocheuses ; Amazone, Mississippi, Nil", "Les grands foyers de peuplement"], jeux: ["histoire-geo-periodes", "histoire-geo-milieux", "histoire-geo-villes", "histoire-geo-traces"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["histoire-geo-periodes", "histoire-geo-milieux", "histoire-geo-villes", "histoire-geo-traces", "histoire-geo-passe"] }),
  };
}

/**
 * Histoire-géographie au CE2. En histoire, le programme fixe l'ordre : la Préhistoire
 * (période 1), Rome et la Gaule (périodes 2 et 3), le royaume de France (périodes 4 et 5).
 * En géographie : la population en France (une période), se loger (deux), travailler (deux).
 */
export function domaineHistoireGeoCE2(): Domaine {
  return {
    id: "histoire-geo",
    nom: "Histoire-géo",
    ceintures: ceintures([
      { objectifs: ["!Paléolithique et Néolithique (période 1)", "!Les cinq premières agglomérations de France", "Fortes et faibles densités"], jeux: ["histoire-geo-prehistoire", "histoire-geo-france"] },
      { objectifs: ["!La vie à Rome : forum, thermes, amphithéâtre (périodes 2 et 3)", "!Les massifs et les grands fleuves de France", "Se loger : les paysages"], jeux: ["histoire-geo-rome", "histoire-geo-france", "histoire-geo-paysages", "histoire-geo-prehistoire"] },
      { objectifs: ["!52 av. J.-C. : Alésia ; l'empereur Auguste", "La Gaule romaine", "Centre-ville, grand ensemble, lotissement"], jeux: ["histoire-geo-rome", "histoire-geo-paysages", "histoire-geo-france"] },
      { objectifs: ["!987 : Hugues Capet ; le sacre (périodes 4 et 5)", "Travailler : usine, champs, magasins, bureaux, stations"], jeux: ["histoire-geo-royaume", "histoire-geo-paysages", "histoire-geo-rome"] },
      { objectifs: ["!La guerre de Cent Ans ; Capétiens et Valois", "L'impôt, la monnaie, l'armée, la justice du roi", "Tous les paysages de France"], jeux: ["histoire-geo-royaume", "histoire-geo-paysages", "histoire-geo-france", "histoire-geo-prehistoire"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["histoire-geo-royaume", "histoire-geo-rome", "histoire-geo-prehistoire", "histoire-geo-france", "histoire-geo-paysages"] }),
  };
}
