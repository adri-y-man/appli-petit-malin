import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { DENSITES_FR, FLEUVES_FR, FRANCE_METRO, MASSIFS_FR, VILLES_FR, VOISINS } from "../ui/carte-france";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Histoire-géographie au CE2 (programme du cycle 2, 2026).
// Histoire (dans l'ordre des périodes) : la Préhistoire (Paléolithique et Néolithique),
// Rome et la Gaule romaine, la construction du royaume de France (Xe – XVe siècles).
// Géographie : vivre en France — la population (fortes et faibles densités, cinq grandes
// agglomérations, massifs et fleuves), se loger, travailler (les paysages).

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const debut = (c: CouleurVisee) => c === "jaune" || c === "orange";

/** Une question écrite : la phrase, la bonne réponse, deux pièges, la correction, et un dessin éventuel. */
type QR = [string, string, string[], string, DessinSciences?];
type Donnees = { sorte: string; i: number };

function jeuQR(id: string, titre: string, listes: Record<string, QR[]>, sortesDe: (c: CouleurVisee) => string[]): JeuChoixDef<Donnees, string> {
  return {
    id,
    titre,
    generer: (_classe, couleur, n, rand: Rand = Math.random) => {
      const sortes = sortesDe(couleur);
      const res: QuestionChoix<Donnees, string>[] = [];
      while (res.length < n) {
        const sorte = tirer(sortes, rand);
        const i = Math.floor(rand() * listes[sorte].length);
        const [phrase, rep, pieges] = listes[sorte][i];
        if (res.length && res[res.length - 1].phrase === phrase) continue;
        res.push({ phrase, reponse: rep, choix: melanger([rep, ...pieges], rand), donnees: { sorte, i } });
      }
      return res;
    },
    dessin: (q) => {
      const d = listes[q.donnees.sorte][q.donnees.i][4];
      return d ? <svg class="dessin-sciences" viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(d) }} /> : <div class="consigne-seule" aria-hidden="true" />;
    },
    rendreChoix: (x) => <span class="mot-choix">{x}</span>,
    libelle: (x) => x,
    correction: (q) => listes[q.donnees.sorte][q.donnees.i][3],
    phrases: () => Object.values(listes).flatMap((l) => l.flatMap(([p, , , c]) => [p, c])),
  };
}

/* =====================================================================
 * La Préhistoire : Paléolithique et Néolithique
 * ===================================================================== */

