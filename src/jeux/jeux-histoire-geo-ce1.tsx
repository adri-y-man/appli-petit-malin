import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { CONTINENTS_SVG, LIEUX, PARALLELES, SPHERE } from "../ui/planisphere";
import { CONTINENTS, CORRECTION_PEUPLEMENT, PHRASE_PEUPLEMENT, Planisphere, type Continent } from "./jeux-histoire-geo";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Histoire-géographie au CE1 (programme du cycle 2, 2026).
// Histoire : du passé proche au passé lointain (années, décennies, siècles,
// millénaires), les grandes périodes et quelques figures, les traces du passé.
// Géographie : « Où vivent les êtres humains ? » — la Terre est peuplée (grandes
// villes, ville et village), puis les lieux de vie (zones climatiques, végétation,
// relief, fleuves et rivières, et les repères du planisphère).

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const T = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };
type Lieu = keyof typeof LIEUX;

function serie<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R>) {
  const res: QuestionChoix<D, R>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 50) {
    const q = faire();
    if (!q.phrase) continue;
    if (res.length && res[res.length - 1].phrase === q.phrase && res[res.length - 1].reponse === q.reponse) continue;
    res.push(q);
  }
  return res;
}

const Dessin = ({ id, classe = "objet" }: { id: DessinSciences; classe?: string }) => (
  <svg class={classe} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(id) }} />
);
const Carte = ({ id, nom }: { id: DessinSciences; nom: string }) => (
  <span class="categorie">
    <Dessin id={id} classe="" />
    <span class="categorie-nom">{nom}</span>
  </span>
);
const Mot = ({ m }: { m: string }) => <span class="mot-choix">{m}</span>;
const consigneSeule = () => <div class="consigne-seule" aria-hidden="true" />;
type QR = [string, string, string[], string];
const questionQR = <S extends string>(liste: QR[], sorte: S, rand: Rand) => {
  const i = Math.floor(rand() * liste.length);
  return { phrase: liste[i][0], reponse: liste[i][1], choix: melanger([liste[i][1], ...liste[i][2]], rand), donnees: { sorte, i } };
};

/* =====================================================================
 * Du passé proche au passé lointain
 * ===================================================================== */

type Passe = "proche" | "lointain";
export const PASSES: Array<[string, Passe]> = [
  ["« Il y a dix jours, j'ai perdu une dent. »", "proche"],
  ["« L'année dernière, j'étais au CP. »", "proche"],
  ["« Hier, il a plu toute la journée. »", "proche"],
  ["« Il y a deux ans, ma petite sœur est née. »", "proche"],
  ["« Il y a mille ans, on construisait des châteaux forts. »", "lointain"],
  ["« Il y a cent ans, il n'y avait pas de télévision. »", "lointain"],
  ["« Il y a très, très longtemps, des mammouths vivaient en France. »", "lointain"],
  ["« Autrefois, les rois gouvernaient la France. »", "lointain"],
];
export const phrasePasse = (p: string) => `${p} Est-ce le passé proche, ou le passé lointain ?`;
const CORRECTION_PASSE: Record<Passe, string> = {
  proche: "C'est le passé proche : il n'y a pas longtemps, pendant ta vie.",
  lointain: "C'est le passé lointain : il y a très longtemps, bien avant ta naissance.",
};
export const UNITES: QR[] = [
  ["Une décennie, c'est combien d'années ?", "10 ans", ["100 ans", "1 000 ans"], "Une décennie, c'est dix ans."],
  ["Un siècle, c'est combien d'années ?", "100 ans", ["10 ans", "1 000 ans"], "Un siècle, c'est cent ans."],
  ["Un millénaire, c'est combien d'années ?", "1 000 ans", ["100 ans", "10 ans"], "Un millénaire, c'est mille ans."],
  ["Que veut dire « autrefois » ?", "il y a longtemps", ["demain", "en ce moment"], "Autrefois, cela veut dire il y a longtemps."],
];
/** Trois moments du passé, du plus proche au plus lointain. */
export const ECHELLES: string[][] = [
  ["il y a dix jours", "il y a dix ans", "il y a cent ans"],
  ["hier", "l'année dernière", "il y a mille ans"],
  ["il y a une semaine", "il y a un an", "il y a un siècle"],
  ["il y a une décennie", "il y a un siècle", "il y a un millénaire"],
];
export const PHRASE_PLUS_LOIN = "Lequel est le plus loin dans le passé ?";
export const PHRASE_PLUS_PRES = "Lequel est le plus près d'aujourd'hui ?";
export const correctionEchelle = (rep: string, loin: boolean) => `${rep.charAt(0).toUpperCase() + rep.slice(1)} : c'est le plus ${loin ? "loin dans le passé" : "près d'aujourd'hui"}.`;

