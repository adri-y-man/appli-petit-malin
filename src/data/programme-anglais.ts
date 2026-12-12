import type { Classe, Domaine } from "../domain/types";
import { ceintureRouge, ceintures } from "./construire";

// Anglais du CP au CE2 : d'abord comprendre l'oral (écouter, montrer). Programme de
// langues vivantes du cycle 2 : au CP et au CE1, aucun repère chiffré, le découpage est
// une proposition ; au CE2, l'alphabet et les nombres jusqu'à 100 environ sont marqués officiels.
// Le domaine ne fait pas partie du test de départ : l'enfant commence à la ceinture blanche.

export function domaineAnglais(classe: Classe): Domaine {
  if (classe === "CE2") return anglaisCE2();
  const jusqua = classe === "CE1" ? 20 : 12;
  return {
    id: "anglais",
    nom: "Anglais",
    ceintures: ceintures([
      { objectifs: ["Comprendre des noms d'animaux", "Quatre couleurs : red, blue, yellow, green", "Compter jusqu'à 5"], jeux: ["anglais-ou-est", "anglais-couleurs", "anglais-nombres"] },
      { objectifs: ["Les animaux et les fruits", "Six couleurs", "Compter jusqu'à 10"], jeux: ["anglais-ou-est", "anglais-couleurs", "anglais-nombres"] },
      { objectifs: ["La nourriture et les objets de tous les jours", "Les dix couleurs", "Reconnaître les nombres jusqu'à 10"], jeux: ["anglais-ou-est", "anglais-couleurs", "anglais-nombres"] },
      { objectifs: ["Les objets et la nature", `Les nombres jusqu'à ${jusqua}`], jeux: ["anglais-ou-est", "anglais-nombres", "anglais-couleurs"] },
      { objectifs: ["Tous les mots de l'année, sans hésiter", `Les nombres jusqu'à ${jusqua}`], jeux: ["anglais-ou-est", "anglais-nombres", "anglais-couleurs"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Reconnaître très vite tous les mots de l'année"], jeux: ["anglais-ou-est", "anglais-nombres", "anglais-couleurs"] }),
  };
}

/**
 * CE2 (programme de langues vivantes du cycle 2) : reconnaître les lettres de l'alphabet et
 * les nombres jusqu'à 100 environ, les jours de la semaine, les émotions, suivre une consigne
 * pour se repérer dans l'espace (under, behind, in front of).
 */
function anglaisCE2(): Domaine {
  return {
    id: "anglais",
    nom: "Anglais",
    ceintures: ceintures([
      { objectifs: ["Les nombres jusqu'à 20", "Les couleurs", "Les animaux, la nourriture, les objets"], jeux: ["anglais-nombres", "anglais-ou-est", "anglais-couleurs"] },
      { objectifs: ["Les jours de la semaine", "Les lettres de A à M"], jeux: ["anglais-jours", "anglais-lettres", "anglais-ou-est"] },
      { objectifs: ["Les émotions : happy, sad, angry, surprised", "Les nombres jusqu'à 50"], jeux: ["anglais-emotions", "anglais-nombres", "anglais-jours"] },
      { objectifs: ["Where is the ball? Under, behind, in front of, above", "Toutes les lettres de l'alphabet", "Scared, tired"], jeux: ["anglais-ou-ballon", "anglais-lettres", "anglais-emotions"] },
      { objectifs: ["!Reconnaître les nombres jusqu'à 100 environ", "!Reconnaître toutes les lettres de l'alphabet", "Tous les mots de l'année"], jeux: ["anglais-nombres", "anglais-lettres", "anglais-ou-ballon", "anglais-jours", "anglais-emotions"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Reconnaître très vite tous les mots de l'année"], jeux: ["anglais-nombres", "anglais-ou-est", "anglais-ou-ballon", "anglais-emotions"] }),
  };
}

/** Les jeux d'anglais ne servent pas au test de départ. */
export const estJeuAnglais = (jeuId: string) => jeuId.startsWith("anglais-");
