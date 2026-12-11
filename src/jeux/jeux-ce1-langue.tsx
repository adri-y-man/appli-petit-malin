import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Jeux de lecture et de langue du CE1. Tout ce que le renard dit est fixé à
// l'avance (voix pré-générée) : les consignes sont génériques ou tirées de
// banques fermées, jamais fabriquées à la volée.

const tirer = <T,>(t: T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const majuscule = (s: string) => s[0].toUpperCase() + s.slice(1);
/** « que un vélo » → « qu'un vélo ». */
const que = (mot: string) => (/^[aeiouyéèêh]/i.test(mot) ? `qu'${mot}` : `que ${mot}`);
/** « le contraire de grand », « le contraire d'ouvrir ». */
const de = (mot: string) => (/^[aeiouyéèêh]/i.test(mot) ? `d'${mot}` : `de ${mot}`);
const fort = (c: CouleurVisee) => c === "noire" || c === "rouge";

/* ---------- Le mot juste (CE1, lecture : vocabulaire) ---------- */
// Contraires, puis synonymes. Les leurres sont choisis pour piéger : un mot
// proche par le sens (haut pour grand), ou le mot de départ lui-même.

interface Paire {
  mot: string;
  reponse: string;
  leurres: [string, string];
}

const CONTRAIRES: Paire[] = [
  { mot: "grand", reponse: "petit", leurres: ["haut", "gros"] },
  { mot: "chaud", reponse: "froid", leurres: ["brûlant", "tiède"] },
  { mot: "lent", reponse: "rapide", leurres: ["calme", "lourd"] },
  { mot: "le jour", reponse: "la nuit", leurres: ["le matin", "la journée"] },
  { mot: "ouvrir", reponse: "fermer", leurres: ["entrer", "pousser"] },
  { mot: "monter", reponse: "descendre", leurres: ["grimper", "sauter"] },
  { mot: "gentil", reponse: "méchant", leurres: ["poli", "timide"] },
  { mot: "plein", reponse: "vide", leurres: ["rempli", "lourd"] },
  { mot: "lourd", reponse: "léger", leurres: ["gros", "solide"] },
  { mot: "propre", reponse: "sale", leurres: ["lavé", "neuf"] },
  { mot: "triste", reponse: "joyeux", leurres: ["fâché", "fatigué"] },
  { mot: "entrer", reponse: "sortir", leurres: ["ouvrir", "rester"] },
  { mot: "toujours", reponse: "jamais", leurres: ["souvent", "encore"] },
  { mot: "gagner", reponse: "perdre", leurres: ["jouer", "trouver"] },
  { mot: "avant", reponse: "après", leurres: ["devant", "pendant"] },
  { mot: "long", reponse: "court", leurres: ["grand", "large"] },
  { mot: "jeune", reponse: "vieux", leurres: ["petit", "nouveau"] },
  { mot: "allumer", reponse: "éteindre", leurres: ["briller", "chauffer"] },
  // Contraires construits avec in-, im-, dé-, mé- (exemples du programme).
  { mot: "visible", reponse: "invisible", leurres: ["visiteur", "clair"] },
  { mot: "ranger", reponse: "déranger", leurres: ["arranger", "nettoyer"] },
  { mot: "possible", reponse: "impossible", leurres: ["facile", "peut-être"] },
  { mot: "coller", reponse: "décoller", leurres: ["recoller", "attacher"] },
  { mot: "faire", reponse: "défaire", leurres: ["refaire", "fabriquer"] },
  { mot: "content", reponse: "mécontent", leurres: ["heureux", "comptant"] },
];

const SYNONYMES: Paire[] = [
  { mot: "joli", reponse: "beau", leurres: ["laid", "grand"] },
  { mot: "content", reponse: "heureux", leurres: ["triste", "fatigué"] },
  { mot: "commencer", reponse: "débuter", leurres: ["finir", "continuer"] },
  { mot: "un vélo", reponse: "une bicyclette", leurres: ["une moto", "une voiture"] },
  { mot: "crier", reponse: "hurler", leurres: ["chuchoter", "chanter"] },
  { mot: "un enfant", reponse: "un gamin", leurres: ["un adulte", "un parent"] },
  { mot: "regarder", reponse: "observer", leurres: ["écouter", "toucher"] },
  { mot: "gros", reponse: "énorme", leurres: ["minuscule", "léger"] },
  { mot: "malin", reponse: "rusé", leurres: ["lent", "timide"] },
  { mot: "finir", reponse: "terminer", leurres: ["commencer", "partir"] },
  { mot: "facile", reponse: "simple", leurres: ["difficile", "long"] },
  { mot: "se dépêcher", reponse: "se presser", leurres: ["attendre", "se reposer"] },
  { mot: "le visage", reponse: "la figure", leurres: ["le dos", "la main"] },
  { mot: "fâché", reponse: "en colère", leurres: ["calme", "content"] },
  { mot: "parler", reponse: "discuter", leurres: ["se taire", "dormir"] },
];

export const phraseContraire = (mot: string) => `Quel mot veut dire le contraire ${de(mot)} ?`;
export const correctionContraire = (p: Paire) => `Presque ! Le contraire ${de(p.mot)}, c'est ${p.reponse}.`;
export const phraseSynonyme = (mot: string) => `Quel mot veut dire presque la même chose ${que(mot)} ?`;
export const correctionSynonyme = (p: Paire) => `Presque ! ${majuscule(p.mot)} et ${p.reponse} veulent dire presque la même chose.`;

type DonneesMot = { mot: string; sorte: "contraire" | "synonyme"; correction: string };

export const LE_MOT_JUSTE: JeuChoixDef<DonneesMot, string> = {
  id: "le-mot-juste",
  titre: "Le mot juste",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: Array<"contraire" | "synonyme"> = couleur === "bleue" ? ["synonyme"] : fort(couleur) ? ["contraire", "synonyme"] : ["contraire"];
    const res: QuestionChoix<DonneesMot, string>[] = [];
    while (res.length < n) {
      const sorte = tirer(sortes, rand);
      const p = tirer(sorte === "contraire" ? CONTRAIRES : SYNONYMES, rand);
      if (res.length && res[res.length - 1].donnees.mot === p.mot) continue;
      const contraire = sorte === "contraire";
      res.push({
        phrase: contraire ? phraseContraire(p.mot) : phraseSynonyme(p.mot),
        affiche: contraire ? `Le contraire ${de(p.mot).replace(p.mot, `« ${p.mot} »`)} ?` : `Presque la même chose que « ${p.mot} » ?`,
        reponse: p.reponse,
        choix: melanger([p.reponse, ...p.leurres], rand),
        donnees: { mot: p.mot, sorte, correction: contraire ? correctionContraire(p) : correctionSynonyme(p) },
      });
    }
    return res;
  },
  dessin: (q) => (
    <div class="mot-flash carte-mot">
      <span class="etiquette-mot">{q.donnees.sorte === "contraire" ? "le contraire de" : "presque comme"}</span>
      <span>{q.donnees.mot}</span>
    </div>
  ),
  correction: (q) => q.donnees.correction,
  phrases: () => [...CONTRAIRES.flatMap((p) => [phraseContraire(p.mot), correctionContraire(p)]), ...SYNONYMES.flatMap((p) => [phraseSynonyme(p.mot), correctionSynonyme(p)])],
};