export const MODES_DE_VIE: QR[] = [
  ["Ils se déplacent sans cesse pour suivre les animaux qu'ils chassent. À quelle période ?", "au Paléolithique", ["au Néolithique", "au Moyen Âge"], "Au Paléolithique, les êtres humains sont nomades : ils suivent le gibier."],
  ["Ils cueillent des fruits et des racines, et chassent le renne. À quelle période ?", "au Paléolithique", ["au Néolithique", "pendant l'Antiquité"], "Au Paléolithique, on vit de la chasse, de la pêche et de la cueillette."],
  ["Ils cultivent le blé et élèvent des moutons. À quelle période ?", "au Néolithique", ["au Paléolithique", "au Moyen Âge"], "Au Néolithique, on invente l'agriculture et l'élevage."],
  ["Ils construisent des villages et restent au même endroit. À quelle période ?", "au Néolithique", ["au Paléolithique", "pendant l'Antiquité"], "Au Néolithique, les êtres humains deviennent sédentaires : ils vivent dans des villages."],
  ["Ils fabriquent des poteries et leurs premiers outils en métal. À quelle période ?", "au Néolithique", ["au Paléolithique", "à l'époque contemporaine"], "Au Néolithique, on fabrique des poteries, puis les premiers objets en métal."],
  ["Ils peignent des animaux sur les parois des grottes. À quelle période ?", "au Paléolithique", ["au Néolithique", "au Moyen Âge"], "Les peintures des grottes, comme à Lascaux, datent du Paléolithique.", "grottePeinte"],
];
export const REPERES_PREHISTOIRE: QR[] = [
  ["Vers quand naît l'agriculture ?", "vers 10 000 avant J.-C.", ["en 476", "en 1789"], "L'agriculture naît vers 10 000 à 9 000 ans avant Jésus-Christ."],
  ["Ötzi, l'homme retrouvé dans la glace des Alpes, a vécu vers…", "3 200 avant J.-C.", ["52 avant J.-C.", "987"], "Ötzi a vécu vers 3 200 ans avant Jésus-Christ, à la fin de la Préhistoire."],
  ["Qu'est-ce qui marque la fin de la Préhistoire, vers 3 000 avant J.-C. ?", "l'invention de l'écriture", ["l'invention de l'avion", "la naissance de Rome"], "La Préhistoire se termine avec l'invention de l'écriture."],
  ["Une peinture sur la paroi d'une grotte, c'est de l'art…", "pariétal", ["moderne", "romain"], "L'art pariétal, ce sont les peintures et gravures sur les parois des grottes.", "grottePeinte"],
  ["Comment appelle-t-on un peuple qui se déplace sans cesse ?", "nomade", ["sédentaire", "romain"], "Un peuple nomade se déplace ; un peuple sédentaire reste au même endroit."],
];
export const HG_PREHISTOIRE = jeuQR("histoire-geo-prehistoire", "La Préhistoire", { mode: MODES_DE_VIE, reperes: REPERES_PREHISTOIRE }, (c) => (c === "jaune" ? ["mode"] : ["mode", "reperes"]));

/* =====================================================================
 * Rome et la Gaule romaine
 * ===================================================================== */

export const MONUMENTS: QR[] = [
  ["À Rome, à quoi sert le forum ?", "c'est la grande place où l'on se réunit", ["c'est là qu'on se baigne", "c'est là qu'on dort"], "Le forum est la grande place de la ville : on y discute, on y vote, on y commerce."],
  ["À quoi servent les thermes ?", "à se laver et se détendre", ["à prier les dieux", "à voir des combats"], "Les thermes sont des bains publics : on s'y lave, on s'y détend, on s'y retrouve."],
  ["À quoi sert l'amphithéâtre ?", "à voir des spectacles et des combats", ["à se laver", "à cultiver le blé"], "Dans l'amphithéâtre, on regarde des combats de gladiateurs et des spectacles."],
  ["À quoi sert un aqueduc ?", "à amener l'eau dans la ville", ["à se défendre", "à prier"], "L'aqueduc amène l'eau des sources jusqu'à la ville, comme le pont du Gard.", "aqueduc"],
  ["À quoi sert un temple romain ?", "à honorer les dieux", ["à se baigner", "à vendre des légumes"], "Le temple est la maison d'un dieu : on y fait des offrandes.", "temple"],
  ["Qu'est-ce qu'une villa romaine ?", "une grande maison à la campagne", ["un petit village", "un bateau"], "La villa est une grande maison à la campagne, avec des terres cultivées."],
];
export const ROME_REPERES: QR[] = [
  ["En 52 avant J.-C., César assiège Alésia. Quel chef gaulois est vaincu ?", "Vercingétorix", ["Auguste", "Hugues Capet"], "En 52 avant Jésus-Christ, Vercingétorix est vaincu à Alésia : la Gaule devient romaine."],
  ["Qui est l'empereur qui règne de 27 avant J.-C. à 14 après J.-C. ?", "Auguste", ["Vercingétorix", "Philippe Auguste"], "Auguste est le premier empereur romain."],
  ["Comment appelle-t-on la culture qui mêle les Gaulois et les Romains ?", "gallo-romaine", ["préhistorique", "capétienne"], "Après la conquête, Gaulois et Romains se mélangent : c'est la culture gallo-romaine."],
  ["Dans la société romaine, qui n'est pas libre ?", "les esclaves", ["les sénateurs", "les citoyens"], "La société romaine est hiérarchisée : les esclaves ne sont pas libres."],
  ["Au IIe siècle, l'empire romain entoure une mer. Laquelle ?", "la mer Méditerranée", ["la mer du Nord", "l'océan Pacifique"], "À son apogée, l'empire romain fait tout le tour de la Méditerranée, et la Gaule en fait partie."],
];
export const HG_ROME = jeuQR("histoire-geo-rome", "Rome et la Gaule", { monuments: MONUMENTS, reperes: ROME_REPERES }, (c) => (debut(c) ? ["monuments"] : ["monuments", "reperes"]));

