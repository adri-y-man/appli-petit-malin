import type { ProgrammeClasse } from "../domain/types";
import { ceintureRouge, ceintures, chrono } from "./construire";

// CE1 : programme du cycle 2. Les objectifs marqués « ! » sont datés ou chiffrés
// par le programme lui-même ; le reste du découpage est une proposition.
// À vérifier ligne à ligne avec le texte du BO (voir docs/questions-ouvertes.md) :
// seuls les repères dont nous sommes sûrs sont marqués officiels pour l'instant.
// Tables de multiplication : 2, 5 et 10, puis 3 et 4 (docs/decisions.md).

export const PROGRAMME_CE1: ProgrammeClasse = {
  classe: "CE1",
  source: "Programmes de français et de mathématiques du cycle 2, Bulletin officiel n°41 du 31 octobre 2024",
  domaines: [
    {
      id: "lecture",
      nom: "Lecture",
      ceintures: ceintures([
        { objectifs: ["Lire tous les sons sans hésiter", "Comprendre un texte court lu seul"], jeux: ["lecture-flash", "lis-et-comprends"] },
        { objectifs: ["Lire des mots longs d'un coup d'œil", "Les contraires"], jeux: ["lecture-flash", "le-mot-juste"] },
        { objectifs: ["L'ordre alphabétique", "Retrouver une information dans un texte"], jeux: ["ordre-alphabetique", "lis-et-comprends"] },
        { objectifs: ["Lire des groupes de mots d'un coup d'œil", "Les familles de mots", "Les synonymes"], jeux: ["lecture-flash", "familles-de-mots", "le-mot-juste"] },
        { objectifs: ["Lire une phrase d'un coup d'œil", "Comprendre ce qui n'est pas écrit", "Comprendre un texte d'une page"], jeux: ["lis-et-comprends", "lecture-flash"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Chercher dans le dictionnaire (deuxième et troisième lettres)", "Comprendre un texte documentaire"], jeux: ["ordre-alphabetique", "lis-et-comprends"] }),
    },
    {
      id: "langue",
      nom: "Langue",
      ceintures: ceintures([
        { objectifs: ["Être et avoir au présent", "Mots invariables (toujours, beaucoup…)", "La phrase : majuscule et point"], jeux: ["les-verbes-du-renard", "dictee-du-renard", "remets-la-phrase"] },
        { objectifs: ["Le nom, le verbe, le déterminant, l'adjectif", "Présent des verbes en -er"], jeux: ["tri-des-mots", "les-verbes-du-renard"] },
        { objectifs: ["Trouver le verbe d'une phrase", "a ou à, et ou est", "Le pluriel des noms"], jeux: ["detective-de-la-phrase", "le-bon-petit-mot", "accorde"] },
        { objectifs: ["Trouver le sujet du verbe", "Présent de aller, faire, dire, venir"], jeux: ["detective-de-la-phrase", "les-verbes-du-renard"] },
        { objectifs: ["son ou sont, on ou ont", "Accorder le verbe avec son sujet", "Écrire les mots invariables"], jeux: ["le-bon-petit-mot", "les-verbes-du-renard", "dictee-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Le futur des verbes en -er, d'être et d'avoir", "Toutes les sortes de mots, sans se tromper"], jeux: ["les-verbes-du-renard", "tri-des-mots"] }),
    },
    {
      id: "calcul",
      nom: "Calcul mental",
      ceintures: ceintures([
        { objectifs: ["Tables d'addition dans les deux sens", "Ajouter ou retrancher des dizaines", "Passer la dizaine (47 + 8)"], jeux: ["calcul-flash", "calculs-2-termes"], epreuve: chrono(60, 6) },
        { objectifs: ["Tables de multiplication de 2, de 5 et de 10", "Doubles et moitiés jusqu'à 100"], jeux: ["tables-du-renard", "calcul-flash"], epreuve: chrono(60, 6) },
        { objectifs: ["Ajouter ou retrancher 9, 11, 19, 21", "Additionner deux nombres à deux chiffres", "Compléments à 100"], jeux: ["calcul-flash", "premieres-equations", "operations-posees"], epreuve: chrono(90, 7) },
        { objectifs: ["Tables de multiplication de 3 et de 4", "Multiplier par 10", "Soustraire deux nombres à deux chiffres"], jeux: ["tables-du-renard", "calcul-flash", "operations-posees"], epreuve: chrono(90, 7) },
        { objectifs: ["Toutes les tables de l'année, sans hésiter", "Calculer vite : 10 résultats en 3 minutes"], jeux: ["defi-chrono", "tables-du-renard"], epreuve: chrono(180, 10) },
      ]),
      rouge: ceintureRouge({ objectifs: ["Ajouter ou retrancher des centaines", "Les tables dans les deux sens (? × 4 = 28)", "Doubles et moitiés jusqu'à 1 000"], jeux: ["calcul-flash", "premieres-equations"], epreuve: chrono(180, 11) }),
    },
    {
      id: "nombres-problemes",
      nom: "Nombres et problèmes",
      ceintures: ceintures([
        { objectifs: ["Les nombres jusqu'à 100", "Problèmes : ajouter, retirer, comparer"], jeux: ["centaines-dizaines-unites", "problemes-du-renard"] },
        { objectifs: ["Les centaines : nombres jusqu'à 500", "Comparer et ranger les nombres"], jeux: ["centaines-dizaines-unites", "crocodile"] },
        { objectifs: ["Problèmes de groupes égaux et de partage", "Lire l'heure : heures et demi-heures"], jeux: ["problemes-du-renard", "quelle-heure"] },
        { objectifs: ["Les fractions : un demi, un tiers, un quart", "Problèmes en deux étapes"], jeux: ["fractions-en-parts", "problemes-du-renard"] },
        { objectifs: ["!Nombres jusqu'à 1 000 (fin de CE1)", "Se repérer sur une droite graduée", "La symétrie", "Lire l'heure : les quarts d'heure"], jeux: ["droite-graduee", "symetrie", "centaines-dizaines-unites", "quelle-heure"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Comparer des nombres très proches jusqu'à 1 000", "Problèmes avec une donnée inutile", "Les fractions plus grandes : deux tiers, trois quarts"], jeux: ["crocodile", "problemes-du-renard", "fractions-en-parts"] }),
    },
  ],
};
