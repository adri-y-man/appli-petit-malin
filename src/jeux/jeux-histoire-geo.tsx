import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { CONTINENTS_SVG, FRANCE_SVG, GLOBE_TERRES, LIEUX, SPHERE } from "../ui/planisphere";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Histoire-géographie au CP (programme du cycle 2 publié en 2026).
// Histoire : les manifestations naturelles du temps (jour, nuit, saisons), les
// représentations humaines du temps (semaine, mois, outils de mesure), situer des
// évènements (avant, après, passé, présent, futur, générations).
// Géographie : autour de l'école (se situer, plan, vue de dessus) puis des
// représentations du monde (planisphère, continents, océans, points cardinaux,
// la France, les grands foyers de peuplement).

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const T = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

function serie<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R>) {
  const res: QuestionChoix<D, R>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 50) {
    const q = faire();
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

/* =====================================================================
 * Le jour, la nuit et les saisons
 * ===================================================================== */

export type Saison = "printemps" | "ete" | "automne" | "hiver" | "saisonSeche" | "saisonPluies";
export const SAISONS: Saison[] = ["printemps", "ete", "automne", "hiver"];
/** Dans les outre-mer tropicaux (Antilles, Guyane, La Réunion, Mayotte, Pacifique) : deux saisons. */
export const SAISONS_TROPICALES: Saison[] = ["saisonSeche", "saisonPluies"];
const NOM_SAISON: Record<Saison, string> = { printemps: "le printemps", ete: "l'été", automne: "l'automne", hiver: "l'hiver", saisonSeche: "la saison sèche", saisonPluies: "la saison des pluies" };
export const INDICES_SAISON: Array<[string, Saison]> = [
  ["Il fait froid, il neige parfois et les arbres n'ont plus de feuilles. Quelle saison est-ce ?", "hiver"],
  ["Les jours sont courts et il faut un bonnet pour sortir. Quelle saison est-ce ?", "hiver"],
  ["Les fleurs poussent et les arbres se couvrent de feuilles. Quelle saison est-ce ?", "printemps"],
  ["Les oiseaux font leur nid et les bourgeons s'ouvrent. Quelle saison est-ce ?", "printemps"],
  ["Il fait chaud, les jours sont longs : ce sont les grandes vacances. Quelle saison est-ce ?", "ete"],
  ["Les fruits mûrissent au soleil et on va se baigner. Quelle saison est-ce ?", "ete"],
  ["Les feuilles des arbres jaunissent et tombent. Quelle saison est-ce ?", "automne"],
  ["C'est la rentrée des classes et on ramasse les châtaignes. Quelle saison est-ce ?", "automne"],
];
export const INDICES_TROPICAUX: Array<[string, Saison]> = [
  ["Il pleut très peu, le ciel est souvent bleu et la terre devient sèche. Quelle saison est-ce ?", "saisonSeche"],
  ["Les rivières baissent et il faut arroser le jardin. Quelle saison est-ce ?", "saisonSeche"],
  ["De grosses averses tombent presque chaque jour. Quelle saison est-ce ?", "saisonPluies"],
  ["Il fait chaud et humide, avec de gros orages, et les rivières grossissent. Quelle saison est-ce ?", "saisonPluies"],
];
export const phraseApresSaison = (s: Saison) => `Quelle saison vient après ${NOM_SAISON[s]} ?`;
export const correctionSaison = (s: Saison) => `C'était ${NOM_SAISON[s]}.`;
const suivante = (s: Saison) => {
  const cycle = SAISONS.includes(s) ? SAISONS : SAISONS_TROPICALES;
  return cycle[(cycle.indexOf(s) + 1) % cycle.length];
};
export const correctionApresSaison = (s: Saison) => `Après ${NOM_SAISON[s]} vient ${NOM_SAISON[suivante(s)]}.`;

export const PHRASE_JOUR_NUIT = "Le Soleil éclaire la Terre. Dans la maison, fait-il jour ou fait-il nuit ?";
export const CORRECTION_JOUR = "La maison est du côté éclairé par le Soleil : il fait jour.";
export const CORRECTION_NUIT = "La maison est du côté que le Soleil n'éclaire pas : il fait nuit. La Terre tourne : bientôt, la maison reviendra au soleil.";

/** Le Soleil à gauche, la Terre à droite : une moitié éclairée, l'autre dans l'ombre ; une maison posée sur la Terre. */
export function JourNuit({ angle }: { angle: number }) {
  const cx = 190,
    cy = 80,
    r = 56;
  const a = (angle * Math.PI) / 180;
  const mx = cx + r * Math.cos(a),
    my = cy + r * Math.sin(a);
  return (
    <svg class="jour-nuit" viewBox="0 0 260 160" aria-hidden="true">
      <rect x="0" y="0" width="260" height="160" rx="14" fill="#1d2b4f" />
      {[[120, 20], [240, 30], [150, 140], [230, 146], [110, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#fff" />)}
      <circle cx="30" cy="80" r="34" fill="#f6c343" {...T} />
      {Array.from({ length: 8 }, (_, k) => {
        const b = (k * Math.PI) / 4;
        return <path key={k} d={`M${30 + 40 * Math.cos(b)} ${80 + 40 * Math.sin(b)}L${30 + 48 * Math.cos(b)} ${80 + 48 * Math.sin(b)}`} stroke="#f6c343" stroke-width="3.4" stroke-linecap="round" />;
      })}
      {[60, 80, 100].map((y) => <path key={y} d={`M72 ${y}h52`} stroke="#f6e7a1" stroke-width="2" stroke-dasharray="6 6" opacity=".7" />)}
      <clipPath id="terre-jn"><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill="#4a8be8" />
      <g clip-path="url(#terre-jn)">
        <path d="M150 50c14-8 30-6 36 4s-2 20-14 22-24 10-26 0 0-20 4-26zM196 96c10-4 24 0 28 10s-6 16-18 14-18-20-10-24z" fill="#5cbf60" />
        <rect x={cx} y={cy - r} width={r} height={2 * r} fill="#0b1630" opacity=".62" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" {...T} stroke-width="2" />
      <g transform={`translate(${mx} ${my}) rotate(${angle + 90}) scale(1.7)`}>
        <path d="M-9 0v-12h18V0z" fill="#fff" {...T} />
        <path d="M-12-11L0-21l12 10z" fill="#e0453a" {...T} />
      </g>
    </svg>
  );
}

type DonneesSaison = { sorte: "indice" | "ordre" | "jour-nuit"; i?: number; saison?: Saison; angle?: number };
export const HG_SAISONS: JeuChoixDef<DonneesSaison, string> = {
  id: "histoire-geo-saisons",
  titre: "Jour, nuit et saisons",
  generer: (_classe, couleur, n, rand: Rand = Math.random, contexte) => {
    const sortes: DonneesSaison["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["indice"] : ["indice", "ordre", "jour-nuit"];
    // Les saisons du lieu de vie de l'enfant : quatre en métropole, deux dans les outre-mer tropicaux.
    const tropiques = contexte?.saisons === "tropicales";
    const cycle = tropiques ? SAISONS_TROPICALES : SAISONS;
    const indices = tropiques ? INDICES_TROPICAUX : INDICES_SAISON;
    return serie<DonneesSaison, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "jour-nuit") {
        // La maison est du côté du Soleil (à gauche) ou de l'autre côté, jamais sur la limite.
        const jour = rand() < 0.5;
        const angle = (jour ? 125 : -55) + Math.floor(rand() * 7) * 18;
        return { phrase: PHRASE_JOUR_NUIT, affiche: "Dans la maison, fait-il jour ou nuit ?", reponse: jour ? "jour" : "nuit", choix: ["jour", "nuit"], donnees: { sorte, angle } };
      }
      const avec = (rep: Saison) => (tropiques ? [...SAISONS_TROPICALES] : melanger([rep, ...melanger(SAISONS.filter((x) => x !== rep), rand).slice(0, 2)], rand));
      if (sorte === "ordre") {
        const s = tirer(cycle, rand);
        const rep = suivante(s);
        return { phrase: phraseApresSaison(s), reponse: rep, choix: avec(rep), donnees: { sorte, saison: s } };
      }
      const i = Math.floor(rand() * indices.length);
      const rep = indices[i][1];
      return { phrase: indices[i][0], reponse: rep, choix: avec(rep), donnees: { sorte, i } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "jour-nuit" ? <JourNuit angle={q.donnees.angle!} /> : consigneSeule()),
  rendreChoix: (x) => (x === "jour" ? <Carte id="soleil" nom="jour" /> : x === "nuit" ? <Carte id="lune" nom="nuit" /> : <Carte id={x as Saison} nom={NOM_SAISON[x as Saison]} />),
  libelle: (x) => (x in NOM_SAISON ? NOM_SAISON[x as Saison] : x),
  correction: (q) =>
    q.donnees.sorte === "jour-nuit" ? (q.reponse === "jour" ? CORRECTION_JOUR : CORRECTION_NUIT) : q.donnees.sorte === "ordre" ? correctionApresSaison(q.donnees.saison!) : correctionSaison(q.reponse as Saison),
  phrases: () => [PHRASE_JOUR_NUIT, CORRECTION_JOUR, CORRECTION_NUIT, ...[...INDICES_SAISON, ...INDICES_TROPICAUX].map(([p]) => p), ...[...SAISONS, ...SAISONS_TROPICALES].flatMap((s) => [correctionSaison(s), phraseApresSaison(s), correctionApresSaison(s)])],
};

/* =====================================================================
 * Le calendrier : la semaine, les mois, les outils pour mesurer le temps
 * ===================================================================== */

export const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const phraseApres = (liste: string[], x: string, apres: boolean) => (liste === JOURS ? `Quel jour vient ${apres ? "après" : "avant"} ${x} ?` : `Quel mois vient ${apres ? "après" : "avant"} ${x} ?`);
export const correctionSuite = (a: string, b: string) => `Après ${a}, il y a ${b}.`;

/** Les cases de la semaine ou de l'année : seule la case connue porte son nom, la case cherchée un « ? ». */
export function Bande({ liste, connu, cherche, nomConnu }: { liste: string[]; connu: number; cherche: number; nomConnu?: string }) {
  const n = liste.length,
    parLigne = n === 12 ? 6 : 7,
    w = 46,
    h = 46,
    g = 6;
  const couleurs = ["#f2a6c8", "#f6c343", "#8fd16a", "#6fb3ee", "#c3a5f0", "#f29a6a", "#9ee0c0"];
  return (
    <svg class="bande-temps" viewBox={`0 0 ${parLigne * (w + g) + g} ${Math.ceil(n / parLigne) * (h + g + 18) + g}`} aria-hidden="true">
      {liste.map((nom, i) => {
        const x = g + (i % parLigne) * (w + g),
          y = g + Math.floor(i / parLigne) * (h + g + 18);
        const estConnu = i === connu,
          estCherche = i === cherche;
        return (
          <g key={nom}>
            <rect x={x} y={y} width={w} height={h} rx="10" fill={estCherche ? "#fff" : couleurs[i % 7]} {...T} stroke-width={estConnu || estCherche ? 3 : 1.6} stroke-dasharray={estCherche ? "6 4" : undefined} />
            <text x={x + w / 2} y={y + h / 2 + 8} text-anchor="middle" font-size="22" font-weight="800" fill="#1f2a3c">
              {estCherche ? "?" : n === 12 ? i + 1 : ""}
            </text>
            {estConnu && (
              <text x={x + w / 2} y={y + h + 16} text-anchor="middle" font-size="15" font-weight="800" fill="#1f2a3c">
                {nomConnu ?? nom}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export const OUTILS_TEMPS: Array<[DessinSciences, string]> = [
  ["sablier", "Le sablier mesure le temps : le sable coule pendant quelques minutes."],
  ["montre", "La montre donne l'heure : elle mesure le temps."],
  ["reveil", "Le réveil donne l'heure et sonne au moment choisi."],
  ["pendule", "La pendule donne l'heure : elle mesure le temps."],
];
const PAS_OUTILS: DessinSciences[] = ["ballon", "tasse", "cuillere", "parapluie", "livre", "crayon"];
export const PHRASE_OUTIL = "Lequel de ces objets sert à mesurer le temps ?";
export const COMBIENS: Array<[string, number, number[], string]> = [
  ["Combien y a-t-il de jours dans une semaine ?", 7, [5, 12], "Une semaine a sept jours."],
  ["Combien y a-t-il de mois dans une année ?", 12, [7, 10], "Une année a douze mois."],
  ["Combien y a-t-il d'heures dans une journée ?", 24, [12, 7], "Une journée a vingt-quatre heures."],
  ["Combien y a-t-il de saisons dans une année ?", 4, [7, 12], "Une année a quatre saisons."],
];

type DonneesCalendrier = { sorte: "jours" | "mois" | "outil" | "combien"; connu?: number; cherche?: number; i?: number };
export const HG_CALENDRIER: JeuChoixDef<DonneesCalendrier, string> = {
  id: "histoire-geo-calendrier",
  titre: "Le calendrier",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesCalendrier["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["jours"] : fin(couleur) ? ["jours", "mois", "outil", "combien"] : ["jours", "mois", "outil"];
    return serie<DonneesCalendrier, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "outil") {
        const i = Math.floor(rand() * OUTILS_TEMPS.length);
        const rep = OUTILS_TEMPS[i][0];
        return { phrase: PHRASE_OUTIL, reponse: rep, choix: melanger([rep, ...melanger(PAS_OUTILS, rand).slice(0, 2)], rand), donnees: { sorte, i } };
      }
      if (sorte === "combien") {
        const i = Math.floor(rand() * COMBIENS.length);
        const [phrase, rep, leurres] = COMBIENS[i];
        return { phrase, reponse: String(rep), choix: melanger([rep, ...leurres].map(String), rand), donnees: { sorte, i } };
      }
      const liste = sorte === "jours" ? JOURS : MOIS;
      const connu = Math.floor(rand() * liste.length);
      const apres = rand() < 0.6;
      const cherche = (connu + (apres ? 1 : -1) + liste.length) % liste.length;
      // Les leurres : le jour (ou le mois) d'après l'après, et celui d'avant l'avant.
      const leurres = [(cherche + (apres ? 1 : -1) + liste.length) % liste.length, (connu + (apres ? -1 : 1) + liste.length) % liste.length].map((k) => liste[k]);
      return { phrase: phraseApres(liste, liste[connu], apres), reponse: liste[cherche], choix: melanger([liste[cherche], ...leurres], rand), donnees: { sorte, connu, cherche } };
    });
  },
  dessin: (q) =>
    q.donnees.sorte === "jours" || q.donnees.sorte === "mois" ? <Bande liste={q.donnees.sorte === "jours" ? JOURS : MOIS} connu={q.donnees.connu!} cherche={q.donnees.cherche!} /> : consigneSeule(),
  rendreChoix: (x, q) => (q.donnees.sorte === "outil" ? <Dessin id={x as DessinSciences} /> : <Mot m={x} />),
  libelle: (x) => x,
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "outil") return OUTILS_TEMPS[d.i!][1];
    if (d.sorte === "combien") return COMBIENS[d.i!][3];
    const liste = d.sorte === "jours" ? JOURS : MOIS;
    const [a, b] = (d.cherche! - d.connu! + liste.length) % liste.length === 1 ? [d.connu!, d.cherche!] : [d.cherche!, d.connu!];
    return correctionSuite(liste[a], liste[b]);
  },
  phrases: () => [
    PHRASE_OUTIL,
    ...OUTILS_TEMPS.map(([, c]) => c),
    ...COMBIENS.flatMap(([p, , , c]) => [p, c]),
    ...[JOURS, MOIS].flatMap((l) => l.flatMap((x, i) => [phraseApres(l, x, true), phraseApres(l, x, false), correctionSuite(x, l[(i + 1) % l.length])])),
  ],
};

/* =====================================================================
 * Avant, après : la journée, hier et demain, passé-présent-futur, les générations
 * ===================================================================== */

type Moment = "matin" | "midi" | "soir";
const NOM_MOMENT: Record<Moment, string> = { matin: "le matin", midi: "le midi", soir: "le soir" };
export const MOMENTS: Array<[string, Moment]> = [
  ["Tu te réveilles et tu prends ton petit déjeuner. C'est le matin, le midi, ou le soir ?", "matin"],
  ["Tu pars à l'école, la journée commence. C'est le matin, le midi, ou le soir ?", "matin"],
  ["Tu manges à la cantine, au milieu de la journée. C'est le matin, le midi, ou le soir ?", "midi"],
  ["Le soleil est tout en haut dans le ciel. C'est le matin, le midi, ou le soir ?", "midi"],
  ["Tu mets ton pyjama et tu vas te coucher. C'est le matin, le midi, ou le soir ?", "soir"],
  ["Le soleil se couche et la nuit arrive. C'est le matin, le midi, ou le soir ?", "soir"],
];
export const correctionMoment = (m: Moment) => `C'est ${NOM_MOMENT[m]}.`;

type Repere = "hier" | "demain" | "avant-hier" | "apres-demain";
const DECALAGE: Record<Repere, number> = { hier: -1, demain: 1, "avant-hier": -2, "apres-demain": 2 };
export const phraseRepere = (aujourdhui: string, r: Repere) =>
  r === "hier" ? `Aujourd'hui, c'est ${aujourdhui}. Quel jour étions-nous hier ?` : r === "demain" ? `Aujourd'hui, c'est ${aujourdhui}. Quel jour serons-nous demain ?` : r === "avant-hier" ? `Aujourd'hui, c'est ${aujourdhui}. Quel jour étions-nous avant-hier ?` : `Aujourd'hui, c'est ${aujourdhui}. Quel jour serons-nous après-demain ?`;
export const correctionRepere = (aujourdhui: string, r: Repere) => {
  const j = JOURS[(JOURS.indexOf(aujourdhui) + DECALAGE[r] + 7) % 7];
  return r === "hier" ? `Hier, c'était ${j}.` : r === "demain" ? `Demain, ce sera ${j}.` : r === "avant-hier" ? `Avant-hier, c'était ${j}.` : `Après-demain, ce sera ${j}.`;
};

type Temps = "passe" | "present" | "futur";
const NOM_TEMPS: Record<Temps, string> = { passe: "passé", present: "présent", futur: "futur" };
export const PHRASES_TEMPS: Array<[string, Temps]> = [
  ["Hier, j'ai mangé une glace.", "passe"],
  ["L'année dernière, j'étais en grande section.", "passe"],
  ["La semaine dernière, il a neigé.", "passe"],
  ["Avant-hier, nous avons visité un musée.", "passe"],
  ["En ce moment, je lis un livre.", "present"],
  ["Maintenant, je joue dans la cour.", "present"],
  ["Aujourd'hui, il pleut.", "present"],
  ["Demain, je ferai du vélo.", "futur"],
  ["L'année prochaine, j'irai au CE1.", "futur"],
  ["Dans un mois, ce sera mon anniversaire.", "futur"],
  ["Après-demain, nous irons à la piscine.", "futur"],
];
export const phraseTemps = (p: string) => `« ${p} » Est-ce dans le passé, le présent, ou le futur ?`;
const CORRECTION_TEMPS: Record<Temps, string> = { passe: "C'est déjà arrivé : c'est le passé.", present: "Cela se passe maintenant : c'est le présent.", futur: "Cela n'est pas encore arrivé : c'est le futur." };

/** La flèche du temps : passé à gauche, présent au milieu, futur à droite. */
function Fleche({ t }: { t: Temps }) {
  const x = { passe: 14, present: 32, futur: 50 }[t];
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <path d="M4 20h52" stroke="#1f2a3c" stroke-width="3" stroke-linecap="round" />
      <path d="M52 13l9 7-9 7z" fill="#1f2a3c" />
      {[14, 32, 50].map((cx) => (
        <circle key={cx} cx={cx} cy="20" r={cx === x ? 8 : 4} fill={cx === x ? "#e0453a" : "#c9d6e2"} {...T} />
      ))}
    </svg>
  );
}

type Personne = "bebe" | "enfant" | "adulte" | "mamie" | "papi";
const AGE: Record<Personne, number> = { bebe: 1, enfant: 6, adulte: 35, mamie: 70, papi: 70 };
const NOM_PERSONNE: Record<Personne, string> = { bebe: "le bébé", enfant: "l'enfant", adulte: "la maman", mamie: "la grand-mère", papi: "le grand-père" };
export const PHRASE_AGE = "Qui est le plus âgé ?";
export const PHRASE_JEUNE = "Qui est le plus jeune ?";
const FEMININ: Personne[] = ["adulte", "mamie"];
export const correctionAge = (p: Personne, vieux: boolean) => {
  const e = FEMININ.includes(p) ? "e" : "";
  return `${maj(NOM_PERSONNE[p])} est né${e} en ${vieux ? "premier" : "dernier"} : c'est ${e ? "la" : "le"} plus ${vieux ? `âgé${e}` : "jeune"}.`;
};
export const FAMILLE: Array<[string, Personne, Personne[], string]> = [
  ["Qui est la maman de ta maman ?", "mamie", ["adulte", "bebe"], "La maman de ta maman, c'est ta grand-mère."],
  ["Qui est le papa de ton papa ?", "papi", ["adulte", "enfant"], "Le papa de ton papa, c'est ton grand-père."],
];

type DonneesAvantApres = { sorte: "moment" | "repere" | "temps" | "age" | "famille"; i?: number; jour?: string; repere?: Repere; vieux?: boolean };
export const HG_AVANT_APRES: JeuChoixDef<DonneesAvantApres, string> = {
  id: "histoire-geo-avant-apres",
  titre: "Avant, après",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesAvantApres["sorte"][] =
      couleur === "jaune" ? ["moment"] : couleur === "orange" || couleur === "verte" ? ["moment", "repere"] : ["repere", "temps", "age", "famille", "temps"];
    const reperes: Repere[] = fin(couleur) ? ["hier", "demain", "avant-hier", "apres-demain"] : ["hier", "demain"];
    return serie<DonneesAvantApres, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "moment") {
        const i = Math.floor(rand() * MOMENTS.length);
        return { phrase: MOMENTS[i][0], affiche: MOMENTS[i][0].replace(" C'est le matin, le midi, ou le soir ?", ""), reponse: MOMENTS[i][1], choix: ["matin", "midi", "soir"], donnees: { sorte, i } };
      }
      if (sorte === "repere") {
        const jour = tirer(JOURS, rand);
        const repere = tirer(reperes, rand);
        const k = JOURS.indexOf(jour);
        const rep = JOURS[(k + DECALAGE[repere] + 7) % 7];
        // Le leurre principal : se tromper de sens (demain au lieu d'hier).
        const contraire = JOURS[(k - DECALAGE[repere] + 7) % 7];
        const autre = JOURS[(k + DECALAGE[repere] + (DECALAGE[repere] > 0 ? 1 : -1) + 7) % 7];
        return { phrase: phraseRepere(jour, repere), reponse: rep, choix: melanger([rep, contraire, autre], rand), donnees: { sorte, jour, repere } };
      }
      if (sorte === "temps") {
        const i = Math.floor(rand() * PHRASES_TEMPS.length);
        return { phrase: phraseTemps(PHRASES_TEMPS[i][0]), affiche: `« ${PHRASES_TEMPS[i][0]} »`, reponse: PHRASES_TEMPS[i][1], choix: ["passe", "present", "futur"], donnees: { sorte, i } };
      }
      if (sorte === "famille") {
        const i = Math.floor(rand() * FAMILLE.length);
        const [phrase, rep, leurres] = FAMILLE[i];
        return { phrase, reponse: rep, choix: melanger([rep, ...leurres], rand), donnees: { sorte, i } };
      }
      const vieux = rand() < 0.5;
      const ancien: Personne = rand() < 0.5 ? "mamie" : "papi";
      const trois = melanger<Personne>(["bebe", "enfant", "adulte", ancien], rand).slice(0, 3);
      const rep = trois.reduce((a, b) => (vieux ? (AGE[b] > AGE[a] ? b : a) : AGE[b] < AGE[a] ? b : a));
      return { phrase: vieux ? PHRASE_AGE : PHRASE_JEUNE, reponse: rep, choix: trois, donnees: { sorte, vieux } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "repere" ? <Bande liste={JOURS} connu={JOURS.indexOf(q.donnees.jour!)} cherche={-1} nomConnu="aujourd'hui" /> : consigneSeule()),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "moment") return <Carte id={x as Moment} nom={NOM_MOMENT[x as Moment]} />;
    if (s === "temps")
      return (
        <span class="categorie">
          <Fleche t={x as Temps} />
          <span class="categorie-nom">{NOM_TEMPS[x as Temps]}</span>
        </span>
      );
    if (s === "age" || s === "famille") return <Dessin id={x as Personne} />;
    return <Mot m={x} />;
  },
  libelle: (x) => (x in NOM_MOMENT ? NOM_MOMENT[x as Moment] : x in NOM_TEMPS ? NOM_TEMPS[x as Temps] : x in NOM_PERSONNE ? NOM_PERSONNE[x as Personne] : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "moment") return correctionMoment(q.reponse as Moment);
    if (d.sorte === "repere") return correctionRepere(d.jour!, d.repere!);
    if (d.sorte === "temps") return CORRECTION_TEMPS[q.reponse as Temps];
    if (d.sorte === "famille") return FAMILLE[d.i!][3];
    return correctionAge(q.reponse as Personne, d.vieux!);
  },
  phrases: () => [
    ...MOMENTS.map(([p]) => p),
    ...(["matin", "midi", "soir"] as Moment[]).map(correctionMoment),
    ...JOURS.flatMap((j) => (Object.keys(DECALAGE) as Repere[]).flatMap((r) => [phraseRepere(j, r), correctionRepere(j, r)])),
    ...PHRASES_TEMPS.map(([p]) => phraseTemps(p)),
    ...Object.values(CORRECTION_TEMPS),
    PHRASE_AGE,
    PHRASE_JEUNE,
    ...(Object.keys(NOM_PERSONNE) as Personne[]).flatMap((p) => [correctionAge(p, true), correctionAge(p, false)]),
    ...FAMILLE.flatMap(([p, , , c]) => [p, c]),
  ],
};

/* =====================================================================
 * Se repérer : à gauche, à droite, devant, derrière… ; vu de dessus ; le plan du quartier
 * ===================================================================== */

export type Position = "dessus" | "dessous" | "gauche" | "droite" | "devant" | "derriere";
export const POSITIONS: Record<Position, string> = {
  dessus: "au-dessus de la table",
  dessous: "sous la table",
  gauche: "à gauche de la table",
  droite: "à droite de la table",
  devant: "devant la table",
  derriere: "derrière la table",
};
/** Les positions qui se ressemblent trop sur un dessin à plat ne sont jamais proposées ensemble. */
const PROCHES: Array<[Position, Position]> = [["dessous", "devant"], ["dessus", "derriere"]];
export const phrasePosition = (p: Position) => `Touche le dessin où le ballon est ${POSITIONS[p]}.`;
export const correctionPosition = (p: Position) => `Regarde : ici, le ballon est ${POSITIONS[p]}.`;

/** Une table vue de face et un ballon placé autour. */
export function ScenePosition({ p }: { p: Position }) {
  const ballon = { dessus: [50, 12, 1.3], dessous: [50, 62, 1.05], gauche: [9, 55, 1.2], droite: [91, 55, 1.2], devant: [50, 50, 1.6], derriere: [50, 25, 1.15] }[p];
  const [bx, by, k] = ballon;
  const b = (
    <g transform={`translate(${bx} ${by}) scale(${k})`}>
      <path d="M0 9c-1 3 1 5 0 8" fill="none" stroke="#1f2a3c" stroke-width="1" />
      <ellipse cx="0" cy="0" rx="8" ry="9.5" fill="#e0453a" stroke="#1f2a3c" stroke-width="1.4" />
      <ellipse cx="-3" cy="-3.5" rx="1.8" ry="3" fill="#fff" opacity=".6" transform="rotate(25 -3 -3.5)" />
    </g>
  );
  const table = (
    <g>
      <path d="M26 42v30M74 42v30M32 42v24M68 42v24" stroke="#8a5a34" stroke-width="3.4" stroke-linecap="round" />
      <path d="M18 36h64l-4 7H22z" fill="#b5794a" {...T} />
      <path d="M22 34h56l4 2H18z" fill="#d9a066" {...T} />
    </g>
  );
  return (
    <svg class="scene-position" viewBox="0 0 100 80" aria-hidden="true">
      <path d="M2 74h96" stroke="#c9d6e2" stroke-width="3" stroke-linecap="round" />
      {p === "derriere" ? b : null}
      {table}
      {p !== "derriere" ? b : null}
    </svg>
  );
}

/** Vue de face, vue de dessus, nom, féminin. */
export const VUES: Array<[DessinSciences, DessinSciences, string, boolean]> = [
  ["voiture", "voitureDessus", "la voiture", true],
  ["maison", "maisonDessus", "la maison", true],
  ["arbre", "arbreDessus", "l'arbre", false],
  ["table", "tableDessus", "la table", true],
];
export const phraseVue = ([, , nom, f]: (typeof VUES)[number]) => `Voici ${nom}. Quel dessin ${f ? "la" : "le"} montre vu${f ? "e" : ""} d'en haut, comme sur un plan ?`;
export const afficheVue = ([, , nom, f]: (typeof VUES)[number]) => `Quel dessin montre ${nom} vu${f ? "e" : ""} d'en haut ?`;
export const correctionVue = ([, , nom, f]: (typeof VUES)[number]) => `Regarde : voici ${nom} vu${f ? "e" : ""} d'en haut, comme sur un plan.`;

type Batiment = "ecole" | "boulangerie" | "mairie" | "piscine" | "arbre" | "maison";
export const BATIMENTS: Record<Batiment, string> = { ecole: "l'école", boulangerie: "la boulangerie", mairie: "la mairie", piscine: "la piscine", arbre: "le parc", maison: "la maison" };
type Relation = "gauche" | "droite" | "dessus" | "dessous";
const RELATION: Record<Relation, string> = { gauche: "à gauche", droite: "à droite", dessus: "au-dessus", dessous: "en dessous" };
const DE = (b: Batiment) => (BATIMENTS[b].startsWith("le ") ? `du ${BATIMENTS[b].slice(3)}` : `de ${BATIMENTS[b]}`);
export const phrasePlan = (r: Relation, b: Batiment) => `Sur le plan, qu'est-ce qui est ${RELATION[r]} ${DE(b)} ?`;
export const correctionPlan = (b: Batiment) => `Cherche d'abord ${BATIMENTS[b]} sur le plan, puis regarde à côté.`;

/** Le plan d'un quartier : deux rangées de trois pâtés de maisons, séparées par des rues. */
export function PlanQuartier({ cases, petit }: { cases: Batiment[]; petit?: boolean }) {
  return (
    <svg class={`plan-quartier ${petit ? "petit" : ""}`} viewBox="0 0 228 160" aria-hidden="true">
      <rect x="0" y="0" width="228" height="160" rx="12" fill="#c9ced8" />
      {cases.map((b, i) => {
        const x = 8 + (i % 3) * 74,
          y = 8 + Math.floor(i / 3) * 76;
        return (
          <g key={b}>
            <rect x={x} y={y} width="64" height="68" rx="8" fill={b === "arbre" ? "#bfe8a8" : "#f7f3ec"} {...T} />
            <svg x={x + 4} y={y + 6} width="56" height="56" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(b) }} />
          </g>
        );
      })}
      <path d="M78 6v148M152 6v148M6 80h216" stroke="#fff" stroke-width="2" stroke-dasharray="8 7" />
    </svg>
  );
}

type DonneesReperer = { sorte: "position" | "vue" | "plan"; i?: number; cases?: Batiment[]; ref?: Batiment };
export const HG_SE_REPERER: JeuChoixDef<DonneesReperer, string> = {
  id: "histoire-geo-se-reperer",
  titre: "Se repérer",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesReperer["sorte"][] = couleur === "jaune" ? ["position"] : couleur === "orange" ? ["position", "vue"] : ["position", "vue", "plan", "plan"];
    return serie<DonneesReperer, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "vue") {
        const i = Math.floor(rand() * VUES.length);
        const rep = VUES[i][1];
        return { phrase: phraseVue(VUES[i]), affiche: afficheVue(VUES[i]), reponse: rep, choix: melanger([rep, ...melanger(VUES.filter((_, k) => k !== i), rand).slice(0, 2).map((v) => v[1])], rand), donnees: { sorte, i } };
      }
      if (sorte === "plan") {
        const cases = melanger<Batiment>(["ecole", "boulangerie", "mairie", "piscine", "arbre", "maison"], rand);
        const k = Math.floor(rand() * 6);
        const col = k % 3,
          lig = Math.floor(k / 3);
        const possibles: Array<[Relation, number]> = [];
        if (col > 0) possibles.push(["gauche", k - 1]);
        if (col < 2) possibles.push(["droite", k + 1]);
        if (lig === 1) possibles.push(["dessus", k - 3]);
        if (lig === 0) possibles.push(["dessous", k + 3]);
        const [rel, j] = tirer(possibles, rand);
        const rep = cases[j];
        const leurres = melanger(cases.filter((_b, x) => x !== j && x !== k), rand).slice(0, 2);
        return { phrase: phrasePlan(rel, cases[k]), reponse: rep, choix: melanger([rep, ...leurres], rand), donnees: { sorte, cases, ref: cases[k] } };
      }
      const p = tirer(Object.keys(POSITIONS) as Position[], rand);
      const proches = (a: Position, b: Position) => PROCHES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      const leurres = melanger((Object.keys(POSITIONS) as Position[]).filter((x) => x !== p && !proches(x, p)), rand).filter((x, i, t) => !t.slice(0, i).some((y) => proches(x, y))).slice(0, 2);
      return { phrase: phrasePosition(p), affiche: `Le ballon est ${POSITIONS[p]}.`, reponse: p, choix: melanger([p, ...leurres], rand), donnees: { sorte } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "vue" ? <Dessin id={VUES[q.donnees.i!][0]} classe="dessin-sciences" /> : q.donnees.sorte === "plan" ? <PlanQuartier cases={q.donnees.cases!} /> : consigneSeule()),
  rendreChoix: (x, q) => (q.donnees.sorte === "position" ? <ScenePosition p={x as Position} /> : <Dessin id={x as DessinSciences} />),
  libelle: (x) => (x in POSITIONS ? POSITIONS[x as Position] : x in BATIMENTS ? BATIMENTS[x as Batiment] : x),
  correction: (q) => (q.donnees.sorte === "position" ? correctionPosition(q.reponse as Position) : q.donnees.sorte === "plan" ? correctionPlan(q.donnees.ref!) : correctionVue(VUES[q.donnees.i!])),
  phrases: () => [
    ...(Object.keys(POSITIONS) as Position[]).flatMap((p) => [phrasePosition(p), correctionPosition(p)]),
    ...VUES.flatMap((v) => [phraseVue(v), correctionVue(v)]),
    ...(Object.keys(BATIMENTS) as Batiment[]).flatMap((b) => [correctionPlan(b), ...(Object.keys(RELATION) as Relation[]).map((r) => phrasePlan(r, b))]),
  ],
};