/* =====================================================================
 * La construction du royaume de France (Xe – XVe siècles)
 * ===================================================================== */

export const ROYAUME: QR[] = [
  ["En 987, qui est élu roi des Francs ?", "Hugues Capet", ["Charlemagne", "Louis XIV"], "En 987, Hugues Capet est élu roi : c'est le premier roi capétien."],
  ["Comment s'appelle la cérémonie où le roi est béni et couronné à Reims ?", "le sacre", ["le baptême", "le mariage"], "Le roi est sacré dans la cathédrale de Reims : il reçoit la couronne et l'onction."],
  ["Quelle guerre oppose la France et l'Angleterre aux XIVe et XVe siècles ?", "la guerre de Cent Ans", ["la guerre des Gaules", "la Révolution"], "La guerre de Cent Ans oppose la France et l'Angleterre ; Jeanne d'Arc y participe."],
  ["Quelle dynastie de rois commence avec Hugues Capet ?", "les Capétiens", ["les Valois", "les Romains"], "Hugues Capet fonde la dynastie des Capétiens ; les Valois leur succèdent en 1328."],
  ["Quel roi capétien agrandit beaucoup le royaume vers l'an 1200 ?", "Philippe Auguste", ["Auguste", "Vercingétorix"], "Philippe Auguste agrandit le royaume et gagne la bataille de Bouvines en 1214."],
  ["Quelle reine a été reine de France, puis reine d'Angleterre ?", "Aliénor d'Aquitaine", ["Cléopâtre", "Marie Curie"], "Aliénor d'Aquitaine fut reine de France puis reine d'Angleterre."],
  ["Quelle reine a gouverné le royaume pendant l'enfance de son fils, Saint Louis ?", "Blanche de Castille", ["Aliénor d'Aquitaine", "Jeanne d'Arc"], "Blanche de Castille a gouverné le royaume pendant l'enfance de Louis IX."],
];
export const AUTORITE: QR[] = [
  ["Pour payer son armée, que fait payer le roi à ses sujets ?", "l'impôt", ["le loyer", "la cantine"], "Le roi lève l'impôt pour payer son armée et son gouvernement."],
  ["Quel objet, frappé au nom du roi, montre son pouvoir dans tout le royaume ?", "la monnaie", ["la poterie", "le parchemin"], "Le roi fait frapper sa monnaie : elle circule dans tout le royaume."],
  ["Pour imposer son autorité, le roi s'appuie sur…", "son armée et sa justice", ["les Romains", "les nomades"], "L'armée, la justice, l'impôt et la monnaie permettent au roi d'affirmer son autorité."],
];
export const HG_ROYAUME = jeuQR("histoire-geo-royaume", "Le royaume de France", { royaume: ROYAUME, autorite: AUTORITE }, (c) => (c === "bleue" ? ["royaume"] : ["royaume", "autorite"]));

/* =====================================================================
 * La carte de France : agglomérations, densités, massifs, fleuves
 * ===================================================================== */