/** La flèche du temps, avec aujourd'hui à droite et un point près ou loin dans le passé. */
function FlechePasse({ p }: { p: Passe }) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M4 20h50" stroke="#1f2a3c" stroke-width="3" stroke-linecap="round" />
      <path d="M52 13l9 7-9 7z" fill="#1f2a3c" />
      <circle cx="50" cy="20" r="4" fill="#3f7fe0" {...T} />
      <circle cx={p === "proche" ? 38 : 10} cy="20" r="7" fill="#e0453a" {...T} />
    </svg>
  );
}

type DonneesPasse = { sorte: "passe" | "unite" | "echelle"; i?: number; loin?: boolean };
export const HG_PASSE: JeuChoixDef<DonneesPasse, string> = {
  id: "histoire-geo-passe",
  titre: "Passé proche, passé lointain",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesPasse["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["passe", "unite"] : ["passe", "unite", "echelle", "echelle"];
    return serie<DonneesPasse, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "passe") {
        const i = Math.floor(rand() * PASSES.length);
        return { phrase: phrasePasse(PASSES[i][0]), affiche: PASSES[i][0], reponse: PASSES[i][1], choix: ["proche", "lointain"], donnees: { sorte, i } };
      }
      if (sorte === "unite") return questionQR(UNITES, sorte, rand);
      const i = Math.floor(rand() * ECHELLES.length);
      const loin = rand() < 0.6;
      const rep = loin ? ECHELLES[i][2] : ECHELLES[i][0];
      return { phrase: loin ? PHRASE_PLUS_LOIN : PHRASE_PLUS_PRES, reponse: rep, choix: melanger(ECHELLES[i], rand), donnees: { sorte, i, loin } };
    });
  },
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) =>
    q.donnees.sorte === "passe" ? (
      <span class="categorie">
        <FlechePasse p={x as Passe} />
        <span class="categorie-nom">passé {x}</span>
      </span>
    ) : (
      <Mot m={x} />
    ),
  libelle: (x) => (x === "proche" || x === "lointain" ? `passé ${x}` : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "passe") return CORRECTION_PASSE[q.reponse as Passe];
    if (d.sorte === "unite") return UNITES[d.i!][3];
    return correctionEchelle(q.reponse, d.loin!);
  },
  phrases: () => [
    ...PASSES.map(([p]) => phrasePasse(p)),
    ...Object.values(CORRECTION_PASSE),
    ...UNITES.flatMap(([p, , , c]) => [p, c]),
    PHRASE_PLUS_LOIN,
    PHRASE_PLUS_PRES,
    ...ECHELLES.flatMap((e) => [correctionEchelle(e[2], true), correctionEchelle(e[0], false)]),
  ],
};

/* =====================================================================
 * Les grandes périodes de l'histoire
 * ===================================================================== */

export type Periode = "prehistoire" | "antiquite" | "moyen-age" | "temps-modernes" | "contemporaine";
export const PERIODES: Periode[] = ["prehistoire", "antiquite", "moyen-age", "temps-modernes", "contemporaine"];
export const NOM_PERIODE: Record<Periode, string> = {
  prehistoire: "la Préhistoire",
  antiquite: "l'Antiquité",
  "moyen-age": "le Moyen Âge",
  "temps-modernes": "les Temps modernes",
  contemporaine: "l'époque contemporaine",
};
const PENDANT: Record<Periode, string> = {
  prehistoire: "pendant la Préhistoire",
  antiquite: "pendant l'Antiquité",
  "moyen-age": "au Moyen Âge",
  "temps-modernes": "pendant les Temps modernes",
  contemporaine: "à l'époque contemporaine",
};
/** Le nom court, pour la frise et les cartes-réponses. */
const COURT: Record<Periode, string> = { prehistoire: "Préhistoire", antiquite: "Antiquité", "moyen-age": "Moyen Âge", "temps-modernes": "Temps modernes", contemporaine: "Époque contemporaine" };
/** Sur les cartes-réponses, étroites : « contemporaine » se coupe proprement. */
const SUR_CARTE: Record<Periode, string> = { ...COURT, contemporaine: "Époque contem\u00adporaine" };
const ICONE_PERIODE: Record<Periode, DessinSciences> = { prehistoire: "mammouth", antiquite: "temple", "moyen-age": "heaume", "temps-modernes": "caravelle", contemporaine: "avion" };
const COULEUR_PERIODE: Record<Periode, string> = { prehistoire: "#c9a05a", antiquite: "#e8b84a", "moyen-age": "#8fbf6a", "temps-modernes": "#6fb3ee", contemporaine: "#c3a5f0" };
/** Les dates qui séparent les périodes, par convention en Europe. */
const DATES = ["3000 av. J.-C.", "476", "1492", "1789"];

