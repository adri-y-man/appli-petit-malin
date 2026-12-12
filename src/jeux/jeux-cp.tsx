import { sansCoupure } from "../ui/CadreJeu";
import { entre, melanger, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";
import { INVARIABLES, textesCE1 } from "./jeux-ce1-langue";

const tirer = <T,>(t: T[], rand: Rand) => t[Math.floor(rand() * t.length)];

/* ---------- La dictée du renard (CP, écriture) ---------- */
// Le renard dit un mot ; l'enfant choisit la bonne orthographe. Mots à lettre
// muette finale (repère officiel : « mots dictés avec lettres muettes, fin P2 »).

// Les leurres ne sont jamais de vrais mots (pas de « laid » pour « lait ») : le
// mot est dit seul, sans phrase pour lever l'ambiguïté.
const DICTEE: Array<[string, string[], "orange" | "noire"]> = [
  ["chat", ["cha", "chate"], "orange"], ["lit", ["li", "lite"], "orange"], ["loup", ["lou", "lout"], "orange"], ["rat", ["ra", "rah"], "orange"],
  ["lait", ["lai", "lè"], "orange"], ["dent", ["dan", "dant"], "orange"], ["bras", ["bra", "brat"], "orange"], ["gros", ["gro", "grot"], "orange"],
  ["petit", ["peti", "petie"], "orange"], ["robot", ["robo", "robos"], "orange"],
  // Ceinture noire : mots plus longs, lettres muettes moins attendues.
  ["sirop", ["siro", "sirot"], "noire"], ["tapis", ["tapi", "tapit"], "noire"], ["souris", ["souri", "sourie"], "noire"], ["salut", ["salu", "salus"], "noire"],
  ["chaud", ["chau", "chot"], "noire"], ["escargot", ["escargo", "escargos"], "noire"], ["renard", ["renar", "renart"], "noire"],
  ["chocolat", ["chocola", "chocolas"], "noire"], ["éléphant", ["éléphan", "éléphans"], "noire"], ["bavard", ["bavar", "bavart"], "noire"],
];
export const phraseDictee = (mot: string) => `Écoute : ${mot}. Touche le mot bien écrit.`;

export const DICTEE_DU_RENARD: JeuChoixDef<null, string> = {
  id: "dictee-du-renard",
  ecoute: true,
  titre: "La dictée du renard",
  texte: true,
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    // Au CE1, les mots invariables : les dix premiers d'abord, puis tous.
    const banque =
      classe === "CE1" || classe === "CE2"
        ? INVARIABLES.slice(0, couleur === "noire" || couleur === "rouge" ? undefined : 10).map(([m, l]) => [m, l, "noire"] as [string, string[], "noire"])
        : DICTEE.filter(([, , niveau]) => (couleur === "noire" || couleur === "rouge" ? niveau === "noire" : niveau === "orange"));
    return Array.from({ length: n }, () => banque[Math.floor(rand() * banque.length)]).map(([mot, leurres]) => ({
      phrase: phraseDictee(mot),
      affiche: "Écoute le mot et touche celui qui est bien écrit.",
      reponse: mot,
      choix: melanger([mot, ...leurres], rand),
      donnees: null,
    }));
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  correction: (q) => `Presque ! ${q.reponse} s'écrit comme ça.`,
  phrases: () => [...DICTEE.map(([m]) => m), ...INVARIABLES.map(([m]) => m)].flatMap((m) => [phraseDictee(m), `Presque ! ${m} s'écrit comme ça.`]),
};

/* ---------- Remets la phrase (CP, écriture) ---------- */
// Quelle phrase est bien écrite ? Majuscule, point, ordre des mots.

const PHRASES: string[] = [
  "Le chat dort sur le lit.", "Lou mange une pomme.", "Le renard court vite.", "Papa lit une histoire.", "Mon vélo est rouge.",
  "La poule a pondu un œuf.", "Il pleut dans le jardin.", "Sam joue avec son ami.", "Le loup a faim.", "Inès range sa chambre.",
  "Le bébé rit.", "Le robot marche tout seul.", "Ma sœur aime la musique.", "Le soleil brille.",
];
/** Ceinture bleue : phrases qui demandent ou qui s'exclament. */
const PHRASES_BLEUE: string[] = [
  "Où est mon chat ?", "Quelle belle journée !", "Tu viens jouer avec moi ?", "Attention, le loup arrive !", "Qui a mangé la tarte ?",
  "Comme ce gâteau est bon !", "Est-ce que tu as faim ?", "Bravo, tu as gagné !", "Pourquoi le ciel est bleu ?", "Vite, le bus part !",
];

/** Deux versions fautives : sans majuscule, sans point, ou deux mots inversés. */
export function fautes(p: string, rand: Rand): string[] {
  const fin = p.match(/ ?[.?!]$/)![0];
  const corps = p.slice(0, -fin.length);
  const sansMaj = p[0].toLowerCase() + p.slice(1);
  // Mauvaise ponctuation : un point à la place de « ? » ou « ! », ou l'inverse.
  const autrePonctuation = fin.trim() === "." ? corps + " ?" : corps + ".";
  const sansPoint = fin.trim() === "." ? corps : autrePonctuation;
  const mots = corps.split(" ");
  const i = entre(rand, 1, mots.length - 2);
  const inv = [...mots];
  [inv[i], inv[i + 1]] = [inv[i + 1], inv[i]];
  const inverse = inv.join(" ") + fin;
  return melanger([sansMaj, sansPoint, inverse].filter((x) => x !== p), rand).slice(0, 2);
}
export const PHRASE_REMETS = "Quelle phrase est bien écrite ?";

export const REMETS_LA_PHRASE: JeuChoixDef<null, string> = {
  id: "remets-la-phrase",
  titre: "Remets la phrase",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const banque = couleur === "bleue" || couleur === "noire" || couleur === "rouge" ? PHRASES_BLEUE : PHRASES;
      const p = banque[Math.floor(rand() * banque.length)];
      return { phrase: PHRASE_REMETS, reponse: p, choix: melanger([p, ...fautes(p, rand)], rand), donnees: null };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  correction: () => "Presque ! Regarde la majuscule, la ponctuation et l'ordre des mots.",
  phrases: () => [PHRASE_REMETS, "Presque ! Regarde la majuscule, la ponctuation et l'ordre des mots."],
};

/* ---------- Trouve le bon article (CP, écriture) ---------- */
// Masculin, féminin, singulier, pluriel : le, la, les, un, une, des.

const NOMS: Array<[string, "m" | "f", boolean]> = [
  ["chat", "m", false], ["poule", "f", false], ["lapins", "m", true], ["fleurs", "f", true], ["vélo", "m", false], ["maison", "f", false],
  ["ballons", "m", true], ["pommes", "f", true], ["jardin", "m", false], ["voiture", "f", false], ["moutons", "m", true], ["étoiles", "f", true],
  ["robot", "m", false], ["tomate", "f", false], ["camions", "m", true], ["fraises", "f", true],
];
const ARTICLE = (g: "m" | "f", pl: boolean, defini: boolean) => (pl ? (defini ? "les" : "des") : defini ? (g === "m" ? "le" : "la") : g === "m" ? "un" : "une");
const elider = (art: string, nom: string) => ((art === "le" || art === "la") && /^[aeiouyéh]/.test(nom) ? "l'" : art);
export const PHRASE_ARTICLE = "Quel petit mot va devant ?";

export const TROUVE_LE_BON_ARTICLE: JeuChoixDef<{ nom: string }, string> = {
  id: "trouve-le-bon-article",
  titre: "Trouve le bon article",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const [nom, g, pl] = tirer(NOMS, rand);
      const defini = rand() < 0.5;
      const reponse = elider(ARTICLE(g, pl, defini), nom);
      // Leurres : l'autre genre et l'autre nombre, dans la même famille d'articles.
      const autres = [elider(ARTICLE(g === "m" ? "f" : "m", pl, defini), nom), elider(ARTICLE(g, !pl, defini), nom), elider(ARTICLE(g === "m" ? "f" : "m", !pl, defini), nom)];
      // « l'étoile / les étoiles » : si l'élision réduit les choix, on complète avec l'autre famille d'articles.
      const secours = [ARTICLE(g, pl, !defini), ARTICLE(g === "m" ? "f" : "m", pl, !defini)];
      const choix = [reponse, ...[...new Set([...autres, ...secours])].filter((x) => x !== reponse)].slice(0, 3);
      return { phrase: PHRASE_ARTICLE, reponse, choix: melanger(choix, rand), donnees: { nom } };
    }),
  dessin: (q) => (
    <div class="mot-flash">
      <span class="trou-mot" />
      <span>&nbsp;{q.donnees.nom}</span>
    </div>
  ),
  correction: () => "Presque ! Regarde si le mot est au pluriel.",
  phrases: () => [PHRASE_ARTICLE, "Presque ! Regarde si le mot est au pluriel."],
};

