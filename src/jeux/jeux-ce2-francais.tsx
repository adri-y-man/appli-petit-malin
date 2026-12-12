import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Français au CE2 (programme du cycle 2, BO n°41 du 31 octobre 2024).
// Conjugaison : présent, imparfait, futur et passé composé d'être, avoir, des verbes
// en -er et des verbes irréguliers du 3e groupe ; radical, terminaison, infinitif.
// Grammaire : forme négative, adverbe, pronom personnel sujet, discours rapporté,
// classes de mots. Orthographe grammaticale : pluriels en -x et -al/-aux, féminins.
// Vocabulaire : sens propre et figuré, niveaux de langue, préfixes et suffixes,
// gradation, mots génériques.
// L'enfant de CE2 lit : la voix dit la consigne, la phrase de la question est écrite.

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const debut = (c: CouleurVisee) => c === "jaune" || c === "orange";
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const voyelle = (s: string) => /^[aeiouyéèêâîôh]/i.test(s);

function serie<D>(n: number, faire: () => QuestionChoix<D, string> | null) {
  const res: QuestionChoix<D, string>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 60) {
    const q = faire();
    if (!q || new Set(q.choix).size !== q.choix.length || !q.choix.includes(q.reponse)) continue;
    if (res.length && res[res.length - 1].affiche === q.affiche) continue;
    res.push(q);
  }
  return res;
}
const Phrase = ({ t }: { t: string }) => <div class="ecrit-maths phrase-ecrite">{t}</div>;
const Mot = ({ m }: { m: string }) => <span class="mot-choix">{m}</span>;

/* =====================================================================
 * Conjugaison : les verbes irréguliers et les quatre temps
 * ===================================================================== */

export type Temps = "present" | "imparfait" | "futur" | "passe-compose";
export const PERSONNES = ["je", "tu", "il", "elle", "nous", "vous", "ils", "elles"] as const;
type Personne = (typeof PERSONNES)[number];
const RANG: Record<Personne, number> = { je: 0, tu: 1, il: 2, elle: 2, nous: 3, vous: 4, ils: 5, elles: 5 };
interface Verbe {
  inf: string;
  present: string[];
  imparfait: string;
  futur: string;
  participe: string;
  etre?: boolean;
  suite: string;
}
export const VERBES_3E: Verbe[] = [
  { inf: "faire", present: ["fais", "fais", "fait", "faisons", "faites", "font"], imparfait: "fais", futur: "fer", participe: "fait", suite: "un gâteau" },
  { inf: "aller", present: ["vais", "vas", "va", "allons", "allez", "vont"], imparfait: "all", futur: "ir", participe: "allé", etre: true, suite: "à la piscine" },
  { inf: "dire", present: ["dis", "dis", "dit", "disons", "dites", "disent"], imparfait: "dis", futur: "dir", participe: "dit", suite: "bonjour" },
  { inf: "venir", present: ["viens", "viens", "vient", "venons", "venez", "viennent"], imparfait: "ven", futur: "viendr", participe: "venu", etre: true, suite: "à la fête" },
  { inf: "pouvoir", present: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], imparfait: "pouv", futur: "pourr", participe: "pu", suite: "jouer dehors" },
  { inf: "voir", present: ["vois", "vois", "voit", "voyons", "voyez", "voient"], imparfait: "voy", futur: "verr", participe: "vu", suite: "la mer" },
  { inf: "vouloir", present: ["veux", "veux", "veut", "voulons", "voulez", "veulent"], imparfait: "voul", futur: "voudr", participe: "voulu", suite: "un dessert" },
  { inf: "prendre", present: ["prends", "prends", "prend", "prenons", "prenez", "prennent"], imparfait: "pren", futur: "prendr", participe: "pris", suite: "le bus" },
];
const AVOIR = ["ai", "as", "a", "avons", "avez", "ont"];
const ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"];
const FIN_IMPARFAIT = ["ais", "ais", "ait", "ions", "iez", "aient"];
const FIN_FUTUR = ["ai", "as", "a", "ons", "ez", "ont"];

