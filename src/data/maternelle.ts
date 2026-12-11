import type { Classe } from "../domain/types";

// Ce que travaillent les jeux du mode Petits, d'après le programme de l'école maternelle
// (cycle 1). Ces repères sont une présentation simplifiée pour les parents, sans attente de niveau.
export const REPERES_MATERNELLE: Record<"PS" | "MS", Array<{ domaine: string; reperes: string[] }>> = {
  PS: [
    { domaine: "Les nombres", reperes: ["Dénombrer de petites quantités (jusqu'à 3, puis 4)", "Comparer deux collections : où y en a-t-il le plus ?"] },
    { domaine: "Les formes et les grandeurs", reperes: ["Reconnaître le rond, le carré, le triangle", "Comparer des longueurs", "Continuer un motif simple (rouge, bleu, rouge…)"] },
    { domaine: "Le langage", reperes: ["Comprendre une consigne dite à l'oral", "Nommer les couleurs"] },
  ],
  MS: [
    { domaine: "Les nombres", reperes: ["Dénombrer jusqu'à 6", "Décomposer les petits nombres (3, c'est 2 et 1)", "Comparer des collections, même proches"] },
    { domaine: "Les formes et les grandeurs", reperes: ["Reconnaître les formes, même tournées", "Comparer et ranger des longueurs", "Continuer un motif de 2 ou 3 éléments"] },
    { domaine: "Le langage", reperes: ["Entendre les rimes (bateau, gâteau)", "Nommer les couleurs, y compris orange, violet et rose"] },
  ],
};

export const reperesDe = (classe: Classe) => (classe === "PS" || classe === "MS" ? REPERES_MATERNELLE[classe] : []);