type Ville = keyof typeof VILLES_FR;
type Massif = keyof typeof MASSIFS_FR;
type Fleuve = keyof typeof FLEUVES_FR;
const NOM_VILLE: Record<Ville, string> = { paris: "Paris", lyon: "Lyon", marseille: "Marseille", lille: "Lille", toulouse: "Toulouse" };
const NOM_MASSIF: Record<Massif, string> = { alpes: "les Alpes", pyrenees: "les Pyrénées", "massif-central": "le Massif central", jura: "le Jura", vosges: "les Vosges", corse: "la Corse" };
const NOM_FLEUVE: Record<Fleuve, string> = { seine: "la Seine", loire: "la Loire", garonne: "la Garonne", rhone: "le Rhône", rhin: "le Rhin" };

/** La carte de France ; un point, un massif ou un fleuve mis en évidence. */
export function CarteFrance({ point, fleuve, petit }: { point?: [number, number]; fleuve?: Fleuve; petit?: boolean }) {
  return (
    <svg class={`carte-france ${petit ? "petit" : ""}`} viewBox="0 0 300 300" aria-hidden="true">
      <rect width="300" height="300" rx="14" fill="#bfe1f7" />
      <path d={VOISINS} fill="#eef0f2" stroke="#9aa6b8" stroke-width=".6" />
      <path d={FRANCE_METRO} fill="#f6e3b5" stroke="#1f2a3c" stroke-width={petit ? 2 : 1.2} stroke-linejoin="round" />
      {(Object.keys(FLEUVES_FR) as Fleuve[]).map((k) => (
        <path key={k} d={FLEUVES_FR[k]} fill="none" stroke={k === fleuve ? "#e0453a" : "#6fb3ee"} stroke-width={k === fleuve ? 5 : petit ? 2.4 : 1.8} stroke-linecap="round" stroke-linejoin="round" />
      ))}
      {point && (
        <>
          <circle cx={point[0]} cy={point[1]} r={petit ? 16 : 11} fill="#e0453a" fill-opacity=".3" stroke="#fff" stroke-width={petit ? 9 : 6} />
          <circle class="point-corps" cx={point[0]} cy={point[1]} r={petit ? 16 : 11} fill="none" stroke="#e0453a" stroke-width={petit ? 6 : 4} />
        </>
      )}
    </svg>
  );
}

type SorteFrance = "ville" | "massif" | "fleuve" | "densite" | "maroni";
type DonneesFrance = { sorte: SorteFrance; cle: string };
export const phraseVille = (v: Ville) => `Où est ${NOM_VILLE[v]}, une des cinq plus grandes agglomérations de France ?`;
const OU_MASSIF: Record<Massif, string> = {
  alpes: "Où sont les Alpes ?",
  pyrenees: "Où sont les Pyrénées ?",
  "massif-central": "Où est le Massif central ?",
  jura: "Où est le Jura ?",
  vosges: "Où sont les Vosges ?",
  corse: "Où est la Corse, une île montagneuse ?",
};
export const phraseMassif = (m: Massif) => OU_MASSIF[m];
export const PHRASE_FLEUVE = "Comment s'appelle le grand fleuve en rouge sur la carte ?";
export const PHRASE_DENSITE = "Où vivent beaucoup d'habitants, serrés les uns contre les autres ?";
export const PHRASE_MARONI = "Le Maroni est un grand fleuve français. Où coule-t-il ?";
export const CORRECTION_CARTE = "Regarde bien la carte : le point rouge montre l'endroit demandé.";
export const correctionFleuve = (f: Fleuve) => `C'était ${NOM_FLEUVE[f]}.`;
export const CORRECTION_DENSITE = "Beaucoup d'habitants vivent autour des grandes villes, comme Paris, Lille ou Lyon : ce sont des espaces de fortes densités.";
export const CORRECTION_MARONI = "Le Maroni coule en Guyane, en Amérique du Sud : c'est aussi un fleuve français.";