/** La forme conjuguée, sans le pronom : « prenons », « avons pris », « sont allées ». */
export function conjugue(v: Verbe, temps: Temps, p: Personne): string {
  const k = RANG[p];
  if (temps === "present") return v.present[k];
  if (temps === "imparfait") return v.imparfait + FIN_IMPARFAIT[k];
  if (temps === "futur") return v.futur + FIN_FUTUR[k];
  if (!v.etre) return `${AVOIR[k]} ${v.participe}`;
  // Avec être, le participe s'accorde avec le sujet (masculin par défaut pour je, tu, vous).
  const accord = (p === "elle" ? "e" : "") + (p === "nous" || p === "vous" || p === "ils" ? "s" : "") + (p === "elles" ? "es" : "");
  return `${ETRE[k]} ${v.participe}${accord}`;
}
const avecPronom = (p: Personne, forme: string) => (p === "je" && voyelle(forme) ? `j'${forme}` : `${p} ${forme}`);
const REPERE: Record<Temps, string> = { present: "En ce moment", imparfait: "Autrefois", futur: "Demain", "passe-compose": "Hier" };
/** Les temps qui conviendraient aussi avec le même mot repère ne sont jamais proposés comme pièges. */
const PIEGES_TEMPS: Record<Temps, Temps[]> = { present: ["imparfait", "futur", "passe-compose"], imparfait: ["present", "futur"], futur: ["imparfait", "passe-compose"], "passe-compose": ["present", "futur"] };
export const PHRASE_CONJUGUE = "Lis la phrase. Quelle forme du verbe faut-il écrire ?";
export const CORRECTION_CONJUGUE = "Regarde le mot du début : en ce moment, c'est le présent ; autrefois, l'imparfait ; demain, le futur ; hier, le passé composé.";
export const PHRASE_INFINITIF = "Quel est l'infinitif de ce verbe conjugué ?";
export const CORRECTION_INFINITIF = "L'infinitif est le nom du verbe, celui qu'on trouve dans le dictionnaire.";
export const PHRASE_TERMINAISON = "Dans ce verbe conjugué, quelle est la terminaison ?";
export const CORRECTION_TERMINAISON = "Le radical porte le sens du verbe ; la terminaison change avec la personne et le temps.";
const VERBES_ER: Array<[string, string]> = [
  ["chant", "chanter"],
  ["jou", "jouer"],
  ["regard", "regarder"],
  ["dessin", "dessiner"],
];

type DonneesConj = { sorte: "conjuguer" | "infinitif" | "terminaison"; texte: string };
export const CONJUGAISON_CE2: JeuChoixDef<DonneesConj, string> = {
  id: "conjugaison-ce2",
  titre: "Les verbes du 3e groupe",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const temps: Temps[] = couleur === "jaune" ? ["present"] : couleur === "orange" ? ["present", "imparfait"] : couleur === "verte" ? ["present", "imparfait", "futur"] : ["present", "imparfait", "futur", "passe-compose"];
    const sortes: DonneesConj["sorte"][] = debut(couleur) ? ["conjuguer", "conjuguer", "infinitif"] : ["conjuguer", "conjuguer", "infinitif", "terminaison"];
    return serie<DonneesConj>(n, () => {
      const sorte = tirer(sortes, rand);
      const v = tirer(VERBES_3E, rand);
      const p = tirer(PERSONNES, rand);
      if (sorte === "terminaison") {
        // Verbes en -er au présent et à l'imparfait : le radical ne change pas.
        const [radical] = tirer(VERBES_ER, rand);
        const t = tirer<Temps>(["present", "imparfait"], rand);
        const k = RANG[p];
        const term = t === "present" ? ["e", "es", "e", "ons", "ez", "ent"][k] : FIN_IMPARFAIT[k];
        const texte = avecPronom(p, radical + term);
        return { phrase: PHRASE_TERMINAISON, affiche: `Dans « ${texte} », la terminaison ?`, reponse: `-${term}`, choix: melanger([`-${term}`, radical, p], rand), donnees: { sorte, texte } };
      }
      const t = tirer(temps, rand);
      const forme = conjugue(v, t, p);
      if (sorte === "infinitif") {
        const texte = avecPronom(p, forme);
        const autres = melanger(VERBES_3E.filter((x) => x.inf !== v.inf && x.inf[0] !== v.inf[0]), rand).slice(0, 2).map((x) => x.inf);
        return { phrase: PHRASE_INFINITIF, affiche: `L'infinitif de « ${texte} » ?`, reponse: v.inf, choix: melanger([v.inf, ...autres], rand), donnees: { sorte, texte } };
      }
      const pieges = melanger(PIEGES_TEMPS[t], rand)
        .map((x) => conjugue(v, x, p))
        .filter((x) => x !== forme);
      const choix = [...new Set([forme, ...pieges])].slice(0, 3).map((x) => avecPronom(p, x));
      if (choix.length < 3) return null;
      const texte = `${REPERE[t]}, ${p} … ${v.suite}. (${v.inf})`;
      return { phrase: PHRASE_CONJUGUE, affiche: texte, reponse: avecPronom(p, forme), choix: melanger(choix, rand), donnees: { sorte, texte } };
    });
  },
  dessin: (q) => <Phrase t={q.donnees.texte} />,
  rendreChoix: (x) => <Mot m={x} />,
  libelle: (x) => x,
  correction: (q) => (q.donnees.sorte === "conjuguer" ? CORRECTION_CONJUGUE : q.donnees.sorte === "infinitif" ? CORRECTION_INFINITIF : CORRECTION_TERMINAISON),
  phrases: () => [PHRASE_CONJUGUE, CORRECTION_CONJUGUE, PHRASE_INFINITIF, CORRECTION_INFINITIF, PHRASE_TERMINAISON, CORRECTION_TERMINAISON],
};