/* ---------- L'ordre alphabétique (CE1, lecture) ---------- */
// Trois mots : lequel vient en premier dans le dictionnaire ? D'abord des
// premières lettres différentes, puis il faut regarder la deuxième, et en
// ceinture rouge la troisième.

export const MOTS_DICTIONNAIRE = [
  "abeille", "arbre", "avion", "balle", "banane", "bateau", "biche", "bonbon", "bouche", "cabane", "camion", "canard", "carotte",
  "cerise", "chat", "cheval", "chien", "chocolat", "citron", "cochon", "crayon", "dauphin", "dent", "dinosaure", "domino", "dragon",
  "fenêtre", "feuille", "fleur", "fourmi", "fraise", "frite", "fromage", "galette", "garage", "gâteau", "girafe", "gomme", "guitare",
  "hibou", "igloo", "jambe", "jardin", "jouet", "kangourou", "lait", "lampe", "lapin", "lion", "livre", "losange", "loup", "lune",
  "main", "maison", "manteau", "marteau", "melon", "moto", "mouton", "nid", "noix", "nuage", "orange", "oiseau", "ours", "pain",
  "panda", "papillon", "parapluie", "pirate", "poisson", "pomme", "poule", "radis", "raisin", "renard", "robot", "rose", "ruche",
  "sac", "salade", "sapin", "serpent", "soleil", "sorcière", "souris", "table", "tapis", "tigre", "timbre", "tiroir", "tomate",
  "tonneau", "tortue", "train", "vache", "valise", "vase", "vélo", "violon", "zèbre",
];
/** Pour comparer, on oublie les accents (« gâteau » se range comme « gateau »). */
const sansAccents = (m: string) => m.normalize("NFD").replace(/[̀-ͯ]/g, "");
export const PHRASE_ALPHA = "Quel mot vient en premier dans l'ordre alphabétique ?";
export const CORRECTION_ALPHA = "Presque ! Compare les mots lettre par lettre, depuis le début.";

/** Lettres en commun au début des trois mots, selon la ceinture. */
export const communAlpha = (c: CouleurVisee) => (c === "rouge" ? 2 : c === "bleue" || c === "noire" ? 1 : 0);

export const ORDRE_ALPHABETIQUE: JeuChoixDef<{ commun: number }, string> = {
  id: "ordre-alphabetique",
  titre: "L'ordre alphabétique",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const commun = communAlpha(couleur);
    // Les groupes de mots qui ont les mêmes premières lettres et une lettre suivante différente.
    const groupes = new Map<string, Map<string, string[]>>();
    for (const m of MOTS_DICTIONNAIRE) {
      const s = sansAccents(m);
      const debut = s.slice(0, commun);
      const suivante = s[commun];
      if (!groupes.has(debut)) groupes.set(debut, new Map());
      const g = groupes.get(debut)!;
      g.set(suivante, [...(g.get(suivante) ?? []), m]);
    }
    const possibles = [...groupes.values()].filter((g) => g.size >= 3);
    const res: QuestionChoix<{ commun: number }, string>[] = [];
    while (res.length < n) {
      const g = tirer(possibles, rand);
      const mots = melanger([...g.values()], rand)
        .slice(0, 3)
        .map((liste) => tirer(liste, rand));
      const reponse = [...mots].sort((a, b) => (sansAccents(a) < sansAccents(b) ? -1 : 1))[0];
      if (res.length && res[res.length - 1].reponse === reponse) continue;
      res.push({ phrase: PHRASE_ALPHA, affiche: "Quel mot vient en premier dans le dictionnaire ?", reponse, choix: mots, donnees: { commun } });
    }
    return res;
  },
  dessin: () => (
    <div class="alphabet" aria-hidden="true">
      {"abcdefghijklmnopqrstuvwxyz".split("").map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  ),
  correction: () => CORRECTION_ALPHA,
  phrases: () => [PHRASE_ALPHA, CORRECTION_ALPHA],
};

/* ---------- Les familles de mots (CE1, lecture : vocabulaire) ---------- */
// Un mot de la même famille, parmi deux pièges qui lui ressemblent à l'œil
// (champ pour chant, merci pour mer) mais n'ont pas le même sens.

const FAMILLES: Array<{ mot: string; membre: string; leurres: [string, string] }> = [
  { mot: "jardin", membre: "jardinier", leurres: ["jaune", "jambon"] },
  { mot: "dent", membre: "dentiste", leurres: ["devant", "dindon"] },
  { mot: "lait", membre: "laitier", leurres: ["laid", "laine"] },
  { mot: "fleur", membre: "fleuriste", leurres: ["flèche", "flûte"] },
  { mot: "chant", membre: "chanteur", leurres: ["champ", "chameau"] },
  { mot: "dessin", membre: "dessiner", leurres: ["dessert", "dessous"] },
  { mot: "terre", membre: "terrain", leurres: ["terrible", "tarte"] },
  { mot: "poisson", membre: "poissonnier", leurres: ["poison", "poussin"] },
  { mot: "glace", membre: "glacier", leurres: ["glisser", "classe"] },
  { mot: "neige", membre: "neiger", leurres: ["nager", "neuf"] },
  { mot: "long", membre: "longueur", leurres: ["lourd", "loge"] },
  { mot: "froid", membre: "refroidir", leurres: ["fromage", "froisser"] },
  { mot: "mer", membre: "marin", leurres: ["merci", "mère"] },
  { mot: "jour", membre: "journée", leurres: ["jouer", "jouet"] },
  { mot: "porte", membre: "portail", leurres: ["porc", "pomme"] },
  { mot: "sale", membre: "salir", leurres: ["salade", "salon"] },
];
export const phraseFamille = (mot: string) => `Quel mot est de la même famille que ${mot} ?`;
export const correctionFamille = (membre: string, mot: string) => `Presque ! ${majuscule(membre)} est de la famille de ${mot}.`;

