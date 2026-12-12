import type { Classe, Domaine } from "../domain/types";
import { ceintureRouge, ceintures } from "./construire";

// Anglais au CP et au CE1 : d'abord comprendre l'oral (écouter, montrer).
// Découpage proposé, à aligner sur le programme officiel de langues vivantes
// du cycle 2 dès qu'il aura été relu (voir docs/questions-ouvertes.md) : aucun
// repère n'est marqué officiel pour l'instant.
// Le domaine ne fait pas partie du test de départ : l'enfant commence à la ceinture blanche.

export function domaineAnglais(classe: Classe): Domaine {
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

/** Les jeux d'anglais ne servent pas au test de départ. */
export const estJeuAnglais = (jeuId: string) => jeuId.startsWith("anglais-");