/* =====================================================================
 * Grammaire : forme négative, adverbe, pronom, discours rapporté, classes de mots
 * ===================================================================== */

/** Des phrases coupées en trois : le début (sujet ou apostrophe, vide à l'impératif), le verbe, la suite. */
export const POUR_NEGATION: Array<[string, string, string]> = [
  ["Jean, ", "ferme", "la porte."],
  ["Le chat ", "dort", "sur le canapé."],
  ["Nous ", "aimons", "les épinards."],
  ["Lucie ", "arrive", "en retard."],
  ["Les enfants ", "jouent", "dans la cour."],
  ["Tu ", "écoutes", "la radio ?"],
  ["Il ", "habite", "à Lyon."],
  ["", "mange", "ta soupe !"],
];
/** La phrase à la forme négative, et deux pièges : sans « ne », ou « pas » mal placé. */
export function negative([debutP, verbe, suite]: [string, string, string]): [string, string[]] {
  const ne = voyelle(verbe) ? "n'" : "ne ";
  const ponct = suite.slice(-1);
  const sans = suite.slice(0, -1).trim();
  return [maj(`${debutP}${ne}${verbe} pas ${suite}`), [maj(`${debutP}${verbe} pas ${suite}`), maj(`${debutP}${ne}${verbe} ${sans} pas${ponct === "." ? "." : ` ${ponct}`}`)]];
}
export const phraseAffirmative = ([debutP, verbe, suite]: [string, string, string]) => maj(`${debutP}${verbe} ${suite}`);
export const ADVERBES: Array<[string, string, string[]]> = [
  ["Nous nous amusons bien.", "bien", ["nous", "amusons"]],
  ["La tortue avance lentement.", "lentement", ["tortue", "avance"]],
  ["Il fait très froid.", "très", ["froid", "fait"]],
  ["Demain, nous irons au zoo.", "demain", ["zoo", "irons"]],
  ["Elle chante souvent.", "souvent", ["chante", "elle"]],
  ["Le lapin court vite.", "vite", ["lapin", "court"]],
  ["Parle doucement au bébé.", "doucement", ["bébé", "parle"]],
  ["Je suis assez grand.", "assez", ["grand", "suis"]],
];
export const PRONOMS: Array<[string, string, string[]]> = [
  ["Les enfants de la classe jouent au ballon.", "Ils", ["Elles", "Nous"]],
  ["Léa et Zoé dessinent un château.", "Elles", ["Ils", "Elle"]],
  ["Ma sœur et moi partons en vacances.", "Nous", ["Vous", "Ils"]],
  ["Ton frère et toi lisez une histoire.", "Vous", ["Nous", "Ils"]],
  ["Le chat noir dort au soleil.", "Il", ["Elle", "Ils"]],
  ["La maîtresse explique la leçon.", "Elle", ["Il", "Elles"]],
  ["Paul et Marie vont au marché.", "Ils", ["Elles", "Il"]],
];
export const DISCOURS: Array<[string, string[]]> = [
  ["Le renard demande : « Où est le fromage ? »", ["Le renard cherche le fromage partout.", "Le renard a demandé où était le fromage."]],
  ["« J'ai gagné ! » crie Léo.", ["Léo crie très fort dans la cour.", "Léo a gagné la course."]],
  ["Maman dit : « Range ta chambre. »", ["Maman range la chambre.", "Maman a rangé la chambre hier."]],
  ["« Bonjour, les enfants », dit la maîtresse.", ["La maîtresse salue les enfants.", "Les enfants arrivent à l'école."]],
];
export const CLASSES: Array<[string, string, string, string[]]> = [
  ["Le petit chien aboie.", "petit", "un adjectif", ["un nom", "un verbe"]],
  ["Le petit chien aboie.", "aboie", "un verbe", ["un nom", "un adverbe"]],
  ["Elle marche rapidement.", "rapidement", "un adverbe", ["un adjectif", "un verbe"]],
  ["Elle marche rapidement.", "Elle", "un pronom", ["un nom", "un déterminant"]],
  ["Paris est une grande ville.", "Paris", "un nom propre", ["un nom commun", "un verbe"]],
  ["Paris est une grande ville.", "ville", "un nom commun", ["un nom propre", "un adjectif"]],
  ["Ces fleurs sentent bon.", "Ces", "un déterminant", ["un pronom", "un nom"]],
];
type SorteGram = "negative" | "adverbe" | "pronom" | "discours" | "classe";
export const PHRASES_GRAMMAIRE: Record<SorteGram, string> = {
  negative: "Quelle phrase est la même phrase, mais à la forme négative ?",
  adverbe: "Dans cette phrase, quel mot est un adverbe ?",
  pronom: "Par quel pronom peut-on remplacer le groupe sujet ?",
  discours: "Quelle phrase contient des paroles rapportées entre guillemets ?",
  classe: "Quelle est la classe du mot entre crochets ?",
};
export const CORRECTIONS_GRAMMAIRE: Record<SorteGram, string> = {
  negative: "À la forme négative, le verbe est encadré par « ne » et « pas ».",
  adverbe: "L'adverbe est invariable : il précise le verbe ou l'adjectif, comme bien, très, vite ou lentement.",
  pronom: "Le pronom remplace le groupe sujet : il, elle, ils, elles, nous ou vous.",
  discours: "Les paroles rapportées sont entre guillemets, souvent après deux-points.",
  classe: "Demande-toi ce que fait le mot : un nom nomme, un verbe dit l'action, un adjectif décrit, un adverbe précise.",
};