/** La frise des cinq grandes périodes, de haut (la plus ancienne) en bas (aujourd'hui). */
export function Frise({ dates = true }: { dates?: boolean }) {
  const h = 62;
  return (
    <svg class="frise" viewBox="0 0 360 330" aria-hidden="true">
      <path d="M22 8v306" stroke="#1f2a3c" stroke-width="3" stroke-linecap="round" />
      <path d="M15 310l7 14 7-14z" fill="#1f2a3c" />
      {PERIODES.map((p, i) => (
        <g key={p}>
          <rect x="40" y={6 + i * h} width="252" height={h - 6} rx="12" fill={COULEUR_PERIODE[p]} {...T} />
          <svg x="44" y={6 + i * h + 2} width="52" height="52" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(ICONE_PERIODE[p]) }} />
          <text x="104" y={6 + i * h + h / 2 + 3} font-size="16" font-weight="800" fill="#1f2a3c">
            {COURT[p]}
          </text>
        </g>
      ))}
      {dates &&
        DATES.map((d, i) => (
          <text key={d} x="298" y={6 + (i + 1) * h + 1} font-size="13" font-weight="700" fill="#1f2a3c">
            {d}
          </text>
        ))}
    </svg>
  );
}

export const FIGURES: Array<[string, Periode, string]> = [
  ["À quelle période ont vécu les artistes qui ont peint la grotte de Lascaux ?", "prehistoire", "Les artistes de la grotte de Lascaux ont vécu pendant la Préhistoire."],
  ["À quelle période a vécu Cléopâtre, la reine d'Égypte ?", "antiquite", "Cléopâtre a vécu pendant l'Antiquité."],
  ["À quelle période a vécu Jules César, le général romain ?", "antiquite", "Jules César a vécu pendant l'Antiquité."],
  ["À quelle période a vécu Vercingétorix, le chef gaulois ?", "antiquite", "Vercingétorix a vécu pendant l'Antiquité."],
  ["À quelle période a vécu l'empereur Charlemagne ?", "moyen-age", "Charlemagne a vécu au Moyen Âge."],
  ["À quelle période a vécu Jeanne d'Arc ?", "moyen-age", "Jeanne d'Arc a vécu au Moyen Âge."],
  ["À quelle période a vécu Christophe Colomb, le navigateur ?", "temps-modernes", "Christophe Colomb a vécu pendant les Temps modernes."],
  ["À quelle période a vécu Louis XIV, le roi qui a fait construire Versailles ?", "temps-modernes", "Louis XIV a vécu pendant les Temps modernes."],
  ["À quelle période a vécu Marie Curie, la grande savante ?", "contemporaine", "Marie Curie a vécu à l'époque contemporaine."],
  ["À quelle période a vécu Louis Pasteur, qui a inventé un vaccin ?", "contemporaine", "Louis Pasteur a vécu à l'époque contemporaine."],
];
export const EVENEMENTS: Array<[string, Periode]> = [
  ["Les êtres humains taillent des outils en pierre et chassent le mammouth.", "prehistoire"],
  ["Les Romains construisent des routes, des arènes et des aqueducs.", "antiquite"],
  ["On construit des châteaux forts et de grandes cathédrales.", "moyen-age"],
  ["Des navigateurs partent explorer le monde sur des caravelles.", "temps-modernes"],
  ["On invente la voiture, l'avion et l'électricité dans les maisons.", "contemporaine"],
];
export const phraseEvenement = (e: string) => `${e} À quelle période ?`;
export const correctionEvenement = (_e: string, p: Periode) => `Cela se passe ${PENDANT[p]}.`;
export const phraseOrdre = (p: Periode, apres: boolean) => `Quelle période vient ${apres ? "après" : "avant"} ${NOM_PERIODE[p]} ?`;
export const correctionOrdre = (a: Periode, b: Periode) => `Après ${NOM_PERIODE[a]}, il y a ${NOM_PERIODE[b]}.`;
export const DATES_QR: QR[] = [
  ["Vers quand finit la Préhistoire, avec l'invention de l'écriture ?", "vers 3000 av. J.-C.", ["en 476", "en 1789"], "La Préhistoire finit vers 3000 avant Jésus-Christ, quand l'écriture est inventée."],
  ["En quelle année commence le Moyen Âge ?", "476", ["1492", "1789"], "Le Moyen Âge commence en 476."],
  ["En quelle année commencent les Temps modernes ?", "1492", ["476", "1789"], "Les Temps modernes commencent en 1492, quand Christophe Colomb arrive en Amérique."],
  ["En quelle année commence l'époque contemporaine ?", "1789", ["1492", "476"], "L'époque contemporaine commence en 1789, avec la Révolution française."],
];