export const FAMILLES_DE_MOTS: JeuChoixDef<{ mot: string }, string> = {
  id: "familles-de-mots",
  titre: "Les familles de mots",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const b = melanger(FAMILLES, rand);
    return Array.from({ length: n }, (_, k) => {
      const f = b[k % b.length];
      return { phrase: phraseFamille(f.mot), affiche: `De la même famille que « ${f.mot} » ?`, reponse: f.membre, choix: melanger([f.membre, ...f.leurres], rand), donnees: { mot: f.mot } };
    });
  },
  dessin: (q) => (
    <div class="mot-flash carte-mot">
      <span class="etiquette-mot">la famille de</span>
      <span>{q.donnees.mot}</span>
    </div>
  ),
  correction: (q) => correctionFamille(q.reponse, q.donnees.mot),
  phrases: () => FAMILLES.flatMap((f) => [phraseFamille(f.mot), correctionFamille(f.membre, f.mot)]),
};

/* ---------- Le tri des mots (CE1, langue) ---------- */
// Nom, verbe, adjectif, déterminant : quel mot est un… ? Les verbes sont à
// l'infinitif, les mots choisis n'ont qu'une nature courante.

export type Nature = "nom" | "verbe" | "adjectif" | "determinant" | "nomPropre" | "pronom";
export const MOTS_PAR_NATURE: Record<Nature, string[]> = {
  nom: ["maison", "chien", "cartable", "forêt", "soleil", "fourchette", "montagne", "crayon", "piscine", "oiseau", "gâteau", "voiture"],
  verbe: ["manger", "courir", "dormir", "chanter", "sauter", "écrire", "lire", "nager", "jouer", "partir", "grandir", "construire"],
  adjectif: ["joli", "gentil", "rapide", "heureux", "lourd", "mignon", "timide", "énorme", "doux", "propre", "fragile", "courageux"],
  determinant: ["le", "la", "les", "un", "une", "des", "mon", "ma", "ton", "ses", "ce", "cette"],
  nomPropre: ["Paris", "Léo", "Marseille", "Inès", "Afrique", "Loire", "Lyon", "Noé"],
  pronom: ["je", "tu", "il", "elle", "nous", "vous", "ils", "elles"],
};
const NOM_NATURE: Record<Nature, string> = { nom: "un nom", verbe: "un verbe", adjectif: "un adjectif", determinant: "un déterminant", nomPropre: "un nom propre", pronom: "un pronom" };
export const phraseNature = (n: Nature) => `Quel mot est ${NOM_NATURE[n]} ?`;
export const CORRECTION_NATURE: Record<Nature, string> = {
  nom: "Presque ! Le nom désigne une personne, un animal ou une chose.",
  verbe: "Presque ! Le verbe dit ce que l'on fait.",
  adjectif: "Presque ! L'adjectif dit comment est le nom.",
  determinant: "Presque ! Le déterminant se place devant le nom.",
  nomPropre: "Presque ! Le nom propre commence par une majuscule : c'est le nom d'une personne ou d'un lieu.",
  pronom: "Presque ! Le pronom remplace un nom : il, elle, nous…",
};