type DonneesGram = { sorte: SorteGram; texte: string };
export const GRAMMAIRE_CE2: JeuChoixDef<DonneesGram, string> = {
  id: "grammaire-ce2",
  titre: "La phrase et les mots",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteGram[] = couleur === "jaune" ? ["pronom", "negative"] : couleur === "orange" ? ["pronom", "negative", "discours"] : ["negative", "adverbe", "pronom", "discours", "classe"];
    return serie<DonneesGram>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "negative") {
        const ph = tirer(POUR_NEGATION, rand);
        const texte = phraseAffirmative(ph);
        const [rep, pieges] = negative(ph);
        return { phrase: PHRASES_GRAMMAIRE.negative, affiche: texte, reponse: rep, choix: melanger([rep, ...pieges], rand), donnees: { sorte, texte } };
      }
      if (sorte === "adverbe") {
        const [texte, rep, autres] = tirer(ADVERBES, rand);
        return { phrase: PHRASES_GRAMMAIRE.adverbe, affiche: texte, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte } };
      }
      if (sorte === "pronom") {
        const [texte, rep, autres] = tirer(PRONOMS, rand);
        return { phrase: PHRASES_GRAMMAIRE.pronom, affiche: texte, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte } };
      }
      if (sorte === "discours") {
        const [rep, autres] = tirer(DISCOURS, rand);
        return { phrase: PHRASES_GRAMMAIRE.discours, affiche: "Quelle phrase rapporte des paroles ?", reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte: "" } };
      }
      const [ph, mot, rep, autres] = tirer(CLASSES, rand);
      const texte = ph.replace(mot, `[${mot}]`);
      return { phrase: PHRASES_GRAMMAIRE.classe, affiche: texte, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte } };
    });
  },
  dessin: (q) => (q.donnees.texte ? <Phrase t={q.donnees.texte} /> : <div class="consigne-seule" aria-hidden="true" />),
  rendreChoix: (x) => <Mot m={x} />,
  libelle: (x) => x,
  correction: (q) => CORRECTIONS_GRAMMAIRE[q.donnees.sorte],
  phrases: () => [...Object.values(PHRASES_GRAMMAIRE), ...Object.values(CORRECTIONS_GRAMMAIRE)],
};

