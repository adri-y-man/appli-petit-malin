import type { ProgrammeClasse } from "../domain/types";
import { ceintureRouge, ceintures, chrono } from "./construire";
import { domaineAnglais } from "./programme-anglais";
import { domaineSciencesCE2 } from "./programme-sciences";
import { domaineHistoireGeoCE2 } from "./programme-histoire-geo";

// CE2 : programmes de français et de mathématiques du cycle 2 (annexes 3 et 4 du
// BO n°41 du 31 octobre 2024), relus le 12 décembre 2026.
// Les objectifs marqués « ! » sont datés ou chiffrés par le programme lui-même
// (« au plus tard en période 2 », « en fin d'année », « 15 résultats en 3 minutes ») ;
// le reste du découpage en ceintures est une proposition.

export const PROGRAMME_CE2: ProgrammeClasse = {
  classe: "CE2",
  source: "Programmes de français et de mathématiques du cycle 2, Bulletin officiel n°41 du 31 octobre 2024",
  domaines: [
    {
      id: "lecture",
      nom: "Lecture",
      ceintures: ceintures([
        { objectifs: ["Reconnaître directement les mots fréquents et irréguliers", "Comprendre un texte lu seul"], jeux: ["lecture-flash", "lis-et-comprends"] },
        { objectifs: ["Les mots génériques et la gradation (crainte, peur, épouvante)", "Préfixes et suffixes pour comprendre un mot"], jeux: ["vocabulaire-ce2", "le-mot-juste", "lis-et-comprends"] },
        { objectifs: ["Chercher dans le dictionnaire", "Sens propre et sens figuré", "Les familles de mots"], jeux: ["ordre-alphabetique", "vocabulaire-ce2", "familles-de-mots"] },
        { objectifs: ["Savoir qui est « il » ou « elle » dans un texte", "Les niveaux de langue : familier, courant, soutenu"], jeux: ["lis-et-comprends", "vocabulaire-ce2", "lecture-flash"] },
        { objectifs: ["!Lire 90 mots par minute (fin d'année)", "!Comprendre seul un texte d'une vingtaine de lignes (fin d'année)", "Comprendre ce qui n'est pas écrit"], jeux: ["lis-et-comprends", "lecture-flash", "vocabulaire-ce2"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Lire très vite des mots longs et rares", "Tout le vocabulaire de l'année"], jeux: ["lecture-flash", "vocabulaire-ce2"] }),
    },
    {
      id: "langue",
      nom: "Langue",
      ceintures: ceintures([
        { objectifs: ["Être, avoir et les verbes en -er aux quatre temps", "Le pronom personnel sujet", "La forme négative : ne… pas"], jeux: ["les-verbes-du-renard", "grammaire-ce2", "dictee-du-renard"] },
        { objectifs: ["Faire, aller, dire, venir, pouvoir, voir, vouloir, prendre au présent", "L'infinitif d'un verbe conjugué", "Les paroles rapportées entre guillemets"], jeux: ["conjugaison-ce2", "grammaire-ce2", "accords-ce2"] },
        { objectifs: ["Les verbes du 3e groupe à l'imparfait et au futur", "Le radical et la terminaison", "Les pluriels en -x et en -aux"], jeux: ["conjugaison-ce2", "accords-ce2", "le-type-de-phrase"] },
        { objectifs: ["Le passé composé, avec avoir et avec être", "L'adverbe", "Les féminins (lectrice, joyeuse)"], jeux: ["conjugaison-ce2", "grammaire-ce2", "accords-ce2", "detective-de-la-phrase"] },
        { objectifs: ["Les classes de mots, adverbe compris", "Tous les temps de l'année, sans se tromper", "Les accords dans le groupe du nom"], jeux: ["grammaire-ce2", "conjugaison-ce2", "accords-ce2", "le-bon-petit-mot"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Tous les verbes du programme à tous les temps", "son ou sont, on ou ont, a ou à"], jeux: ["conjugaison-ce2", "le-bon-petit-mot"] }),
    },
    {
      id: "calcul",
      nom: "Calcul mental",
      ceintures: ceintures([
        { objectifs: ["Les procédures du CP et du CE1, jusqu'à 10 000", "Ajouter ou retirer des centaines et des milliers", "Tables de 2 et de 5"], jeux: ["calcul-flash", "operations-posees", "tables-du-renard"], epreuve: chrono(60, 8) },
        { objectifs: ["Tables de multiplication dans les deux sens", "Les doubles et moitiés du programme", "Les décompositions de 60, les multiples de 25"], jeux: ["calcul-flash", "tables-du-renard", "premieres-equations"], epreuve: chrono(90, 9) },
        { objectifs: ["Multiplier par 10 et par 100", "Ajouter 8, 9, 18… 39 ; soustraire 9, 19, 29, 39", "Tables de 6 et de 7"], jeux: ["calcul-flash", "tables-du-renard"], epreuve: chrono(120, 10) },
        { objectifs: ["Multiplier par 4 ou par 8", "Multiplier par des dizaines (6 × 40)", "Tables de 8 et de 9"], jeux: ["calcul-flash", "tables-du-renard", "operations-posees"], epreuve: chrono(150, 12) },
        { objectifs: ["!15 résultats en 3 minutes (fin d'année)", "!Tables d'addition : 15 égalités en 1 minute (fin d'année)", "!Tables de multiplication et faits multiplicatifs : 12 égalités en 1 minute (fin d'année)", "23 × 7 = 20 × 7 + 3 × 7"], jeux: ["defi-chrono", "calcul-flash"], epreuve: chrono(180, 15) },
      ]),
      rouge: ceintureRouge({ objectifs: ["Tous les calculs de l'année, encore plus vite"], jeux: ["calcul-flash", "premieres-equations"], epreuve: chrono(180, 16) }),
    },
    {
      id: "nombres-problemes",
      nom: "Nombres et problèmes",
      ceintures: ceintures([
        { objectifs: ["!Des nombres plus grands que mille dès la période 1", "Additions et soustractions posées", "Problèmes : les quatre opérations"], jeux: ["les-milliers", "operations-ce2", "crocodile"] },
        { objectifs: ["!Nombres jusqu'à 10 000 (au plus tard en période 2)", "Égalités de fractions (5/10 = 1/2)", "Les prix avec une virgule"], jeux: ["les-milliers", "fractions-ce2", "boutique-du-renard", "droite-graduee"] },
        { objectifs: ["Somme, différence, produit, multiple", "Le sens de la division (91 ÷ 7)", "!Mesurer avec des fractions d'unité (à partir de la période 3)", "m, dm, cm, mm, km ; g, kg, t"], jeux: ["operations-ce2", "fractions-ce2", "mesures-ce2", "les-milliers"] },
        { objectifs: ["!La multiplication posée (au plus tard en période 4)", "Carré, rectangle, losange, triangle rectangle, cercle", "Angles droits, aigus, obtus", "Lire l'heure"], jeux: ["operations-ce2", "figures-ce2", "quelle-heure", "symetrie"] },
        { objectifs: ["Le périmètre", "Additionner et soustraire des fractions", "Faces, sommets et arêtes ; la pyramide", "Lire un tableau, un diagramme"], jeux: ["mesures-ce2", "fractions-ce2", "les-solides", "figures-ce2", "diagramme-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Comparer des nombres très proches jusqu'à 10 000", "Problèmes en plusieurs étapes"], jeux: ["crocodile", "operations-ce2", "les-milliers"] }),
    },
    domaineAnglais("CE2"),
    domaineSciencesCE2(),
    domaineHistoireGeoCE2(),
  ],
};