/* ---------- Conjugue (CP, écriture) ---------- */
// Être et avoir au présent.

const ETRE: Record<string, string> = { je: "suis", tu: "es", il: "est", elle: "est", nous: "sommes", vous: "êtes", ils: "sont", elles: "sont" };
const AVOIR: Record<string, string> = { "j'": "ai", tu: "as", il: "a", elle: "a", nous: "avons", vous: "avez", ils: "ont", elles: "ont" };
const SUITES = { etre: ["au jardin", "à l'école", "en vacances", "à la maison"], avoir: ["un chat", "faim", "un vélo", "sommeil"] };
export const PHRASE_CONJUGUE = "Choisis le bon verbe.";

export const CONJUGUE: JeuChoixDef<{ sujet: string; suite: string }, string> = {
  id: "conjugue",
  titre: "Conjugue",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const verbe = rand() < 0.5 ? ETRE : AVOIR;
      const sujet = tirer(Object.keys(verbe), rand);
      const reponse = verbe[sujet];
      const autres = melanger([...new Set(Object.values(verbe))].filter((x) => x !== reponse), rand).slice(0, 2);
      const suite = tirer(verbe === ETRE ? SUITES.etre : SUITES.avoir, rand);
      return { phrase: PHRASE_CONJUGUE, reponse, choix: melanger([reponse, ...autres], rand), donnees: { sujet: sujet === "je" || sujet === "j'" ? (sujet === "j'" ? "J'" : "Je") : sujet[0].toUpperCase() + sujet.slice(1), suite } };
    }),
  dessin: (q) => (
    <div class="mot-flash phrase">
      <span>{q.donnees.sujet}</span>
      {!q.donnees.sujet.endsWith("'") && <span>&nbsp;</span>}
      <span class="trou-mot" />
      <span>&nbsp;{q.donnees.suite}.</span>
    </div>
  ),
  correction: () => "Presque ! Regarde bien le sujet du verbe.",
  phrases: () => [PHRASE_CONJUGUE, "Presque ! Regarde bien le sujet du verbe."],
};