/* =====================================================================
 * Les accords : pluriels irréguliers, féminins, groupe du nom
 * ===================================================================== */

export const PLURIELS: Array<[string, string, string[]]> = [
  ["un cheval", "des chevaux", ["des chevals", "des chevaus"]],
  ["un journal", "des journaux", ["des journals", "des journeaux"]],
  ["un animal", "des animaux", ["des animals", "des animauxs"]],
  ["un bijou", "des bijoux", ["des bijous", "des bijoues"]],
  ["un genou", "des genoux", ["des genous", "des genouxs"]],
  ["un caillou", "des cailloux", ["des caillous", "des caillouxs"]],
  ["un hibou", "des hiboux", ["des hibous", "des hibouxs"]],
  ["un gâteau", "des gâteaux", ["des gâteaus", "des gâteauxs"]],
  ["un oiseau", "des oiseaux", ["des oiseaus", "des oiseauxs"]],
  ["un jeu", "des jeux", ["des jeus", "des jeuxs"]],
  ["un clou", "des clous", ["des cloux", "des clouxs"]],
  ["un trou", "des trous", ["des troux", "des trouxs"]],
];
export const FEMININS: Array<[string, string, string[]]> = [
  ["un lecteur", "une lectrice", ["une lecteuse", "une lecteure"]],
  ["un acteur", "une actrice", ["une acteuse", "une acteure"]],
  ["un chanteur", "une chanteuse", ["une chantrice", "une chanteure"]],
  ["un boulanger", "une boulangère", ["une boulangeuse", "une boulangerie"]],
  ["joyeux", "joyeuse", ["joyeuxe", "joyeuze"]],
  ["heureux", "heureuse", ["heureuxe", "heureuze"]],
  ["sportif", "sportive", ["sportife", "sportifve"]],
  ["gentil", "gentille", ["gentile", "gentil"]],
  ["ancien", "ancienne", ["anciene", "ancien"]],
  ["cruel", "cruelle", ["cruele", "cruel"]],
];
const NOMS_GN: Array<[string, string, boolean]> = [
  ["chat", "chats", false],
  ["fleur", "fleurs", true],
  ["cheval", "chevaux", false],
  ["maison", "maisons", true],
  ["oiseau", "oiseaux", false],
];
const ADJ_GN: Array<[string, string, string, string]> = [
  ["petit", "petite", "petits", "petites"],
  ["joli", "jolie", "jolis", "jolies"],
  ["noir", "noire", "noirs", "noires"],
  ["grand", "grande", "grands", "grandes"],
];
type SorteAccord = "pluriel" | "feminin" | "groupe";
export const PHRASES_ACCORDS: Record<SorteAccord, string> = {
  pluriel: "Comment écrit-on ce mot au pluriel ?",
  feminin: "Comment écrit-on ce mot au féminin ?",
  groupe: "Quel groupe du nom est bien accordé ?",
};
export const CORRECTIONS_ACCORDS: Record<SorteAccord, string> = {
  pluriel: "Les mots en -al font -aux, ceux en -eau et en -eu prennent un x ; bijou, caillou, chou, genou, hibou, joujou et pou aussi.",
  feminin: "Au féminin, -eur devient souvent -euse ou -rice, -eux devient -euse, -if devient -ive.",
  groupe: "Dans le groupe du nom, le déterminant, le nom et l'adjectif s'accordent ensemble.",
};