type DonneesPeriodes = { sorte: "ordre" | "figure" | "evenement" | "date"; i?: number; periode?: Periode; apres?: boolean; frise: boolean };
export const HG_PERIODES: JeuChoixDef<DonneesPeriodes, string> = {
  id: "histoire-geo-periodes",
  titre: "Les grandes périodes",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesPeriodes["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["ordre", "evenement"] : fin(couleur) ? ["ordre", "figure", "evenement", "date"] : ["ordre", "figure", "figure", "evenement"];
    // À la ceinture noire, la frise disparaît : les périodes doivent être connues par cœur.
    const frise = !fin(couleur);
    const avec = (rep: Periode) => {
      const k = PERIODES.indexOf(rep);
      const voisins = PERIODES.filter((p, j) => p !== rep && Math.abs(j - k) <= 2);
      return melanger([rep, ...melanger(voisins, rand).slice(0, 2)], rand).sort((a, b) => PERIODES.indexOf(a) - PERIODES.indexOf(b));
    };
    return serie<DonneesPeriodes, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "date") {
        const i = Math.floor(rand() * DATES_QR.length);
        return { phrase: DATES_QR[i][0], reponse: DATES_QR[i][1], choix: melanger([DATES_QR[i][1], ...DATES_QR[i][2]], rand), donnees: { sorte, i, frise: false } };
      }
      if (sorte === "ordre") {
        const apres = rand() < 0.6;
        const k = apres ? Math.floor(rand() * 4) : 1 + Math.floor(rand() * 4);
        const p = PERIODES[k];
        const rep = PERIODES[k + (apres ? 1 : -1)];
        return { phrase: phraseOrdre(p, apres), reponse: rep, choix: avec(rep), donnees: { sorte, periode: p, apres, frise } };
      }
      if (sorte === "figure") {
        const i = Math.floor(rand() * FIGURES.length);
        return { phrase: FIGURES[i][0], reponse: FIGURES[i][1], choix: avec(FIGURES[i][1]), donnees: { sorte, i, frise } };
      }
      const i = Math.floor(rand() * EVENEMENTS.length);
      return { phrase: phraseEvenement(EVENEMENTS[i][0]), affiche: EVENEMENTS[i][0], reponse: EVENEMENTS[i][1], choix: avec(EVENEMENTS[i][1]), donnees: { sorte, i, frise } };
    });
  },
  dessin: (q) => (q.donnees.frise ? <Frise dates={false} /> : consigneSeule()),
  rendreChoix: (x, q) => (q.donnees.sorte === "date" ? <Mot m={x} /> : <Carte id={ICONE_PERIODE[x as Periode]} nom={SUR_CARTE[x as Periode]} />),
  libelle: (x) => (x in NOM_PERIODE ? NOM_PERIODE[x as Periode] : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "date") return DATES_QR[d.i!][3];
    if (d.sorte === "figure") return FIGURES[d.i!][2];
    if (d.sorte === "evenement") return correctionEvenement(EVENEMENTS[d.i!][0], EVENEMENTS[d.i!][1]);
    return d.apres ? correctionOrdre(d.periode!, q.reponse as Periode) : correctionOrdre(q.reponse as Periode, d.periode!);
  },
  phrases: () => [
    ...PERIODES.flatMap((p, k) => [...(k < 4 ? [phraseOrdre(p, true), correctionOrdre(p, PERIODES[k + 1])] : []), ...(k > 0 ? [phraseOrdre(p, false)] : [])]),
    ...FIGURES.flatMap(([p, , c]) => [p, c]),
    ...EVENEMENTS.flatMap(([e, p]) => [phraseEvenement(e), correctionEvenement(e, p)]),
    ...DATES_QR.flatMap(([p, , , c]) => [p, c]),
  ],
};

/* =====================================================================
 * Les traces du passé
 * ===================================================================== */

export const TRACES: Array<[DessinSciences, string, Periode]> = [
  ["grottePeinte", "Ces peintures d'animaux sont sur les murs d'une grotte. De quelle période viennent-elles ?", "prehistoire"],
  ["aqueduc", "Ce grand pont de pierre construit par les Romains apportait l'eau aux villes. De quelle période vient-il ?", "antiquite"],
  ["chateauFort", "Ce château fort a des tours, des remparts et un pont-levis. De quelle période vient-il ?", "moyen-age"],
  ["chateauRoyal", "Ce grand château a été construit pour le roi Louis XIV, à Versailles. De quelle période vient-il ?", "temps-modernes"],
  ["tourEiffel", "La tour Eiffel a été construite en 1889. De quelle période vient-elle ?", "contemporaine"],
  ["photo", "Cette vieille photo montre des arrière-grands-parents. De quelle période vient-elle ?", "contemporaine"],
];
const DE_PERIODE: Record<Periode, string> = { prehistoire: "de la Préhistoire", antiquite: "de l'Antiquité", "moyen-age": "du Moyen Âge", "temps-modernes": "des Temps modernes", contemporaine: "de l'époque contemporaine" };
export const correctionTrace = (p: Periode) => `Cette trace vient ${DE_PERIODE[p]}.`;
export const METIERS: QR[] = [
  ["Qui fouille le sol pour retrouver des objets et des traces du passé ?", "l'archéologue", ["l'archiviste", "le boulanger"], "L'archéologue fouille le sol pour retrouver les traces du passé."],
  ["Qui étudie les écrits et les traces pour raconter ce qui s'est passé ?", "l'historien ou l'historienne", ["le boulanger", "le pompier"], "L'historien ou l'historienne étudie les traces pour raconter le passé."],
  ["Qui range et garde les vieux documents, pour qu'on puisse les lire plus tard ?", "l'archiviste", ["l'archéologue", "le pompier"], "L'archiviste range et conserve les vieux documents."],
  ["Un fossile, c'est…", "la trace d'un animal ou d'une plante très ancienne", ["un caillou tout rond", "un jouet d'autrefois"], "Un fossile est la trace d'un animal ou d'une plante très ancienne, conservée dans la pierre."],
  ["Ta grand-mère raconte comment elle allait à l'école. Pour l'historien, c'est…", "un témoignage", ["un fossile", "un monument"], "Ce qu'une personne raconte de sa vie, c'est un témoignage : une trace du passé."],
  ["Une lettre écrite il y a cent ans, c'est…", "un écrit", ["un fossile", "un monument"], "Une vieille lettre est un écrit : une trace du passé."],
];