/* =====================================================================
 * Le monde : planisphère, continents, océans, points cardinaux, la France
 * ===================================================================== */

export type Continent = keyof typeof CONTINENTS_SVG;
export const CONTINENTS: Record<Continent, string> = { afrique: "l'Afrique", amerique: "l'Amérique", antarctique: "l'Antarctique", asie: "l'Asie", europe: "l'Europe", oceanie: "l'Océanie" };
type Ocean = "atlantique" | "pacifique" | "indien";
export const OCEANS: Record<Ocean, string> = { atlantique: "l'océan Atlantique", pacifique: "l'océan Pacifique", indien: "l'océan Indien" };
type Lieu = keyof typeof LIEUX;

/** Un planisphère : un continent en couleur, ou un point sur un lieu ; la rose des vents si demandé. */
export function Planisphere({ surligne, repere, point, boussole, petit }: { surligne?: Continent; repere?: Continent; point?: Lieu; boussole?: boolean; petit?: boolean }) {
  const p = point && LIEUX[point];
  return (
    <svg class={`planisphere ${petit ? "petit" : ""}`} viewBox="0 0 360 184" aria-hidden="true">
      <path d={SPHERE} fill="#bfe1f7" stroke="#1f2a3c" stroke-width={petit ? 2 : 1.2} />
      {(Object.keys(CONTINENTS_SVG) as Continent[]).map((c) => (
        <path key={c} d={CONTINENTS_SVG[c]} fill={c === surligne ? "#e0614a" : c === repere ? "#f6c343" : "#e9dfc7"} stroke="#1f2a3c" stroke-width={petit ? 0.9 : 0.6} stroke-linejoin="round" />
      ))}
      {point === "france" && <path d={FRANCE_SVG} fill="#3f7fe0" stroke="#1f2a3c" stroke-width=".6" />}
      {p && (
        <>
          <circle cx={p[0]} cy={p[1]} r={petit ? 16 : 11} fill="#e0453a" fill-opacity=".3" stroke="#fff" stroke-width={petit ? 9 : 6} />
          <circle class="point-corps" cx={p[0]} cy={p[1]} r={petit ? 16 : 11} fill="none" stroke="#e0453a" stroke-width={petit ? 6 : 4} />
        </>
      )}
      {boussole && (
        <g transform="translate(36 150)" font-size="11" font-weight="800" fill="#1f2a3c" text-anchor="middle">
          <path d="M0-20l5 14h-10zM0 20l5-14h-10z" fill="#e0453a" stroke="#1f2a3c" stroke-width="1" />
          <path d="M-20 0l14 5v-10zM20 0l-14 5v-10z" fill="#fff" stroke="#1f2a3c" stroke-width="1" />
          <text y="-23">N</text>
          <text y="31">S</text>
          <text x="-28" y="4">O</text>
          <text x="28" y="4">E</text>
        </g>
      )}
    </svg>
  );
}