type DonneesAccords = { sorte: SorteAccord; texte: string };
export const ACCORDS_CE2: JeuChoixDef<DonneesAccords, string> = {
  id: "accords-ce2",
  titre: "Pluriels et féminins",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteAccord[] = debut(couleur) ? ["pluriel", "groupe"] : ["pluriel", "feminin", "groupe"];
    return serie<DonneesAccords>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "pluriel" || sorte === "feminin") {
        const [texte, rep, autres] = tirer(sorte === "pluriel" ? PLURIELS : FEMININS, rand);
        return { phrase: PHRASES_ACCORDS[sorte], affiche: `${texte} → ?`, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte } };
      }
      const [sg, pl, fem] = tirer(NOMS_GN, rand);
      const adj = tirer(ADJ_GN, rand);
      const bon = `des ${pl} ${fem ? adj[3] : adj[2]}`;
      const pieges = [`des ${pl} ${fem ? adj[1] : adj[0]}`, `des ${sg} ${fem ? adj[3] : adj[2]}`, `des ${pl} ${fem ? adj[2] : adj[3]}`].filter((x) => x !== bon);
      const texte = `des (${sg}) (${adj[0]})`;
      return { phrase: PHRASES_ACCORDS.groupe, affiche: texte, reponse: bon, choix: melanger([bon, ...melanger(pieges, rand).slice(0, 2)], rand), donnees: { sorte, texte } };
    });
  },
  dessin: (q) => <Phrase t={q.donnees.texte} />,
  rendreChoix: (x) => <Mot m={x} />,
  libelle: (x) => x,
  correction: (q) => CORRECTIONS_ACCORDS[q.donnees.sorte],
  phrases: () => [...Object.values(PHRASES_ACCORDS), ...Object.values(CORRECTIONS_ACCORDS)],
};

/* =====================================================================
 * Le vocabulaire : sens propre et figuré, niveaux de langue, dérivés, gradation
 * ===================================================================== */

export const SENS_FIGURE: Array<[string, "au sens propre" | "au sens figuré"]> = [
  ["Une forte pluie inonde la cave.", "au sens propre"],
  ["Le soleil inonde la pièce.", "au sens figuré"],
  ["Le vent souffle sur la plage.", "au sens propre"],
  ["Cette nouvelle m'a soufflé !", "au sens figuré"],
  ["Léo a un cœur d'or.", "au sens figuré"],
  ["Le médecin écoute le cœur de Léo.", "au sens propre"],
  ["Il pleut des cordes.", "au sens figuré"],
  ["Elle attache le bateau avec des cordes.", "au sens propre"],
];
export const NIVEAUX: Array<[string, "familier" | "courant" | "soutenu"]> = [
  ["une bagnole", "familier"],
  ["une voiture", "courant"],
  ["une automobile", "soutenu"],
  ["un bouquin", "familier"],
  ["un livre", "courant"],
  ["un ouvrage", "soutenu"],
  ["bouffer", "familier"],
  ["manger", "courant"],
  ["se restaurer", "soutenu"],
  ["piquer", "familier"],
  ["voler", "courant"],
  ["dérober", "soutenu"],
];
export const DERIVES: Array<[string, string, string[]]> = [
  ["Quel mot est le contraire de « possible » ?", "impossible", ["possiblement", "repossible"]],
  ["Quel mot veut dire « qui peut être lavé » ?", "lavable", ["lavage", "relaver"]],
  ["Quel nom vient du verbe « observer » ?", "une observation", ["observable", "observateur"]],
  ["Quel adjectif vient du verbe « observer » ?", "observable", ["une observation", "observons"]],
  ["Quel mot veut dire « faire à nouveau » ?", "refaire", ["défaire", "faisable"]],
  ["Quel mot est de la même famille que « port » ?", "un aéroport", ["une porte", "un porc"]],
  ["Quel mot veut dire « petite maison » ?", "une maisonnette", ["un maçon", "une maisonnée"]],
];
export const GRADATIONS: Array<[string, string, string[]]> = [
  ["Quel mot est le plus fort ?", "l'épouvante", ["la crainte", "la peur"]],
  ["Quel mot dit le plus chaud ?", "brûlant", ["tiède", "chaud"]],
  ["Quel mot dit le plus fort ?", "crier", ["chuchoter", "parler"]],
  ["Quel mot dit la pluie la plus forte ?", "un déluge", ["une bruine", "une averse"]],
  ["Quel mot dit le plus grand ?", "gigantesque", ["grand", "haut"]],
];
export const GENERIQUES: Array<[string, string, string[]]> = [
  ["pomme, banane, cerise", "des fruits", ["des légumes", "des arbres"]],
  ["marteau, scie, tournevis", "des outils", ["des jouets", "des métaux"]],
  ["moineau, merle, pigeon", "des oiseaux", ["des insectes", "des poissons"]],
  ["tulipe, rose, marguerite", "des fleurs", ["des fruits", "des arbres"]],
  ["violon, piano, flûte", "des instruments de musique", ["des meubles", "des chansons"]],
];
type SorteVoc = "sens" | "niveau" | "derive" | "gradation" | "generique";
export const PHRASES_VOCABULAIRE: Record<SorteVoc, string> = {
  sens: "Dans cette phrase, le mot est-il employé au sens propre ou au sens figuré ?",
  niveau: "Ce mot appartient-il au langage familier, courant, ou soutenu ?",
  derive: "Lis la question et choisis le bon mot.",
  gradation: "Ces mots disent la même idée, plus ou moins fort. Lequel est le plus fort ?",
  generique: "Quel mot désigne toute la famille ?",
};
export const CORRECTIONS_VOCABULAIRE: Record<SorteVoc, string> = {
  sens: "Au sens propre, le mot dit exactement ce qu'il veut dire ; au sens figuré, c'est une image.",
  niveau: "On parle familier avec les copains, courant à l'école, et soutenu dans les livres ou les discours.",
  derive: "Cherche le radical, puis regarde le préfixe au début et le suffixe à la fin.",
  gradation: "Range les mots du plus faible au plus fort : le dernier est le plus fort.",
  generique: "Le mot générique désigne toute la catégorie : une pomme est un fruit.",
};