type DonneesTraces = { sorte: "trace" | "metier"; i: number };
export const HG_TRACES: JeuChoixDef<DonneesTraces, string> = {
  id: "histoire-geo-traces",
  titre: "Les traces du passé",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesTraces["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["trace"] : ["trace", "metier"];
    return serie<DonneesTraces, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "metier") return questionQR(METIERS, sorte, rand);
      const i = Math.floor(rand() * TRACES.length);
      const rep = TRACES[i][2];
      const autres = melanger(PERIODES.filter((p) => p !== rep), rand).slice(0, 2);
      return { phrase: TRACES[i][1], affiche: "De quelle période vient cette trace ?", reponse: rep, choix: [rep, ...autres].sort((a, b) => PERIODES.indexOf(a) - PERIODES.indexOf(b)), donnees: { sorte, i } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "trace" ? <Dessin id={TRACES[q.donnees.i][0]} classe="dessin-sciences" /> : consigneSeule()),
  rendreChoix: (x, q) => (q.donnees.sorte === "trace" ? <Carte id={ICONE_PERIODE[x as Periode]} nom={SUR_CARTE[x as Periode]} /> : <Mot m={x} />),
  libelle: (x) => (x in NOM_PERIODE ? NOM_PERIODE[x as Periode] : x),
  correction: (q) => (q.donnees.sorte === "trace" ? correctionTrace(q.reponse as Periode) : METIERS[q.donnees.i][3]),
  phrases: () => [...TRACES.map(([, p]) => p), ...PERIODES.map(correctionTrace), ...METIERS.flatMap(([p, , , c]) => [p, c])],
};

/* =====================================================================
 * La Terre est peuplée : les grandes villes, ville et village
 * ===================================================================== */

export const VILLES: Array<[Lieu, string, Continent]> = [
  ["tokyo", "Tokyo", "asie"],
  ["le-caire", "Le Caire", "afrique"],
  ["paris", "Paris", "europe"],
  ["new-york", "New York", "amerique"],
  ["sydney", "Sydney", "oceanie"],
];
export const phraseOuVille = (nom: string) => `Où est ${nom}, une ville très peuplée ? Touche la bonne carte.`;
export const correctionOuVille = (nom: string, c: Continent) => `${nom} est en ${CONTINENTS[c].replace(/^l'/, "")}.`;
export const phraseContinentVille = (nom: string) => `Sur quel continent est la ville de ${nom} ?`;
export const VILLE_VILLAGE: Array<[string, "ville" | "village", string]> = [
  ["Des immeubles, beaucoup de rues, de magasins et d'habitants. Est-ce une ville ou un village ?", "ville", "Beaucoup d'immeubles et d'habitants : c'est une ville."],
  ["Quelques maisons autour d'une église, et des champs tout autour. Est-ce une ville ou un village ?", "village", "Quelques maisons au milieu des champs : c'est un village."],
  ["Des bus, un métro, et des milliers de personnes qui vont travailler. Est-ce une ville ou un village ?", "ville", "Le métro, les bus, beaucoup de monde : c'est une ville."],
  ["Tout le monde se connaît, et l'école n'a que deux classes. Est-ce une ville ou un village ?", "village", "Peu d'habitants, une petite école : c'est un village."],
];
const FOYERS: Lieu[] = ["asie-est", "asie-sud", "europe"];
const VIDES: Lieu[] = ["sahara", "amazonie", "siberie", "antarctique", "australie", "canada"];