/* ---------- Lis et comprends (CP, lecture) ---------- */
// Un petit texte à lire seul (le renard ne le lit pas : c'est l'enfant qui lit),
// puis une question.

const TEXTES: Array<{ texte: string; question: string; reponse: string; leurres: string[] }> = [
  { texte: "Le chat de Lou dort sur le lit. Il est tout gris.", question: "De quelle couleur est le chat ?", reponse: "gris", leurres: ["noir", "roux"] },
  { texte: "Sam a perdu son ballon. Il le cherche dans le jardin.", question: "Que cherche Sam ?", reponse: "son ballon", leurres: ["son vélo", "son chat"] },
  { texte: "Ce matin, Inès mange une tartine et boit du lait.", question: "Que boit Inès ?", reponse: "du lait", leurres: ["du jus", "de l'eau"] },
  { texte: "Le renard a faim. Il va voir la poule, mais elle s'envole.", question: "Qui a faim ?", reponse: "le renard", leurres: ["la poule", "le loup"] },
  { texte: "Noé met son bonnet, car il fait très froid dehors.", question: "Pourquoi Noé met-il son bonnet ?", reponse: "il fait froid", leurres: ["il pleut", "il fait chaud"] },
  { texte: "Jade plante une graine. Elle l'arrose tous les jours.", question: "Que fait Jade tous les jours ?", reponse: "elle l'arrose", leurres: ["elle la plante", "elle la cueille"] },
  { texte: "Le petit lapin court vite. Le loup ne peut pas l'attraper.", question: "Qui court vite ?", reponse: "le lapin", leurres: ["le loup", "le renard"] },
  { texte: "Papa prépare une soupe de carottes pour le dîner.", question: "Quand mange-t-on la soupe ?", reponse: "au dîner", leurres: ["au goûter", "au petit déjeuner"] },
  { texte: "Léo a trois billes rouges et une bille bleue.", question: "Combien de billes rouges a Léo ?", reponse: "trois", leurres: ["une", "quatre"] },
  { texte: "La maîtresse lit une histoire. Les enfants écoutent sans bruit.", question: "Que font les enfants ?", reponse: "ils écoutent", leurres: ["ils lisent", "ils chantent"] },
];
/** Ceintures noire et rouge : des textes d'une dizaine de lignes, et des questions qui demandent de réfléchir. */
const TEXTES_LONGS: typeof TEXTES = [
  {
    texte: "Ce matin, Lou se réveille tôt. Dehors, tout est blanc : il a neigé pendant la nuit ! Elle met vite son bonnet, ses gants et ses bottes. Dans le jardin, elle fait un bonhomme de neige avec son frère. Ils lui donnent une carotte pour le nez et deux cailloux pour les yeux. À midi, le soleil revient et le bonhomme commence à fondre.",
    question: "Pourquoi le bonhomme commence-t-il à fondre ?",
    reponse: "le soleil revient",
    leurres: ["il pleut", "Lou le casse"],
  },
  {
    texte: "Le renard veut traverser la rivière. L'eau est froide et il ne sait pas nager. Il voit un vieux tronc d'arbre couché d'une rive à l'autre. Doucement, il pose une patte, puis une autre. Le tronc bouge un peu, mais il tient bon. Arrivé de l'autre côté, le renard saute de joie : il a enfin trouvé le chemin de la forêt.",
    question: "Comment le renard traverse-t-il la rivière ?",
    reponse: "sur un tronc",
    leurres: ["à la nage", "en bateau"],
  },
  {
    texte: "Pour l'anniversaire de Noé, maman prépare un gâteau au chocolat. Inès aide à casser les œufs. Sam verse la farine, mais il en met partout sur la table ! Tout le monde rit. Le gâteau cuit pendant une demi-heure. Quand Noé souffle ses six bougies, il fait un vœu en secret.",
    question: "Quel âge a Noé ?",
    reponse: "six ans",
    leurres: ["cinq ans", "sept ans"],
  },
  {
    texte: "Jade a un petit chien qui s'appelle Biscuit. Chaque soir, elle le promène dans le parc. Ce soir, Biscuit tire très fort sur sa laisse : il a vu un écureuil ! L'écureuil grimpe vite en haut d'un arbre. Biscuit aboie, aboie, puis il s'assoit, tout triste. Jade lui donne une caresse et ils rentrent à la maison.",
    question: "Pourquoi Biscuit est-il triste ?",
    reponse: "l'écureuil s'est sauvé",
    leurres: ["il a faim", "il a perdu sa laisse"],
  },
  {
    texte: "Léo prépare son cartable pour l'école. Il range sa trousse, son cahier rouge et son livre de lecture. Il oublie sa gourde sur la table de la cuisine. À la récréation, il a très soif. Heureusement, son ami Sam partage la sienne avec lui. Demain, Léo vérifiera bien son cartable avant de partir.",
    question: "Qu'a oublié Léo ?",
    reponse: "sa gourde",
    leurres: ["sa trousse", "son cahier"],
  },
  {
    texte: "Dans la ferme de Papi, il y a trois vaches, deux cochons et beaucoup de poules. Chaque matin, Inès ramasse les œufs dans le poulailler. Aujourd'hui, elle en trouve douze. Elle les pose doucement dans un panier. En revenant, elle trébuche sur une pierre, mais elle tient bien le panier : aucun œuf n'est cassé.",
    question: "Combien d'œufs sont cassés ?",
    reponse: "aucun",
    leurres: ["un", "douze"],
  },
];
export const PHRASE_LIS = "Lis l'histoire, puis réponds à la question.";