type DonneesVoc = { sorte: SorteVoc; texte: string };
export const VOCABULAIRE_CE2: JeuChoixDef<DonneesVoc, string> = {
  id: "vocabulaire-ce2",
  titre: "Le sens des mots",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteVoc[] = debut(couleur) ? ["generique", "gradation", "derive"] : fin(couleur) ? ["sens", "niveau", "derive", "gradation", "generique"] : ["sens", "niveau", "derive", "generique"];
    return serie<DonneesVoc>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "sens") {
        const [texte, rep] = tirer(SENS_FIGURE, rand);
        return { phrase: PHRASES_VOCABULAIRE.sens, affiche: "Sens propre, ou sens figuré ?", reponse: rep, choix: ["au sens propre", "au sens figuré"], donnees: { sorte, texte } };
      }
      if (sorte === "niveau") {
        const [texte, rep] = tirer(NIVEAUX, rand);
        return { phrase: PHRASES_VOCABULAIRE.niveau, affiche: "Familier, courant, ou soutenu ?", reponse: rep, choix: ["familier", "courant", "soutenu"], donnees: { sorte, texte } };
      }
      const [texte, rep, autres] = tirer(sorte === "derive" ? DERIVES : sorte === "gradation" ? GRADATIONS : GENERIQUES, rand);
      const montre = sorte === "gradation" ? [rep, ...autres].sort((a, b) => a.localeCompare(b)).join(", ") : texte;
      return { phrase: PHRASES_VOCABULAIRE[sorte], affiche: sorte === "generique" ? "Quel mot désigne toute la famille ?" : texte, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, texte: sorte === "derive" ? "" : montre } };
    });
  },
  dessin: (q) => (q.donnees.texte ? <Phrase t={maj(q.donnees.texte)} /> : <div class="consigne-seule" aria-hidden="true" />),
  rendreChoix: (x) => <Mot m={x} />,
  libelle: (x) => x,
  correction: (q) => CORRECTIONS_VOCABULAIRE[q.donnees.sorte],
  phrases: () => [...Object.values(PHRASES_VOCABULAIRE), ...Object.values(CORRECTIONS_VOCABULAIRE)],
};