export const HG_FRANCE: JeuChoixDef<DonneesFrance, string> = {
  id: "histoire-geo-france",
  titre: "La carte de France",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteFrance[] = couleur === "jaune" ? ["ville", "densite"] : couleur === "orange" ? ["massif", "fleuve", "ville"] : ["ville", "massif", "fleuve", "densite", "maroni"];
    const res: QuestionChoix<DonneesFrance, string>[] = [];
    while (res.length < n) {
      const sorte = tirer(sortes, rand);
      let q: QuestionChoix<DonneesFrance, string>;
      if (sorte === "ville") {
        const v = tirer(Object.keys(VILLES_FR) as Ville[], rand);
        q = { phrase: phraseVille(v), affiche: `Où est ${NOM_VILLE[v]} ?`, reponse: v, choix: melanger([v, ...melanger((Object.keys(VILLES_FR) as Ville[]).filter((x) => x !== v), rand).slice(0, 2)], rand), donnees: { sorte, cle: v } };
      } else if (sorte === "massif") {
        const m = tirer(Object.keys(MASSIFS_FR) as Massif[], rand);
        // Le Jura et les Alpes sont voisins : on ne les propose pas ensemble.
        const proches = (x: Massif) => (m === "jura" && x === "alpes") || (m === "alpes" && x === "jura");
        q = { phrase: phraseMassif(m), reponse: m, choix: melanger([m, ...melanger((Object.keys(MASSIFS_FR) as Massif[]).filter((x) => x !== m && !proches(x)), rand).slice(0, 2)], rand), donnees: { sorte, cle: m } };
      } else if (sorte === "fleuve") {
        const f = tirer(Object.keys(FLEUVES_FR) as Fleuve[], rand);
        q = { phrase: PHRASE_FLEUVE, reponse: NOM_FLEUVE[f], choix: melanger([NOM_FLEUVE[f], ...melanger((Object.keys(FLEUVES_FR) as Fleuve[]).filter((x) => x !== f), rand).slice(0, 2).map((x) => NOM_FLEUVE[x])], rand), donnees: { sorte, cle: f } };
      } else if (sorte === "densite") {
        const k = Math.floor(rand() * 3);
        q = { phrase: PHRASE_DENSITE, affiche: "Où vivent beaucoup d'habitants ?", reponse: `forte-${k}`, choix: melanger([`forte-${k}`, "faible-0", "faible-1"], rand), donnees: { sorte, cle: `forte-${k}` } };
      } else q = { phrase: PHRASE_MARONI, reponse: "en Guyane", choix: melanger(["en Guyane", "en Bretagne", "en Corse"], rand), donnees: { sorte, cle: "maroni" } };
      if (res.length && res[res.length - 1].phrase === q.phrase && res[res.length - 1].reponse === q.reponse) continue;
      res.push(q);
    }
    return res;
  },
  dessin: (q) => (q.donnees.sorte === "fleuve" ? <CarteFrance fleuve={q.donnees.cle as Fleuve} /> : <div class="consigne-seule" aria-hidden="true" />),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "ville") return <CarteFrance point={VILLES_FR[x as Ville] as unknown as [number, number]} petit />;
    if (s === "massif") return <CarteFrance point={MASSIFS_FR[x as Massif] as unknown as [number, number]} petit />;
    if (s === "densite") {
      const [type, k] = x.split("-");
      return <CarteFrance point={DENSITES_FR[type as "forte" | "faible"][Number(k)] as unknown as [number, number]} petit />;
    }
    return <span class="mot-choix">{x}</span>;
  },
  libelle: (x) => (x in NOM_VILLE ? NOM_VILLE[x as Ville] : x in NOM_MASSIF ? NOM_MASSIF[x as Massif] : x),
  correction: (q) => {
    const s = q.donnees.sorte;
    if (s === "fleuve") return correctionFleuve(q.donnees.cle as Fleuve);
    if (s === "densite") return CORRECTION_DENSITE;
    if (s === "maroni") return CORRECTION_MARONI;
    return CORRECTION_CARTE;
  },
  phrases: () => [
    ...(Object.keys(VILLES_FR) as Ville[]).map(phraseVille),
    ...(Object.keys(MASSIFS_FR) as Massif[]).map(phraseMassif),
    PHRASE_FLEUVE,
    ...(Object.keys(FLEUVES_FR) as Fleuve[]).map(correctionFleuve),
    PHRASE_DENSITE,
    CORRECTION_DENSITE,
    PHRASE_MARONI,
    CORRECTION_MARONI,
    CORRECTION_CARTE,
  ],
};