export const LIS_ET_COMPRENDS: JeuChoixDef<{ texte: string; question: string }, string> = {
  id: "lis-et-comprends",
  titre: "Lis et comprends",
  texte: true,
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const b = melanger(classe === "CE1" || classe === "CE2" ? textesCE1(couleur) : couleur === "noire" || couleur === "rouge" ? TEXTES_LONGS : TEXTES, rand);
    return Array.from({ length: n }, (_, k) => {
      const t = b[k % b.length];
      return { phrase: PHRASE_LIS, reponse: t.reponse, choix: melanger([t.reponse, ...t.leurres], rand), donnees: { texte: t.texte, question: t.question } };
    });
  },
  dessin: (q) => (
    <div class="lecture">
      <p class="texte-lu">{q.donnees.texte}</p>
      <p class="question-lue">{sansCoupure(q.donnees.question)}</p>
    </div>
  ),
  correction: () => "Presque ! Relis bien l'histoire.",
  phrases: () => [PHRASE_LIS, "Presque ! Relis bien l'histoire."],
};

/* ---------- Quelle heure est-il ? (CP, nombres et mesures) ---------- */
// Lire les heures entières sur une horloge à aiguilles.

export const PHRASE_HEURE = "Quelle heure est-il ?";

/** CE1 : les demi-heures (ceinture verte), puis les quarts d'heure (noire et rouge). */
export const minutesCE1 = (couleur: string): number[] => (couleur === "noire" || couleur === "rouge" ? [0, 15, 30, 45] : couleur === "verte" || couleur === "bleue" ? [0, 30, 30] : [0]);
export const ecrireHeure = (h: number, m: number) => (m ? `${h} h ${m}` : `${h} h`);
export function correctionHeure(h: number, m: number): string {
  const heures = `${h} heure${h > 1 ? "s" : ""}`;
  if (m === 30) return `Presque ! Il est ${heures} et demie.`;
  if (m === 15) return `Presque ! Il est ${heures} et quart.`;
  if (m === 45) return `Presque ! Il est ${heures} 45.`;
  return `Presque ! Il est ${heures}.`;
}

