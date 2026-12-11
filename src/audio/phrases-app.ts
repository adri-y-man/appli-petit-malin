import { COULEURS, ROUGE } from "../domain/types";

// Ce que le renard dit en dehors des jeux. Pas de prénom dans ces phrases :
// elles sont générées à l'avance, une fois pour toutes.

export const PHRASES_APP = {
  epreuveGagnee: (couleur: string) => `Bravo ! Tu as gagné la ceinture ${couleur} !`,
  epreuveRatee: "Presque ! Tu pourras réessayer demain.",
  epreuveLoin: "On s'entraîne encore ! Tu pourras réessayer demain.",
  serieFinie: "Série terminée ! Bravo pour ton entraînement.",
  defiPret: "C'est le moment de passer l'épreuve ! Touche la flèche.",
  testPropose: "Touche la flèche pour faire le test de départ avec moi.",
  testAccueil: "Montre-moi ce que tu sais déjà faire ! Réponds comme tu peux, ce n'est pas grave si tu ne sais pas.",
  testFin: "Merci ! Je sais maintenant par où commencer.",
  toutGagne: "Tu as toutes les ceintures ! Tu peux continuer à t'entraîner.",
  armoire: "Voici ton armoire à ceintures !",
  armoireNouvelle: "Ta nouvelle ceinture est rangée dans ton armoire !",
  // Mode Petits (PS, MS)
  petitsAccueil: "Coucou ! Tu viens jouer avec moi ? Demande à un grand de rester à côté de toi.",
  petitsDort: "Chut… le renard dort. On rejouera demain !",
  petitsAutocollant: "Bravo ! Voici un autocollant pour ton album.",
  petitsFin: "Bravo ! Le renard est fatigué, il va dormir. À demain !",
  petitsAlbum: "Voici ton album d'autocollants.",
  rentree: "C'est la rentrée ! Demande à un grand de venir choisir ta nouvelle classe.",
};

export function phrasesApp(): string[] {
  const { epreuveGagnee, ...fixes } = PHRASES_APP;
  return [...COULEURS.slice(1), ROUGE].map((c) => epreuveGagnee(c)).concat(Object.values(fixes) as string[]);
}

/** « de Léo », « d'Inès ». */
/** « de Léo », « d'Inès », « d'Œdipe », « de Yanis » (y + voyelle se prononce comme une consonne). */
export const de = (nom: string) => (/^([aeiouéèêëîïôöûüœæâàh]|y(?![aeiouyéè]))/i.test(nom) ? `d'${nom}` : `de ${nom}`);
