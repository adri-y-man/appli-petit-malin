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

/** Sciences et technologie au CE1 (même programme, partie CE1). */
export function domaineSciencesCE1(): Domaine {
  return {
    id: "sciences",
    nom: "Sciences",
    ceintures: ceintures([
      { objectifs: ["Les besoins d'une plante : l'eau et la lumière", "Racine, tige, feuille, fleur", "Les cinq sens", "L'eau gèle, la glace fond"], jeux: ["sciences-plantes", "sciences-sens", "sciences-etats"] },
      { objectifs: ["Herbivore, carnivore, omnivore", "Ce que nous apportent les aliments", "Solidification et fusion ; l'air est une matière"], jeux: ["sciences-plantes", "sciences-repas", "sciences-etats"] },
      { objectifs: ["Le circuit électrique : ouvert ou fermé", "Les objets qui fonctionnent à l'électricité", "Peser avec des masses marquées", "Les dents : incisives, canines, molaires"], jeux: ["sciences-electricite", "sciences-peser", "sciences-dents"] },
      { objectifs: ["Conducteurs et isolants", "Les parties d'un objet et leur rôle", "Les relations entre les êtres vivants", "Commander un robot", "Composer un repas équilibré"], jeux: ["sciences-electricite", "sciences-plantes", "sciences-robot", "sciences-repas"] },
      { objectifs: ["Comparer et classer des masses", "La masse se conserve quand l'eau gèle", "Programmer un robot en 4 ou 5 étapes", "L'attention", "Les sens chez les animaux"], jeux: ["sciences-peser", "sciences-etats", "sciences-robot", "sciences-dents", "sciences-sens"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["sciences-electricite", "sciences-peser", "sciences-etats", "sciences-plantes", "sciences-repas", "sciences-robot"] }),
  };
}

/** Sciences et technologie au CE2 (même programme, partie CE2). */
export function domaineSciencesCE2(): Domaine {
  return {
    id: "sciences",
    nom: "Sciences",
    ceintures: ceintures([
      { objectifs: ["Solide ou liquide : forme propre, surface horizontale", "Grammes et kilogrammes", "La graine, la fleur, le fruit", "Les pièces de l'ordinateur"], jeux: ["sciences-matiere-ce2", "sciences-grandir", "sciences-numerique"] },
      { objectifs: ["Nageoires, ailes, pattes : se déplacer", "Le biceps et le triceps", "Comparer des contenances"], jeux: ["sciences-animaux-ce2", "sciences-corps-ce2", "sciences-matiere-ce2"] },
      { objectifs: ["Chenille, chrysalide, papillon ; têtard, grenouille", "Les chaînes alimentaires", "Programmer un robot", "Chercher une information sur internet"], jeux: ["sciences-grandir", "sciences-animaux-ce2", "sciences-robot", "sciences-numerique"] },
      { objectifs: ["Le sol, un milieu vivant", "Le cœur et la respiration pendant l'effort", "Mesurer une durée avec un sablier", "Les pièces d'un objet technique"], jeux: ["sciences-animaux-ce2", "sciences-corps-ce2", "sciences-matiere-ce2", "sciences-numerique"] },
      { objectifs: ["Croissance avec ou sans mues", "Apprendre : répéter, relire, dormir", "Tout le programme de l'année"], jeux: ["sciences-grandir", "sciences-corps-ce2", "sciences-matiere-ce2", "sciences-animaux-ce2", "sciences-numerique", "sciences-robot"] },
    ]),
    rouge: ceintureRouge({ objectifs: ["Tout le programme de l'année, sans hésiter"], jeux: ["sciences-matiere-ce2", "sciences-grandir", "sciences-animaux-ce2", "sciences-corps-ce2", "sciences-numerique", "sciences-robot"] }),
  };
}