export const PHRASE_APRES_MIDI = "C'est l'après-midi. Quelle heure est-il ?";

/**
 * CE1 (programme) : « sachant qu'on parle d'un instant de l'après-midi, l'élève sait
 * lire sur une horloge à aiguilles qu'il est 14 heures et 15 minutes ». Ceintures
 * noire et rouge, une fois sur trois. Piège : répondre l'heure du matin (2 h 15).
 */
function versApresMidi(q: QuestionChoix<DonneesHeure, string>, rand: Rand): QuestionChoix<DonneesHeure, string> {
  const { heure: h, minutes: m = 0 } = q.donnees;
  if (h === 12) return q;
  const reponse = ecrireHeure(h + 12, m);
  const voisine = ecrireHeure(m ? ((h % 12) + 1) + 12 : h + 11, m);
  return { phrase: PHRASE_APRES_MIDI, reponse, choix: melanger([reponse, ecrireHeure(h, m), voisine], rand), donnees: { heure: h, minutes: m || undefined, apresMidi: true } };
}

type DonneesHeure = { heure: number; minutes?: number; apresMidi?: boolean };

export const QUELLE_HEURE: JeuChoixDef<DonneesHeure, string> = {
  id: "quelle-heure",
  titre: "Quelle heure est-il ?",
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<DonneesHeure, string>[] = [];
    const minutes = classe === "CE1" || classe === "CE2" ? minutesCE1(couleur) : [0];
    const apresMidi = (classe === "CE1" || classe === "CE2") && (couleur === "noire" || couleur === "rouge");
    while (res.length < n) {
      const avant = res.length;
      const m = minutes[Math.floor(rand() * minutes.length)];
      if (m) {
        // Pièges : la petite aiguille a avancé vers l'heure suivante (3 h 30 lu « 4 h 30 »),
        // ou les minutes confondues (et quart, et demie, 45).
        const h = entre(rand, 1, 12);
        const suivante = (h % 12) + 1;
        const autresMinutes = [15, 30, 45].filter((x) => x !== m && minutes.includes(x));
        const leurres = [ecrireHeure(suivante, m), autresMinutes.length ? ecrireHeure(h, autresMinutes[Math.floor(rand() * autresMinutes.length)]) : ecrireHeure(h, 0)];
        res.push({ phrase: PHRASE_HEURE, reponse: ecrireHeure(h, m), choix: melanger([ecrireHeure(h, m), ...leurres], rand), donnees: { heure: h, minutes: m } });
        if (apresMidi && rand() < 0.35) res[res.length - 1] = versApresMidi(res[res.length - 1], rand);
        continue;
      }
      const h = entre(rand, 1, 12);
      // Piège classique : confondre les deux aiguilles (3 h et 12 h 15 se ressemblent) ; ici, heure voisine et heure « en miroir ».
      const miroir = ((12 - h) % 12) || 12;
      const voisine = (h % 12) + 1;
      const autres = [...new Set([miroir, voisine, ((h + 5) % 12) + 1])].filter((x) => x !== h).slice(0, 2);
      res.push({ phrase: PHRASE_HEURE, reponse: `${h} h`, choix: melanger([h, ...autres].map((x) => `${x} h`), rand), donnees: { heure: h } });
      if (apresMidi && res.length > avant && rand() < 0.35) res[res.length - 1] = versApresMidi(res[res.length - 1], rand);
    }
    return res;
  },
  dessin: (q) => (
    <div class="horloge-moment">
      <Horloge heure={q.donnees.heure} minutes={q.donnees.minutes ?? 0} />
      {q.donnees.apresMidi && <span class="moment-journee">l'après-midi</span>}
    </div>
  ),
  correction: (q) => correctionHeure(q.donnees.heure + (q.donnees.apresMidi ? 12 : 0), q.donnees.minutes ?? 0),
  phrases: () => [PHRASE_HEURE, PHRASE_APRES_MIDI, ...Array.from({ length: 23 }, (_, k) => [0, 15, 30, 45].map((m) => correctionHeure(k + 1, m))).flat()],
};

