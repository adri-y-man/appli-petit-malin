import type { Domaine } from "../domain/types";
import { ceintureRouge, ceintures } from "./construire";

// Sciences et technologie au CP, d'après le programme du cycle 2 publié en juin
// 2026 (arrêté MENE2611650A). Le programme ne fixe ni période ni ordre : le
// découpage en ceintures est une proposition, aucun repère n'est marqué officiel.
// Le domaine ne fait pas partie du test de départ : l'enfant commence à la ceinture blanche.

export function domaineSciencesCP(): Domaine {
  return {
    id: "sciences",
    nom: "Sciences",
    ceintures: ceintures([
      { objectifs: ["Vivant ou non vivant", "Les parties du corps", "Objet fabriqué ou trouvé dans la nature"], jeux: ["sciences-vivant", "sciences-corps", "sciences-objets"] },
      { objectifs: ["Les familles d'aliments", "Ce que fabriquent les êtres vivants (nid, lait, laine…)", "Les gestes pour sa santé et pour la planète"], jeux: ["sciences-aliments", "sciences-vivant", "sciences-gestes"] },
      { objectifs: ["Comparer des masses avec une balance", "L'eau liquide ou solide", "Les objets qui répondent à un besoin"], jeux: ["sciences-balance", "sciences-eau", "sciences-objets"] },
      { objectifs: ["Lire un thermomètre", "Les articulations", "Où vivent les animaux"], jeux: ["sciences-thermometre", "sciences-corps", "sciences-vivant", "sciences-eau"] },
      { objectifs: ["D'où viennent les aliments", "Avec quoi on fabrique les objets", "Trouver le plus lourd de trois objets", "Lire un thermomètre au degré près"], jeux: ["sciences-aliments", "sciences-objets", "sciences-balance", "sciences-thermometre", "sciences-corps", "sciences-gestes"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["sciences-vivant", "sciences-aliments", "sciences-balance", "sciences-thermometre", "sciences-objets", "sciences-corps"] }),
  };
}