/* =====================================================================
 * Se loger, travailler : les paysages de France
 * ===================================================================== */

type Paysage = "centreHistorique" | "quartierRecent" | "grandEnsemble" | "lotissement" | "village" | "usine" | "agricole" | "commercial" | "affaires" | "stationLittorale" | "stationMontagne";
export const SE_LOGER: Paysage[] = ["centreHistorique", "quartierRecent", "grandEnsemble", "lotissement", "village"];
export const TRAVAILLER: Paysage[] = ["usine", "agricole", "commercial", "affaires", "stationLittorale", "stationMontagne"];
const NOM_PAYSAGE: Record<Paysage, string> = {
  centreHistorique: "un centre-ville historique",
  quartierRecent: "un quartier récent d'habitation",
  grandEnsemble: "un grand ensemble",
  lotissement: "un lotissement pavillonnaire",
  village: "un village",
  usine: "un paysage industriel",
  agricole: "un paysage agricole",
  commercial: "une zone commerciale",
  affaires: "un quartier d'affaires",
  stationLittorale: "une station touristique au bord de la mer",
  stationMontagne: "une station touristique à la montagne",
};
const DESCRIPTION: Record<Paysage, string> = {
  centreHistorique: "Le centre-ville historique : de vieilles maisons, une église, des rues étroites.",
  quartierRecent: "Le quartier récent : des immeubles neufs, des balcons, des arbres.",
  grandEnsemble: "Le grand ensemble : de très grands immeubles, avec beaucoup de logements.",
  lotissement: "Le lotissement pavillonnaire : des maisons qui se ressemblent, chacune avec son jardin.",
  village: "Le village : quelques maisons autour de l'église, au milieu des champs.",
  usine: "Le paysage industriel : des usines, des cheminées, des entrepôts.",
  agricole: "Le paysage agricole : des champs, une ferme, des tracteurs.",
  commercial: "La zone commerciale : de grands magasins et de grands parkings.",
  affaires: "Le quartier d'affaires : des tours de bureaux en verre, très hautes.",
  stationLittorale: "La station touristique au bord de la mer : la plage, les parasols, les hôtels.",
  stationMontagne: "La station touristique à la montagne : les pistes de ski, les chalets, les remontées.",
};
export const phrasePaysage = (p: Paysage) => `Quel dessin montre ${NOM_PAYSAGE[p]} ?`;

export const HG_PAYSAGES: JeuChoixDef<{ p: Paysage }, string> = {
  id: "histoire-geo-paysages",
  titre: "Se loger, travailler",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = couleur === "orange" || couleur === "verte" || couleur === "jaune" ? SE_LOGER : couleur === "bleue" ? TRAVAILLER : [...SE_LOGER, ...TRAVAILLER];
    const res: QuestionChoix<{ p: Paysage }, string>[] = [];
    while (res.length < n) {
      const p = tirer(liste, rand);
      if (res.length && res[res.length - 1].reponse === p) continue;
      res.push({ phrase: phrasePaysage(p), reponse: p, choix: melanger([p, ...melanger(liste.filter((x) => x !== p), rand).slice(0, 2)], rand), donnees: { p } });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <svg class="objet" viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(x as DessinSciences) }} />,
  libelle: (x) => NOM_PAYSAGE[x as Paysage],
  correction: (q) => DESCRIPTION[q.donnees.p],
  phrases: () => (Object.keys(NOM_PAYSAGE) as Paysage[]).flatMap((p) => [phrasePaysage(p), DESCRIPTION[p]]),
};