const Globe = () => (
  <svg class="objet" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#6fb3ee" {...T} />
    <path d={GLOBE_TERRES} fill="#8fd16a" stroke="#1f2a3c" stroke-width=".5" />
    <ellipse cx="22" cy="20" rx="6" ry="10" transform="rotate(35 22 20)" fill="#fff" opacity=".35" />
  </svg>
);

export const PHRASE_PLANISPHERE = "Lequel de ces dessins est un planisphère ?";
export const PHRASE_GLOBE = "Lequel de ces dessins est un globe ?";
export const CORRECTION_PLANISPHERE = "Le planisphère montre toute la Terre à plat, sur une feuille.";
export const CORRECTION_GLOBE = "Le globe est une boule, comme la Terre.";
export const phraseContinent = (c: Continent) => `Où est ${CONTINENTS[c]} ? Touche la bonne carte.`;
export const correctionContinent = (c: Continent) => `Regarde : ${CONTINENTS[c]} est en rouge sur cette carte.`;
export const phraseOcean = (o: Ocean) => `Où est ${OCEANS[o]} ? Touche la bonne carte.`;
export const correctionOcean = (o: Ocean) => `Regarde : le point rouge est sur ${OCEANS[o]}.`;
export const PHRASE_FRANCE = "Où est la France ? Touche la bonne carte.";
export const CORRECTION_FRANCE = "La France est en Europe : le point rouge est dessus.";
export const PHRASE_PEUPLEMENT = "Où vivent beaucoup, beaucoup de personnes ? Touche la bonne carte.";
export const CORRECTION_PEUPLEMENT = "Beaucoup de personnes vivent en Asie, autour de la Chine et de l'Inde, et en Europe.";
const FOYERS: Lieu[] = ["asie-est", "asie-sud", "europe"];
const DESERTS: Lieu[] = ["sahara", "amazonie", "siberie", "antarctique", "australie", "canada"];
/** Les points cardinaux : la question, le continent à montrer en couleur, la réponse, la correction. */
export const CARDINAUX: Array<[string, Continent | undefined, Continent | Ocean, string]> = [
  ["Quel continent est au nord de l'Afrique ?", "afrique", "europe", "Au nord de l'Afrique, il y a l'Europe."],
  ["Quel continent est au sud de l'Europe ?", "europe", "afrique", "Au sud de l'Europe, il y a l'Afrique."],
  ["Quel continent est à l'est de l'Europe ?", "europe", "asie", "À l'est de l'Europe, il y a l'Asie."],
  ["Quel continent est à l'ouest de l'Europe, de l'autre côté de l'océan Atlantique ?", "europe", "amerique", "À l'ouest, de l'autre côté de l'océan Atlantique, il y a l'Amérique."],
  ["Quel continent est tout au sud de la Terre ?", undefined, "antarctique", "Tout au sud de la Terre, il y a l'Antarctique."],
  ["Quel océan est à l'ouest de l'Afrique ?", "afrique", "atlantique", "À l'ouest de l'Afrique, il y a l'océan Atlantique."],
  ["Quel océan est à l'est de l'Afrique ?", "afrique", "indien", "À l'est de l'Afrique, il y a l'océan Indien."],
];