function Horloge({ heure, minutes = 0 }: { heure: number; minutes?: number }) {
  // La petite aiguille avance avec les minutes (à 3 h 30, elle est entre le 3 et le 4).
  const a = (((heure % 12) + minutes / 60) / 12) * 2 * Math.PI;
  const am = (minutes / 60) * 2 * Math.PI;
  return (
    <svg viewBox="0 0 120 120" width="170" height="170" role="img" aria-label="Une horloge">
      <circle cx="60" cy="60" r="54" fill="#fff" stroke="#1f2a3c" stroke-width="4" />
      {Array.from({ length: 60 }, (_, k) => (
        <line key={`t${k}`} x1={60 + 50 * Math.sin((k / 60) * 2 * Math.PI)} y1={60 - 50 * Math.cos((k / 60) * 2 * Math.PI)} x2={60 + (k % 5 ? 47.5 : 45.5) * Math.sin((k / 60) * 2 * Math.PI)} y2={60 - (k % 5 ? 47.5 : 45.5) * Math.cos((k / 60) * 2 * Math.PI)} stroke="#1f2a3c" stroke-width={k % 5 ? 0.8 : 1.6} />
      ))}
      <line x1="60" y1="60" x2={60 + 33 * Math.sin(am)} y2={60 - 33 * Math.cos(am)} stroke="#4a8be8" stroke-width="3.5" stroke-linecap="round" />
      <line x1="60" y1="60" x2={60 + 22 * Math.sin(a)} y2={60 - 22 * Math.cos(a)} stroke="#e0453a" stroke-width="5.5" stroke-linecap="round" />
      <circle cx="60" cy="60" r="4" fill="#1f2a3c" />
      {Array.from({ length: 12 }, (_, k) => {
        const t = ((k + 1) / 12) * 2 * Math.PI;
        return (
          <text key={k} x={60 + 38.5 * Math.sin(t)} y={60 - 38.5 * Math.cos(t) + 4.5} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="13" fill="#1f2a3c">
            {k + 1}
          </text>
        );
      })}
    </svg>
  );
}
