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