type DonneesMonde = { sorte: "planisphere" | "continent" | "ocean" | "france" | "peuplement" | "cardinal"; i?: number; globe?: boolean; leurresLieux?: Lieu[] };
const estOcean = (x: string): x is Ocean => x in OCEANS;
export const HG_MONDE: JeuChoixDef<DonneesMonde, string> = {
  id: "histoire-geo-monde",
  titre: "Le monde",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesMonde["sorte"][] = fin(couleur) ? ["continent", "ocean", "france", "peuplement", "cardinal", "cardinal"] : ["planisphere", "continent", "continent", "ocean"];
    const tousContinents = Object.keys(CONTINENTS) as Continent[];
    const tousOceans = Object.keys(OCEANS) as Ocean[];
    return serie<DonneesMonde, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "planisphere") {
        const globe = rand() < 0.4;
        return { phrase: globe ? PHRASE_GLOBE : PHRASE_PLANISPHERE, reponse: globe ? "globe" : "planisphere", choix: melanger(["globe", "planisphere", "plan"], rand), donnees: { sorte, globe } };
      }
      if (sorte === "continent") {
        const c = tirer(tousContinents, rand);
        return { phrase: phraseContinent(c), affiche: `Où est ${CONTINENTS[c]} ?`, reponse: c, choix: melanger([c, ...melanger(tousContinents.filter((x) => x !== c), rand).slice(0, 2)], rand), donnees: { sorte } };
      }
      if (sorte === "ocean") {
        const o = tirer(tousOceans, rand);
        return { phrase: phraseOcean(o), affiche: `Où est ${OCEANS[o]} ?`, reponse: o, choix: melanger(tousOceans, rand), donnees: { sorte } };
      }
      if (sorte === "france") {
        const leurres = melanger<Lieu>(["canada", "australie", "amazonie", "asie-est", "sahara"], rand).slice(0, 2);
        return { phrase: PHRASE_FRANCE, affiche: "Où est la France ?", reponse: "france", choix: melanger(["france", ...leurres], rand), donnees: { sorte } };
      }
      if (sorte === "peuplement") {
        const rep = tirer(FOYERS, rand);
        return { phrase: PHRASE_PEUPLEMENT, affiche: "Où vivent beaucoup de personnes ?", reponse: rep, choix: melanger([rep, ...melanger(DESERTS, rand).slice(0, 2)], rand), donnees: { sorte } };
      }
      const i = Math.floor(rand() * CARDINAUX.length);
      const [phrase, montre, rep] = CARDINAUX[i];
      const autres = estOcean(rep) ? tousOceans.filter((x) => x !== rep) : melanger(tousContinents.filter((x) => x !== rep && x !== montre), rand).slice(0, 2);
      return { phrase, reponse: rep, choix: melanger([rep, ...autres], rand), donnees: { sorte, i } };
    });
  },
  // Les cartes sont les réponses : la question n'a pas de dessin, les cartes prennent la place.
  // Pour les points cardinaux, le continent de départ est en jaune sur chaque carte, avec la rose des vents.
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "planisphere") return x === "globe" ? <Globe /> : x === "plan" ? <PlanQuartier cases={["ecole", "boulangerie", "mairie", "piscine", "arbre", "maison"]} petit /> : <Planisphere petit />;
    const repere = s === "cardinal" ? CARDINAUX[q.donnees.i!][1] : undefined;
    if (s === "ocean" || s === "france" || s === "peuplement" || (s === "cardinal" && estOcean(x))) return <Planisphere point={x as Lieu} repere={repere} boussole={s === "cardinal"} petit />;
    return <Planisphere surligne={x as Continent} repere={repere} boussole={s === "cardinal"} petit />;
  },
  libelle: (x) => (x in CONTINENTS ? CONTINENTS[x as Continent] : estOcean(x) ? OCEANS[x] : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "planisphere") return d.globe ? CORRECTION_GLOBE : CORRECTION_PLANISPHERE;
    if (d.sorte === "continent") return correctionContinent(q.reponse as Continent);
    if (d.sorte === "ocean") return correctionOcean(q.reponse as Ocean);
    if (d.sorte === "france") return CORRECTION_FRANCE;
    if (d.sorte === "peuplement") return CORRECTION_PEUPLEMENT;
    return CARDINAUX[d.i!][3];
  },
  phrases: () => [
    PHRASE_PLANISPHERE,
    PHRASE_GLOBE,
    CORRECTION_PLANISPHERE,
    CORRECTION_GLOBE,
    ...(Object.keys(CONTINENTS) as Continent[]).flatMap((c) => [phraseContinent(c), correctionContinent(c)]),
    ...(Object.keys(OCEANS) as Ocean[]).flatMap((o) => [phraseOcean(o), correctionOcean(o)]),
    PHRASE_FRANCE,
    CORRECTION_FRANCE,
    PHRASE_PEUPLEMENT,
    CORRECTION_PEUPLEMENT,
    ...CARDINAUX.flatMap(([p, , , c]) => [p, c]),
  ],
};