type DonneesVilles = { sorte: "ou" | "continent" | "ville-village" | "peuplement"; i?: number };
export const HG_VILLES: JeuChoixDef<DonneesVilles, string> = {
  id: "histoire-geo-villes",
  titre: "Les villes du monde",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesVilles["sorte"][] = couleur === "jaune" ? ["ou", "ville-village"] : fin(couleur) ? ["ou", "continent", "ville-village", "peuplement"] : ["ou", "continent", "ville-village"];
    return serie<DonneesVilles, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "ville-village") {
        const i = Math.floor(rand() * VILLE_VILLAGE.length);
        return { phrase: VILLE_VILLAGE[i][0], reponse: VILLE_VILLAGE[i][1], choix: ["ville", "village"], donnees: { sorte, i } };
      }
      if (sorte === "peuplement") {
        const rep = tirer(FOYERS, rand);
        return { phrase: PHRASE_PEUPLEMENT, affiche: "Où vivent beaucoup de personnes ?", reponse: rep, choix: melanger([rep, ...melanger(VIDES, rand).slice(0, 2)], rand), donnees: { sorte } };
      }
      const i = Math.floor(rand() * VILLES.length);
      const [lieu, nom, cont] = VILLES[i];
      if (sorte === "continent") {
        const autres = melanger((Object.keys(CONTINENTS) as Continent[]).filter((c) => c !== cont && c !== "antarctique"), rand).slice(0, 2);
        return { phrase: phraseContinentVille(nom), reponse: cont, choix: melanger([cont, ...autres], rand), donnees: { sorte, i } };
      }
      // Paris et Le Caire sont trop proches sur une petite carte : jamais l'une pour l'autre.
      const proches = (v: Lieu) => (lieu === "paris" && v === "le-caire") || (lieu === "le-caire" && v === "paris");
      return { phrase: phraseOuVille(nom), affiche: `Où est ${nom} ?`, reponse: lieu, choix: melanger([lieu, ...melanger(VILLES.filter((v) => v[0] !== lieu && !proches(v[0])), rand).slice(0, 2).map((v) => v[0])], rand), donnees: { sorte, i } };
    });
  },
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "ville-village") return <Carte id={x as "ville" | "village"} nom={x === "ville" ? "une ville" : "un village"} />;
    if (s === "continent") return <Planisphere surligne={x as Continent} petit />;
    return <Planisphere point={x as Lieu} petit />;
  },
  libelle: (x) => (x in CONTINENTS ? CONTINENTS[x as Continent] : VILLES.find((v) => v[0] === x)?.[1] ?? x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "ville-village") return VILLE_VILLAGE[d.i!][2];
    if (d.sorte === "peuplement") return CORRECTION_PEUPLEMENT;
    return correctionOuVille(VILLES[d.i!][1], VILLES[d.i!][2]);
  },
  phrases: () => [...VILLES.flatMap(([, nom, c]) => [phraseOuVille(nom), phraseContinentVille(nom), correctionOuVille(nom, c)]), ...VILLE_VILLAGE.flatMap(([p, , c]) => [p, c]), PHRASE_PEUPLEMENT, CORRECTION_PEUPLEMENT],
};

/* =====================================================================
 * Les lieux de vie : zones climatiques, paysages, relief, fleuves, repères
 * ===================================================================== */

type Zone = "froide" | "temperee" | "tropicale";
const NOM_ZONE: Record<Zone, string> = { froide: "la zone froide", temperee: "la zone tempérée", tropicale: "la zone tropicale" };
const COULEUR_ZONE: Record<Zone, string> = { froide: "#9ec5f4", temperee: "#8fd16a", tropicale: "#f29a6a" };

/** Un planisphère où une zone climatique est en couleur (les autres en gris clair). */
function PlanisphereZones({ zone, petit }: { zone?: Zone; petit?: boolean }) {
  const { "polaire-nord": pn, "tropique-nord": tn, "tropique-sud": ts, "polaire-sud": ps } = PARALLELES;
  const bandes: Array<[Zone, number, number]> = [
    ["froide", 0, pn],
    ["temperee", pn, tn],
    ["tropicale", tn, ts],
    ["temperee", ts, ps],
    ["froide", ps, 184],
  ];
  return (
    <svg class={`planisphere ${petit ? "petit" : ""}`} viewBox="0 0 360 184" aria-hidden="true">
      <clipPath id={`sphere-${zone ?? "toutes"}`}>
        <path d={SPHERE} />
      </clipPath>
      <g clip-path={`url(#sphere-${zone ?? "toutes"})`}>
        {bandes.map(([z, a, b], i) => (
          <rect key={i} x="0" y={a} width="360" height={b - a} fill={!zone || z === zone ? COULEUR_ZONE[z] : "#eef2f6"} />
        ))}
      </g>
      {(Object.keys(CONTINENTS_SVG) as Continent[]).map((c) => (
        <path key={c} d={CONTINENTS_SVG[c]} fill="#ffffff" fill-opacity=".45" stroke="#1f2a3c" stroke-width={petit ? 0.9 : 0.6} />
      ))}
      {[pn, tn, ts, ps].map((y) => (
        <path key={y} d={`M0 ${y}h360`} stroke="#1f2a3c" stroke-width=".8" stroke-dasharray="4 3" clip-path={`url(#sphere-${zone ?? "toutes"})`} />
      ))}
      <path d={SPHERE} fill="none" stroke="#1f2a3c" stroke-width={petit ? 2 : 1.2} />
    </svg>
  );
}