export const TRI_DES_MOTS: JeuChoixDef<{ nature: Nature }, string> = {
  id: "tri-des-mots",
  titre: "Le tri des mots",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    // Ceinture jaune : le nom et le verbe ; ensuite, les quatre ; en noire et rouge, le nom propre et le pronom.
    const natures: Nature[] = couleur === "jaune" ? ["nom", "verbe"] : fort(couleur) ? ["nom", "verbe", "adjectif", "determinant", "nomPropre", "pronom"] : ["nom", "verbe", "adjectif", "determinant"];
    const res: QuestionChoix<{ nature: Nature }, string>[] = [];
    while (res.length < n) {
      const nature = tirer(natures, rand);
      // Le nom propre se cherche à côté d'un nom commun ; le pronom à côté d'un déterminant (il / le).
      const voisine: Partial<Record<Nature, Nature>> = { nomPropre: "nom", pronom: "determinant" };
      const reste = melanger(natures.filter((x) => x !== nature && x !== voisine[nature] && !(nature === "nom" && x === "nomPropre")), rand);
      const autres = (voisine[nature] ? [voisine[nature]!, ...reste] : reste).slice(0, 2);
      const reponse = tirer(MOTS_PAR_NATURE[nature], rand);
      res.push({ phrase: phraseNature(nature), reponse, choix: melanger([reponse, ...autres.map((a) => tirer(MOTS_PAR_NATURE[a], rand))], rand), donnees: { nature } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="mot-flash carte-mot">
      <span class="etiquette-mot">trouve</span>
      <span>{NOM_NATURE[q.donnees.nature]}</span>
    </div>
  ),
  correction: (q) => CORRECTION_NATURE[q.donnees.nature],
  phrases: () => (Object.keys(MOTS_PAR_NATURE) as Nature[]).flatMap((n) => [phraseNature(n), CORRECTION_NATURE[n]]),
};

/* ---------- Le détective de la phrase (CE1, langue) ---------- */
// Trouver le verbe, puis le sujet du verbe. Les leurres sont les autres
// groupes de la même phrase.

export const PHRASES_DETECTIVE: Array<{ phrase: string; sujet: string; verbe: string; autres: string[] }> = [
  { phrase: "Le chat attrape une souris.", sujet: "Le chat", verbe: "attrape", autres: ["une souris"] },
  { phrase: "Ma petite sœur dessine un bateau.", sujet: "Ma petite sœur", verbe: "dessine", autres: ["un bateau"] },
  { phrase: "Les enfants jouent dans la cour.", sujet: "Les enfants", verbe: "jouent", autres: ["dans la cour"] },
  { phrase: "Demain, Léo partira en vacances.", sujet: "Léo", verbe: "partira", autres: ["Demain", "en vacances"] },
  { phrase: "Le vent souffle très fort.", sujet: "Le vent", verbe: "souffle", autres: ["très fort"] },
  { phrase: "Dans la forêt, le renard cherche son terrier.", sujet: "le renard", verbe: "cherche", autres: ["son terrier", "Dans la forêt"] },
  { phrase: "Papa prépare une tarte aux pommes.", sujet: "Papa", verbe: "prépare", autres: ["une tarte aux pommes"] },
  { phrase: "Les oiseaux chantent le matin.", sujet: "Les oiseaux", verbe: "chantent", autres: ["le matin"] },
  { phrase: "Inès lit un livre à sa sœur.", sujet: "Inès", verbe: "lit", autres: ["un livre", "à sa sœur"] },
  { phrase: "Le bus arrive à huit heures.", sujet: "Le bus", verbe: "arrive", autres: ["à huit heures"] },
  { phrase: "Mes amis aiment le chocolat.", sujet: "Mes amis", verbe: "aiment", autres: ["le chocolat"] },
  { phrase: "Chaque soir, la maîtresse corrige les cahiers.", sujet: "la maîtresse", verbe: "corrige", autres: ["les cahiers", "Chaque soir"] },
  { phrase: "Nous plantons des fleurs au jardin.", sujet: "Nous", verbe: "plantons", autres: ["des fleurs", "au jardin"] },
  { phrase: "Tu ranges ta chambre.", sujet: "Tu", verbe: "ranges", autres: ["ta chambre"] },
  { phrase: "Le petit lapin mange une carotte.", sujet: "Le petit lapin", verbe: "mange", autres: ["une carotte"] },
  { phrase: "Après l'école, Jade fait ses devoirs.", sujet: "Jade", verbe: "fait", autres: ["ses devoirs", "Après l'école"] },
];
export const PHRASE_VERBE = "Quel est le verbe de cette phrase ?";
export const PHRASE_SUJET = "Quel est le sujet du verbe ?";
export const CORRECTION_VERBE = "Presque ! Le verbe change quand on dit hier ou demain.";
export const CORRECTION_SUJET = "Presque ! Le sujet, c'est qui fait l'action.";

export const DETECTIVE_DE_LA_PHRASE: JeuChoixDef<{ texte: string; cherche: "verbe" | "sujet"; verbe: string }, string> = {
  id: "detective-de-la-phrase",
  titre: "Le détective de la phrase",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const b = melanger(PHRASES_DETECTIVE, rand);
    // Verbe seulement jusqu'à la ceinture verte, puis verbe ou sujet.
    const sujets = !(couleur === "jaune" || couleur === "orange" || couleur === "verte");
    return Array.from({ length: n }, (_, k) => {
      const p = b[k % b.length];
      const cherche: "verbe" | "sujet" = sujets && rand() < 0.6 ? "sujet" : "verbe";
      const reponse = cherche === "verbe" ? p.verbe : p.sujet;
      const pool = cherche === "verbe" ? [p.sujet, ...p.autres] : [p.verbe, ...p.autres];
      return {
        phrase: cherche === "verbe" ? PHRASE_VERBE : PHRASE_SUJET,
        reponse,
        choix: melanger([reponse, ...melanger(pool, rand).slice(0, 2)], rand),
        donnees: { texte: p.phrase, cherche, verbe: p.verbe },
      };
    });
  },
  dessin: (q) => (
    <div class="lecture">
      <p class="phrase-enquete">{q.donnees.texte}</p>
      {q.donnees.cherche === "sujet" && (
        <p class="question-lue">
          Le verbe est <strong>{q.donnees.verbe}</strong>. Qui fait l'action ?
        </p>
      )}
    </div>
  ),
  correction: (q) => (q.donnees.cherche === "verbe" ? CORRECTION_VERBE : CORRECTION_SUJET),
  phrases: () => [PHRASE_VERBE, PHRASE_SUJET, CORRECTION_VERBE, CORRECTION_SUJET],
};

/* ---------- Le bon petit mot (CE1, langue : homophones) ---------- */
// a ou à, et ou est, puis son ou sont, on ou ont. Le truc du renard : remplacer
// par avait, était, étaient, avaient.

type Paire2 = "a" | "et" | "son" | "on";
const HOMOPHONES: Array<{ avant: string; apres: string; reponse: string; paire: Paire2 }> = [
  { avant: "Léo", apres: "un vélo rouge.", reponse: "a", paire: "a" },
  { avant: "Inès va", apres: "la piscine.", reponse: "à", paire: "a" },
  { avant: "Mon chien", apres: "faim.", reponse: "a", paire: "a" },
  { avant: "Nous allons", apres: "l'école.", reponse: "à", paire: "a" },
  { avant: "Le renard", apres: "vu une poule.", reponse: "a", paire: "a" },
  { avant: "Elle joue", apres: "la balle.", reponse: "à", paire: "a" },
  { avant: "Papa", apres: "perdu ses clés.", reponse: "a", paire: "a" },
  { avant: "Je pense", apres: "toi.", reponse: "à", paire: "a" },
  { avant: "Le ciel", apres: "bleu.", reponse: "est", paire: "et" },
  { avant: "J'aime les pommes", apres: "les poires.", reponse: "et", paire: "et" },
  { avant: "Mon frère", apres: "grand.", reponse: "est", paire: "et" },
  { avant: "Sam", apres: "Jade jouent ensemble.", reponse: "et", paire: "et" },
  { avant: "La soupe", apres: "chaude.", reponse: "est", paire: "et" },
  { avant: "Il prend son sac", apres: "son manteau.", reponse: "et", paire: "et" },
  { avant: "Les enfants", apres: "dans la cour.", reponse: "sont", paire: "son" },
  { avant: "Léo range", apres: "cartable.", reponse: "son", paire: "son" },
  { avant: "Les fleurs", apres: "jolies.", reponse: "sont", paire: "son" },
  { avant: "Elle cherche", apres: "chat.", reponse: "son", paire: "son" },
  { avant: "Mes cousins", apres: "en vacances.", reponse: "sont", paire: "son" },
  { avant: "Il mange", apres: "goûter.", reponse: "son", paire: "son" },
  { avant: "Les oiseaux", apres: "faim.", reponse: "ont", paire: "on" },
  { avant: "Ce soir,", apres: "regarde un film.", reponse: "on", paire: "on" },
  { avant: "Mes amis", apres: "un chien.", reponse: "ont", paire: "on" },
  { avant: "Demain,", apres: "ira à la plage.", reponse: "on", paire: "on" },
  { avant: "Les élèves", apres: "fini leur travail.", reponse: "ont", paire: "on" },
  { avant: "Avec Papi,", apres: "joue aux cartes.", reponse: "on", paire: "on" },
];
const DEUX: Record<Paire2, [string, string]> = { a: ["a", "à"], et: ["et", "est"], son: ["son", "sont"], on: ["on", "ont"] };
export const PHRASE_PETIT_MOT = "Choisis le petit mot qui va dans la phrase.";
export const CORRECTION_PETIT_MOT: Record<Paire2, string> = {
  a: "Presque ! On écrit a quand on peut dire avait.",
  et: "Presque ! On écrit est quand on peut dire était.",
  son: "Presque ! On écrit sont quand on peut dire étaient.",
  on: "Presque ! On écrit ont quand on peut dire avaient.",
};

export const LE_BON_PETIT_MOT: JeuChoixDef<{ avant: string; apres: string; paire: Paire2 }, string> = {
  id: "le-bon-petit-mot",
  titre: "Le bon petit mot",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const paires: Paire2[] = fort(couleur) ? ["a", "et", "son", "on"] : ["a", "et"];
    const b = melanger(HOMOPHONES.filter((h) => paires.includes(h.paire)), rand);
    return Array.from({ length: n }, (_, k) => {
      const h = b[k % b.length];
      return { phrase: PHRASE_PETIT_MOT, reponse: h.reponse, choix: [...DEUX[h.paire]], donnees: { avant: h.avant, apres: h.apres, paire: h.paire } };
    });
  },
  dessin: (q) => (
    <div class="mot-flash phrase">
      <span>{q.donnees.avant.replace(/ (\S+)$/, " $1")}&nbsp;</span>
      <span class="trou-mot" />
      <span> {q.donnees.apres}</span>
    </div>
  ),
  correction: (q) => CORRECTION_PETIT_MOT[q.donnees.paire],
  phrases: () => [PHRASE_PETIT_MOT, ...Object.values(CORRECTION_PETIT_MOT)],
};

/* ---------- Les verbes du renard (CE1, langue : conjugaison) ---------- */
// Programme : « conjuguer au présent, à l'imparfait, au futur puis au passé
// composé de l'indicatif être et avoir et les verbes du premier groupe ».
// Les leurres sont d'autres formes du même verbe, souvent celles qui se
// prononcent pareil (chante, chantes, chantent) ; en ceinture rouge, la même
// personne à un autre temps (chantait, chantera, a chanté).

type Personne = 0 | 1 | 2 | 3 | 4 | 5;
export type Temps = "present" | "imparfait" | "futur" | "passe";
const PRONOMS: Array<[string, Personne]> = [["je", 0], ["tu", 1], ["il", 2], ["elle", 2], ["nous", 3], ["vous", 4], ["ils", 5], ["elles", 5]];
/** Des sujets qui ne sont pas des pronoms : il faut trouver la personne (accord sujet-verbe). */
const SUJETS_NOMS: Array<[string, Personne]> = [["Léo", 2], ["Ma sœur", 2], ["Inès et Sam", 5], ["Les oiseaux", 5], ["Le renard", 2], ["Mes parents", 5]];

const TERMINAISONS: Record<Exclude<Temps, "passe">, string[]> = {
  present: ["e", "es", "e", "ons", "ez", "ent"],
  imparfait: ["ais", "ais", "ait", "ions", "iez", "aient"],
  futur: ["erai", "eras", "era", "erons", "erez", "eront"],
};
const AVOIR_PRESENT = ["ai", "as", "a", "avons", "avez", "ont"];

interface Verbe {
  /** Radical d'un verbe en -er (« chant »), ou formes écrites à la main pour être et avoir. */
  radical?: string;
  formes?: Record<Temps, string[]>;
  suites: string[];
}
const VERBES: Record<string, Verbe> = {
  etre: {
    formes: {
      present: ["suis", "es", "est", "sommes", "êtes", "sont"],
      imparfait: ["étais", "étais", "était", "étions", "étiez", "étaient"],
      futur: ["serai", "seras", "sera", "serons", "serez", "seront"],
      passe: AVOIR_PRESENT.map((a) => `${a} été`),
    },
    suites: ["en vacances", "en retard", "à l'heure"],
  },
  avoir: {
    formes: {
      present: AVOIR_PRESENT,
      imparfait: ["avais", "avais", "avait", "avions", "aviez", "avaient"],
      futur: ["aurai", "auras", "aura", "aurons", "aurez", "auront"],
      passe: AVOIR_PRESENT.map((a) => `${a} eu`),
    },
    suites: ["un chat", "faim", "un vélo"],
  },
  chanter: { radical: "chant", suites: ["une chanson", "très fort"] },
  jouer: { radical: "jou", suites: ["au ballon", "dehors"] },
  danser: { radical: "dans", suites: ["sur la musique", "avec Papi"] },
  regarder: { radical: "regard", suites: ["les étoiles", "un dessin animé"] },
  aimer: { radical: "aim", suites: ["les fraises", "le chocolat"] },
  parler: { radical: "parl", suites: ["à voix basse", "avec Mamie"] },
  dessiner: { radical: "dessin", suites: ["un bateau", "une maison"] },
};

export function conjuguer(verbe: string, temps: Temps): string[] {
  const v = VERBES[verbe];
  if (v.formes) return v.formes[temps];
  if (temps === "passe") return AVOIR_PRESENT.map((a) => `${a} ${v.radical}é`);
  return TERMINAISONS[temps].map((t) => v.radical + t);
}

const ER = ["chanter", "jouer", "danser", "regarder", "aimer", "parler", "dessiner"];
/** Le temps et les verbes de chaque ceinture, dans l'ordre du programme. */
const PLAN: Record<CouleurVisee, { temps: Temps[]; verbes: string[]; noms: boolean }> = {
  jaune: { temps: ["present"], verbes: ["etre", "avoir"], noms: false },
  orange: { temps: ["present"], verbes: [...ER, "etre", "avoir"], noms: true },
  verte: { temps: ["imparfait"], verbes: [...ER, "etre", "avoir"], noms: true },
  bleue: { temps: ["futur"], verbes: [...ER, "etre", "avoir"], noms: true },
  noire: { temps: ["passe"], verbes: [...ER, "etre", "avoir"], noms: true },
  rouge: { temps: ["present", "imparfait", "futur", "passe"], verbes: [...ER, "etre", "avoir"], noms: true },
};
/** Un petit mot au début de la phrase dit le temps : aujourd'hui, autrefois, demain, hier. */
const REPERE: Record<Temps, string> = { present: "En ce moment", imparfait: "Autrefois", futur: "Demain", passe: "Hier" };
/** Ceinture rouge : les temps proposés à côté de la bonne réponse. Jamais l'imparfait avec le passé composé
 *  (« Hier, je chantais » serait juste aussi). */
const AUTRES_TEMPS: Record<Temps, Temps[]> = { present: ["imparfait", "futur"], imparfait: ["present", "futur"], futur: ["present", "imparfait"], passe: ["present", "futur"] };
export const PHRASE_TEMPS: Record<Temps, string> = {
  present: "Choisis le bon verbe.",
  imparfait: "Choisis le verbe à l'imparfait.",
  futur: "Choisis le verbe au futur.",
  passe: "Choisis le verbe au passé composé.",
};
export const PHRASE_VERBE_PRESENT = PHRASE_TEMPS.present;
export const CORRECTION_VERBE_SUJET = "Presque ! Regarde bien le sujet du verbe.";
export const CORRECTION_VERBE_TEMPS = "Presque ! Regarde le petit mot du début : il dit le temps.";