export const ZONES_QR: Array<[string, Zone]> = [
  ["Dans quelle zone climatique se trouve la France métropolitaine ?", "temperee"],
  ["Dans quelle zone climatique se trouve la forêt amazonienne ?", "tropicale"],
  ["Dans quelle zone climatique se trouve l'Antarctique ?", "froide"],
  ["Dans quelle zone climatique se trouve la Guyane, en France d'outre-mer ?", "tropicale"],
  ["Dans quelle zone climatique se trouve l'île de La Réunion ?", "tropicale"],
  ["Dans quelle zone climatique se trouve la Martinique ?", "tropicale"],
  ["Dans quelle zone climatique se trouve le Groenland, couvert de glace ?", "froide"],
];
const CORRECTION_ZONE: Record<Zone, string> = {
  froide: "C'est la zone froide, près des pôles : il y fait froid toute l'année.",
  temperee: "C'est la zone tempérée : il n'y fait ni très chaud ni très froid, et il y a quatre saisons.",
  tropicale: "C'est la zone tropicale, autour de l'équateur : il y fait chaud toute l'année.",
};

type Paysage = "foretTemperee" | "foretTropicale" | "desertChaud" | "desertFroid" | "prairie" | "savane";
const NOM_PAYSAGE: Record<Paysage, string> = {
  foretTemperee: "une forêt tempérée",
  foretTropicale: "une forêt tropicale",
  desertChaud: "un désert chaud",
  desertFroid: "un désert froid",
  prairie: "une prairie",
  savane: "une savane",
};
/** Le programme les fait reconnaître deux par deux : chaque paysage est proposé avec son paysage voisin. */
const PAIRE: Record<Paysage, Paysage> = { foretTemperee: "foretTropicale", foretTropicale: "foretTemperee", desertChaud: "desertFroid", desertFroid: "desertChaud", prairie: "savane", savane: "prairie" };
export const phrasePaysage = (p: Paysage) => `Quel dessin montre ${NOM_PAYSAGE[p]} ?`;
const CORRECTION_PAYSAGE: Record<Paysage, string> = {
  foretTemperee: "La forêt tempérée : des arbres qui perdent souvent leurs feuilles en hiver, comme les chênes.",
  foretTropicale: "La forêt tropicale : très chaude et humide, avec des plantes partout, comme en Amazonie.",
  desertChaud: "Le désert chaud : du sable, presque pas de pluie, comme le Sahara.",
  desertFroid: "Le désert froid : de la glace et de la neige, comme l'Antarctique.",
  prairie: "La prairie : de l'herbe verte et des fleurs, dans la zone tempérée.",
  savane: "La savane : des herbes hautes et sèches, et quelques arbres, dans la zone tropicale.",
};

type Relief = "montagne" | "plaine" | "plateau" | "vallee";
const NOM_RELIEF: Record<Relief, string> = { montagne: "une montagne", plaine: "une plaine", plateau: "un plateau", vallee: "une vallée" };
export const phraseRelief = (r: Relief) => `Quel dessin montre ${NOM_RELIEF[r]} ?`;
const CORRECTION_RELIEF: Record<Relief, string> = {
  montagne: "La montagne : très haute, avec des pentes raides et parfois de la neige.",
  plaine: "La plaine : un terrain bas et plat.",
  plateau: "Le plateau : un terrain plat, mais en hauteur.",
  vallee: "La vallée : le creux entre des montagnes, souvent avec une rivière.",
};

export const FLEUVES_QR: Array<[string, "fleuve" | "riviere"]> = [
  ["Le Nil se jette dans la mer Méditerranée. Est-ce un fleuve ou une rivière ?", "fleuve"],
  ["L'Amazone se jette dans l'océan Atlantique. Est-ce un fleuve ou une rivière ?", "fleuve"],
  ["La Marne se jette dans la Seine. Est-ce un fleuve ou une rivière ?", "riviere"],
  ["L'Oise se jette dans la Seine. Est-ce un fleuve ou une rivière ?", "riviere"],
  ["La Seine se jette dans la Manche, une mer. Est-ce un fleuve ou une rivière ?", "fleuve"],
  ["Le Doubs se jette dans la Saône. Est-ce un fleuve ou une rivière ?", "riviere"],
];
const CORRECTION_FLEUVE = { fleuve: "Il se jette dans la mer ou dans l'océan : c'est un fleuve.", riviere: "Elle se jette dans un fleuve ou une autre rivière : c'est une rivière." };

export const REPERES: Array<[Lieu, string, string]> = [
  ["himalaya", "Où est l'Himalaya, la plus haute chaîne de montagnes du monde ?", "montagne"],
  ["andes", "Où est la cordillère des Andes, en Amérique du Sud ?", "montagne"],
  ["rocheuses", "Où sont les montagnes Rocheuses, en Amérique du Nord ?", "montagne"],
  ["alpes", "Où sont les Alpes, en Europe ?", "montagne"],
  ["atlas", "Où est l'Atlas, en Afrique du Nord ?", "montagne"],
  ["fleuve-amazone", "Où est l'Amazone, un des trois plus longs fleuves du monde ?", "fleuve"],
  ["mississippi", "Où est le Mississippi, un des trois plus longs fleuves du monde ?", "fleuve"],
  ["nil", "Où est le Nil, un des trois plus longs fleuves du monde ?", "fleuve"],
  ["sahara", "Où est le Sahara, un grand désert chaud ?", "desert"],
  ["antarctique", "Où est l'Antarctique, un grand désert froid ?", "desert"],
  ["amazonie", "Où est la forêt amazonienne ?", "foret"],
  ["congo", "Où est la forêt du bassin du Congo, en Afrique ?", "foret"],
  ["indonesie", "Où est la forêt d'Indonésie, en Asie ?", "foret"],
];
export const CORRECTION_REPERE = "Regarde bien la carte : le point rouge montre l'endroit demandé.";

type DonneesMilieux = { sorte: "zone" | "paysage" | "relief" | "fleuve" | "repere"; i?: number };
export const HG_MILIEUX: JeuChoixDef<DonneesMilieux, string> = {
  id: "histoire-geo-milieux",
  titre: "Les milieux de vie",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesMilieux["sorte"][] =
      couleur === "jaune" || couleur === "orange" ? ["zone"] : couleur === "verte" ? ["zone", "paysage", "paysage"] : couleur === "bleue" ? ["paysage", "relief", "fleuve"] : ["zone", "paysage", "relief", "fleuve", "repere", "repere"];
    return serie<DonneesMilieux, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "zone") {
        const i = Math.floor(rand() * ZONES_QR.length);
        return { phrase: ZONES_QR[i][0], reponse: ZONES_QR[i][1], choix: ["froide", "temperee", "tropicale"], donnees: { sorte, i } };
      }
      if (sorte === "paysage") {
        const p = tirer(Object.keys(NOM_PAYSAGE) as Paysage[], rand);
        const autre = tirer((Object.keys(NOM_PAYSAGE) as Paysage[]).filter((x) => x !== p && x !== PAIRE[p]), rand);
        return { phrase: phrasePaysage(p), reponse: p, choix: melanger([p, PAIRE[p], autre], rand), donnees: { sorte } };
      }
      if (sorte === "relief") {
        const r = tirer(Object.keys(NOM_RELIEF) as Relief[], rand);
        return { phrase: phraseRelief(r), reponse: r, choix: melanger([r, ...melanger((Object.keys(NOM_RELIEF) as Relief[]).filter((x) => x !== r), rand).slice(0, 2)], rand), donnees: { sorte } };
      }
      if (sorte === "fleuve") {
        const i = Math.floor(rand() * FLEUVES_QR.length);
        return { phrase: FLEUVES_QR[i][0], reponse: FLEUVES_QR[i][1], choix: ["fleuve", "riviere"], donnees: { sorte, i } };
      }
      const i = Math.floor(rand() * REPERES.length);
      const [lieu, , groupe] = REPERES[i];
      const memeGroupe = REPERES.filter((r) => r[2] === groupe && r[0] !== lieu).map((r) => r[0]);
      const autres = REPERES.filter((r) => r[2] !== groupe).map((r) => r[0]);
      const leurres = [...melanger(memeGroupe, rand), ...melanger(autres, rand)].slice(0, 2);
      return { phrase: REPERES[i][1], affiche: REPERES[i][1].split(",")[0].replace(" ?", "") + " ?", reponse: lieu, choix: melanger([lieu, ...leurres], rand), donnees: { sorte, i } };
    });
  },
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "zone")
      return (
        <span class="categorie">
          <PlanisphereZones zone={x as Zone} petit />
          <span class="categorie-nom">{NOM_ZONE[x as Zone]}</span>
        </span>
      );
    if (s === "paysage" || s === "relief") return <Dessin id={x as DessinSciences} />;
    if (s === "fleuve") return <Carte id={x === "fleuve" ? "fleuve" : "riviere"} nom={x === "fleuve" ? "un fleuve" : "une rivière"} />;
    return <Planisphere point={x as Lieu} petit />;
  },
  libelle: (x) => (x in NOM_ZONE ? NOM_ZONE[x as Zone] : x in NOM_PAYSAGE ? NOM_PAYSAGE[x as Paysage] : x in NOM_RELIEF ? NOM_RELIEF[x as Relief] : x === "riviere" ? "une rivière" : x === "fleuve" ? "un fleuve" : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "zone") return CORRECTION_ZONE[q.reponse as Zone];
    if (d.sorte === "paysage") return CORRECTION_PAYSAGE[q.reponse as Paysage];
    if (d.sorte === "relief") return CORRECTION_RELIEF[q.reponse as Relief];
    if (d.sorte === "fleuve") return CORRECTION_FLEUVE[q.reponse as "fleuve" | "riviere"];
    return CORRECTION_REPERE;
  },
  phrases: () => [
    ...ZONES_QR.map(([p]) => p),
    ...Object.values(CORRECTION_ZONE),
    ...(Object.keys(NOM_PAYSAGE) as Paysage[]).map(phrasePaysage),
    ...Object.values(CORRECTION_PAYSAGE),
    ...(Object.keys(NOM_RELIEF) as Relief[]).map(phraseRelief),
    ...Object.values(CORRECTION_RELIEF),
    ...FLEUVES_QR.map(([p]) => p),
    ...Object.values(CORRECTION_FLEUVE),
    ...REPERES.map(([, p]) => p),
    CORRECTION_REPERE,
  ],
};