type DonneesVerbe = { avant: string; elision: boolean; suite: string; temps: Temps; rouge: boolean };

export const LES_VERBES_DU_RENARD: JeuChoixDef<DonneesVerbe, string> = {
  id: "les-verbes-du-renard",
  titre: "Les verbes du renard",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const plan = PLAN[couleur];
    const rouge = couleur === "rouge";
    const sujets = plan.noms ? [...PRONOMS, ...SUJETS_NOMS] : PRONOMS;
    const res: QuestionChoix<DonneesVerbe, string>[] = [];
    while (res.length < n) {
      const verbe = tirer(plan.verbes, rand);
      const temps = tirer(plan.temps, rand);
      const [sujet, p] = tirer(sujets, rand);
      const formes = conjuguer(verbe, temps);
      const reponse = formes[p];
      // Ceinture rouge : la même personne à d'autres temps ; sinon, d'autres personnes au même temps.
      const autres = rouge
        ? AUTRES_TEMPS[temps].map((t) => conjuguer(verbe, t)[p])
        : [...new Set(formes)].filter((f) => f !== reponse);
      const leurres = melanger([...new Set(autres)].filter((f) => f !== reponse), rand).slice(0, 2);
      const elision = sujet === "je" && /^[aeiouyéèêh]/.test(reponse);
      // Après « Hier, », un nom commun perd sa majuscule (« Hier, ma sœur »), pas un prénom.
      const s = elision ? "j'" : /^(Ma|Mes|Le|Les) /.test(sujet) ? sujet[0].toLowerCase() + sujet.slice(1) : sujet;
      // Le repère de temps n'est écrit qu'au passé, au futur et en ceinture rouge (au présent, il est inutile).
      const repere = rouge || temps !== "present";
      const avant = repere ? `${REPERE[temps]}, ${s}` : elision ? "J'" : majuscule(sujet);
      if (res.length && res[res.length - 1].reponse === reponse && res[res.length - 1].donnees.avant === avant) continue;
      res.push({ phrase: PHRASE_TEMPS[rouge ? "present" : temps], reponse, choix: melanger([reponse, ...leurres], rand), donnees: { avant, elision, suite: tirer(VERBES[verbe].suites, rand), temps, rouge } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="mot-flash phrase">
      <span>{q.donnees.avant.replace(/ (\S+)$/, "\u00a0$1")}</span>
      {!q.donnees.elision && <span>&nbsp;</span>}
      <span class="trou-mot" />
      <span>&nbsp;{q.donnees.suite}.</span>
    </div>
  ),
  correction: (q) => (q.donnees.rouge ? CORRECTION_VERBE_TEMPS : CORRECTION_VERBE_SUJET),
  phrases: () => [...Object.values(PHRASE_TEMPS), CORRECTION_VERBE_SUJET, CORRECTION_VERBE_TEMPS],
};

/* ---------- Le type de phrase (CE1, langue) ---------- */
// Programme : « reconnaitre et utiliser les trois types de phrases, en lien avec
// la ponctuation : déclarative, interrogative et impérative ».

export type TypePhrase = "déclarative" | "interrogative" | "impérative";
const PHRASES_TYPES: Array<[string, TypePhrase]> = [
  ["Le chat dort sur le canapé.", "déclarative"], ["Il pleut depuis ce matin.", "déclarative"], ["Mon frère joue au football.", "déclarative"],
  ["La maîtresse lit une histoire.", "déclarative"], ["Nous partons en vacances demain.", "déclarative"], ["Le renard a faim.", "déclarative"],
  ["Où as-tu rangé tes chaussures ?", "interrogative"], ["Est-ce que tu viens jouer ?", "interrogative"], ["Qui a mangé la tarte ?", "interrogative"],
  ["Pourquoi le ciel est-il bleu ?", "interrogative"], ["Tu as faim ?", "interrogative"], ["Combien de billes as-tu ?", "interrogative"],
  ["Range ta chambre.", "impérative"], ["Ferme la porte, s'il te plaît.", "impérative"], ["Lave-toi les mains avant de manger.", "impérative"],
  ["Viens vite !", "impérative"], ["Écoute bien la consigne.", "impérative"], ["Prenez vos cahiers.", "impérative"],
];
export const PHRASE_TYPE = "Quel est le type de cette phrase ?";
export const CORRECTION_TYPE: Record<TypePhrase, string> = {
  déclarative: "Presque ! La phrase déclarative raconte ou donne une information.",
  interrogative: "Presque ! La phrase interrogative pose une question.",
  impérative: "Presque ! La phrase impérative donne un ordre ou un conseil.",
};

export const LE_TYPE_DE_PHRASE: JeuChoixDef<{ texte: string }, TypePhrase> = {
  id: "le-type-de-phrase",
  titre: "Le type de phrase",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const b = melanger(PHRASES_TYPES, rand);
    return Array.from({ length: n }, (_, k) => {
      const [texte, reponse] = b[k % b.length];
      return { phrase: PHRASE_TYPE, reponse, choix: ["déclarative", "interrogative", "impérative"], donnees: { texte } };
    });
  },
  dessin: (q) => (
    <div class="lecture">
      <p class="phrase-enquete">{q.donnees.texte}</p>
    </div>
  ),
  correction: (q) => CORRECTION_TYPE[q.reponse],
  phrases: () => [PHRASE_TYPE, ...Object.values(CORRECTION_TYPE)],
};

/* ---------- Matériel pour les jeux du CP repris au CE1 ---------- */

/** La dictée du renard au CE1 : les mots invariables (les leurres ne sont jamais de vrais mots). */
export const INVARIABLES: Array<[string, string[]]> = [
  ["toujours", ["toujour", "toujourt"]], ["beaucoup", ["beaucou", "bocoup"]], ["maintenant", ["maintenan", "mintenant"]],
  ["aujourd'hui", ["aujourdhui", "aujour d'hui"]], ["demain", ["deumain", "demin"]], ["hier", ["hièr", "yer"]],
  ["souvent", ["souvant", "souven"]], ["jamais", ["jamai", "jamès"]], ["dehors", ["déhors", "dehor"]], ["ensuite", ["ensuitte", "ansuite"]],
  ["pendant", ["pandant", "pendan"]], ["avec", ["avek", "avèque"]], ["sous", ["soux", "sout"]], ["très", ["trè", "tré"]],
  ["loin", ["loint", "louin"]], ["encore", ["ancore", "encorre"]], ["déjà", ["déja", "dèjà"]],
  ["ici", ["issi", "icci"]], ["près", ["prè", "praie"]], ["bientôt", ["bientot", "biantôt"]], ["plutôt", ["plutot", "pluto"]],
];

/** Lecture flash au CE1 : mots longs, mots irréguliers, groupes de mots, puis phrases. */
export const FLASH_CE1: Record<"longs" | "irreguliers" | "groupes" | "phrases" | "phrasesLongues", string[]> = {
  longs: ["anniversaire", "bibliothèque", "crocodile", "dinosaure", "hélicoptère", "ordinateur", "parapluie", "pyjama", "récréation", "sauterelle", "trampoline", "escargot", "marionnette", "chocolat", "kangourou", "coquillage", "citrouille", "bicyclette", "maîtresse", "toboggan", "hippopotame", "perroquet"],
  irreguliers: ["femme", "monsieur", "oignon", "sept", "doigt", "second", "automne", "œil", "écho", "chorale", "août", "pied", "temps", "longtemps", "beaucoup", "toujours", "aujourd'hui", "maintenant", "pourquoi", "comment"],
  groupes: ["un gros chien", "la petite fille", "mon grand frère", "sous la table", "dans le jardin", "au bord de la mer", "une tarte aux pommes", "le chat noir", "sur le toit", "à la piscine", "les belles fleurs", "un ballon rouge"],
  phrases: ["Le chat dort.", "Léo mange une pomme.", "Il fait très beau.", "Ma sœur lit un livre.", "Le renard court vite.", "Nous allons au parc.", "Le bébé pleure fort.", "Les oiseaux chantent.", "Papa prépare le dîner.", "Il pleut sur la ville."],
  phrasesLongues: ["Le petit chat joue avec une pelote.", "Demain, nous irons à la mer.", "La maîtresse lit une belle histoire.", "Mon frère range ses jouets.", "Le renard se cache dans les bois.", "Les enfants courent dans la cour."],
};

export function banqueFlashCE1(couleur: CouleurVisee, cp: string[]): string[] {
  if (couleur === "jaune") return cp;
  if (couleur === "orange") return FLASH_CE1.longs;
  if (couleur === "verte") return [...FLASH_CE1.longs, ...FLASH_CE1.irreguliers];
  if (couleur === "bleue") return [...FLASH_CE1.irreguliers, ...FLASH_CE1.groupes];
  if (couleur === "noire") return [...FLASH_CE1.groupes, ...FLASH_CE1.phrases];
  return [...FLASH_CE1.phrases, ...FLASH_CE1.phrasesLongues];
}

/** Lis et comprends au CE1. */
export interface TexteLu {
  texte: string;
  question: string;
  reponse: string;
  leurres: string[];
}
export const TEXTES_CE1: TexteLu[] = [
  { texte: "Tous les mercredis, Inès va à la piscine avec sa cousine Zoé. Elles nagent pendant une heure. Ensuite, elles boivent un chocolat chaud au café d'en face.", question: "Avec qui Inès va-t-elle à la piscine ?", reponse: "sa cousine", leurres: ["sa sœur", "sa maman"] },
  { texte: "Le hérisson se réveille quand la nuit tombe. Il cherche des vers et des escargots dans le jardin. Au lever du jour, il retourne dormir sous un tas de feuilles.", question: "Où dort le hérisson ?", reponse: "sous des feuilles", leurres: ["dans un arbre", "dans la maison"] },
  { texte: "Sam a reçu une boîte de peinture pour son anniversaire. Il peint un grand bateau bleu. Puis il accroche son tableau au-dessus de son lit.", question: "Que peint Sam ?", reponse: "un bateau", leurres: ["un avion", "une maison"] },
  { texte: "Ce matin, le bus de l'école est en panne. Les enfants attendent sous la pluie. Enfin, un autre bus arrive avec vingt minutes de retard.", question: "Pourquoi les enfants attendent-ils ?", reponse: "le bus est en panne", leurres: ["il pleut", "c'est mercredi"] },
  { texte: "Mamie a un grand potager. Elle y fait pousser des tomates, des salades et des haricots. Cet été, Noé l'aide à arroser les légumes tous les soirs.", question: "Quand Noé arrose-t-il les légumes ?", reponse: "le soir", leurres: ["le matin", "à midi"] },
  { texte: "La classe de Jade prépare un spectacle. Les élèves répètent une chanson et une petite pièce de théâtre. Le jour du spectacle, les parents applaudissent très fort.", question: "Qui applaudit ?", reponse: "les parents", leurres: ["les élèves", "la maîtresse"] },
  { texte: "Léo a perdu une dent. Le soir, il la cache sous son oreiller. Le lendemain matin, il trouve une pièce à la place de la dent.", question: "Que trouve Léo sous son oreiller ?", reponse: "une pièce", leurres: ["sa dent", "un bonbon"] },
  { texte: "Les hirondelles quittent la France à l'automne. Elles volent jusqu'en Afrique, où il fait chaud. Au printemps, elles reviennent faire leur nid.", question: "Quand les hirondelles reviennent-elles ?", reponse: "au printemps", leurres: ["à l'automne", "en hiver"] },
  { texte: "Pour aller chez son ami Tom, Lou prend son vélo. Elle met son casque et roule sur la piste cyclable. Elle arrive en dix minutes.", question: "Comment Lou va-t-elle chez Tom ?", reponse: "à vélo", leurres: ["à pied", "en bus"] },
  { texte: "Le chat de la voisine est monté tout en haut d'un arbre. Il miaule, car il n'ose plus descendre. Les pompiers arrivent avec une grande échelle.", question: "Pourquoi le chat miaule-t-il ?", reponse: "il n'ose plus descendre", leurres: ["il a faim", "il a vu un chien"] },
];
/** Ceinture noire : des histoires plus longues, où il faut comprendre ce qui n'est pas écrit. */
export const TEXTES_CE1_LONGS: TexteLu[] = [
  {
    texte: "Il est sept heures. Le réveil sonne, mais Noé reste sous sa couette. Dehors, il fait encore nuit et il entend la pluie sur la fenêtre. Sa maman l'appelle pour la troisième fois : « Noé, le petit déjeuner est prêt ! » Noé soupire, pose un pied par terre, puis l'autre. Dans la cuisine, une bonne odeur de chocolat chaud l'attend. Tout à coup, il sourit.",
    question: "Pourquoi Noé sourit-il ?",
    reponse: "il sent le chocolat chaud",
    leurres: ["il ne pleut plus", "il reste au lit"],
  },
  {
    texte: "Jade et son papa partent pêcher au bord de l'étang. Ils s'installent sur un petit ponton en bois. Les heures passent : rien ne mord. Jade commence à bâiller. Soudain, son bouchon s'enfonce dans l'eau ! Elle tire de toutes ses forces et sort un poisson argenté. Son papa la prend en photo. Puis, doucement, Jade remet le poisson dans l'eau.",
    question: "Que fait Jade du poisson ?",
    reponse: "elle le relâche",
    leurres: ["elle le mange", "elle le garde"],
  },
  {
    texte: "Quand Sam rentre de l'école, le salon est plein de ballons. Ses grands-parents sont là, et sa tante aussi. Sur la table, il y a un gros gâteau avec huit bougies. Tout le monde chante en même temps. Sam rougit, puis il éclate de rire.",
    question: "Que se passe-t-il ?",
    reponse: "c'est l'anniversaire de Sam",
    leurres: ["c'est Noël", "Sam est malade"],
  },
  {
    texte: "Inès a planté un haricot dans un pot rempli de coton mouillé. Elle a posé le pot près de la fenêtre. Trois jours plus tard, une petite racine blanche est sortie. Une semaine après, deux feuilles vertes se sont ouvertes. Inès a mesuré la tige : elle faisait déjà cinq centimètres !",
    question: "Que sort en premier du haricot ?",
    reponse: "une racine",
    leurres: ["deux feuilles", "une fleur"],
  },
  {
    texte: "Le renard marche dans la neige depuis le matin. Son ventre gargouille : il n'a rien trouvé à manger depuis deux jours. Soudain, il sent une odeur de poulet qui vient d'une ferme. Il s'approche sans bruit, mais le chien de la ferme se met à aboyer. Le renard repart dans la forêt, la tête basse.",
    question: "Comment se sent le renard à la fin ?",
    reponse: "il est déçu",
    leurres: ["il est content", "il n'a plus faim"],
  },
  {
    texte: "Ce samedi, la famille de Léo déménage. Les déménageurs portent les meubles dans un grand camion. Léo garde son doudou dans ses bras pendant tout le trajet. Sa nouvelle chambre est plus grande, avec une fenêtre qui donne sur un parc. Le soir, Léo s'endort en pensant à ses nouveaux voisins.",
    question: "Pourquoi les déménageurs portent-ils les meubles ?",
    reponse: "la famille change de maison",
    leurres: ["les meubles sont cassés", "Léo veut une grande chambre"],
  },
];
/** Ceinture rouge : des textes documentaires. */
export const TEXTES_CE1_DOCUMENTAIRES: TexteLu[] = [
  {
    texte: "Les abeilles vivent en groupe dans une ruche. La reine pond les œufs. Les ouvrières, elles, vont chercher le nectar des fleurs. Avec ce nectar, elles fabriquent le miel, qui nourrit toute la ruche pendant l'hiver. En passant de fleur en fleur, les abeilles transportent aussi le pollen : c'est ainsi que les fleurs donnent des fruits.",
    question: "Qui pond les œufs dans la ruche ?",
    reponse: "la reine",
    leurres: ["les ouvrières", "toutes les abeilles"],
  },
  {
    texte: "La grenouille commence sa vie dans l'eau. D'abord, c'est un petit œuf. Puis l'œuf devient un têtard, avec une longue queue pour nager. Peu à peu, il lui pousse des pattes arrière, puis des pattes avant. Sa queue disparaît. La petite grenouille peut alors sortir de l'eau et sauter dans l'herbe.",
    question: "Qu'est-ce qui pousse en premier au têtard ?",
    reponse: "les pattes arrière",
    leurres: ["les pattes avant", "la queue"],
  },
  {
    texte: "Le hérisson est un petit animal couvert de piquants. Quand il a peur, il se roule en boule : ses piquants le protègent. Il mange surtout des insectes, des vers et des limaces, ce qui aide les jardiniers. En hiver, quand il fait trop froid, il dort pendant plusieurs mois : il hiberne.",
    question: "Que fait le hérisson quand il a peur ?",
    reponse: "il se roule en boule",
    leurres: ["il s'enfuit", "il hiberne"],
  },
  {
    texte: "La Lune tourne autour de la Terre. Elle ne fait pas de lumière : elle est éclairée par le Soleil. C'est pour cela qu'on ne la voit pas toujours en entier. Il lui faut environ un mois pour faire le tour de la Terre. En 1969, des astronautes ont marché sur la Lune pour la première fois.",
    question: "Qui éclaire la Lune ?",
    reponse: "le Soleil",
    leurres: ["la Terre", "les étoiles"],
  },
];

/**
 * Programme : « se repérer dans la chaine anaphorique (qui relie un nom à sa ou ses
 * reprises pronominales) ». Qui est « il », « elle », « la » dans le texte ?
 */
export const ANAPHORES: TexteLu[] = [
  { texte: TEXTES_CE1_LONGS[4].texte, question: "Dans « Il s'approche sans bruit », qui est « il » ?", reponse: "le renard", leurres: ["le chien", "le poulet"] },
  { texte: TEXTES_CE1_LONGS[1].texte, question: "Dans « Son papa la prend en photo », qui est « la » ?", reponse: "Jade", leurres: ["la photo", "l'eau"] },
  { texte: TEXTES_CE1[6].texte, question: "Dans « il la cache sous son oreiller », qu'est-ce que « la » ?", reponse: "la dent", leurres: ["la pièce", "la lampe"] },
  { texte: TEXTES_CE1[0].texte, question: "Dans « Elles nagent pendant une heure », qui sont « elles » ?", reponse: "Inès et Zoé", leurres: ["les filles de l'école", "Inès et sa maman"] },
  { texte: TEXTES_CE1[9].texte, question: "Dans « Il miaule », qui est « il » ?", reponse: "le chat", leurres: ["le pompier", "l'arbre"] },
];

export function textesCE1(couleur: CouleurVisee): TexteLu[] {
  if (couleur === "bleue") return [...TEXTES_CE1, ...ANAPHORES, ...ANAPHORES];
  if (couleur === "noire") return TEXTES_CE1_LONGS;
  if (couleur === "rouge") return [...TEXTES_CE1_DOCUMENTAIRES, ...TEXTES_CE1_LONGS.slice(0, 2)];
  return TEXTES_CE1;
}
