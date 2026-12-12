import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Sciences et technologie au CP (programme du cycle 2 publié en juin 2026).
// Quatre domaines du programme : la matière et les mesures ; les êtres vivants
// dans leur environnement ; le corps humain et la santé ; les objets techniques.
// L'enfant ne lit pas encore bien : tout passe par la voix du renard et par des
// dessins. Après une erreur, le renard donne la raison, pas seulement la réponse.

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";

/** Pousse n questions sans répéter deux fois de suite la même. */
function serie<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R>, cle: (q: QuestionChoix<D, R>) => string = (q) => q.phrase) {
  const res: QuestionChoix<D, R>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 50) {
    const q = faire();
    if (res.length && cle(res[res.length - 1]) === cle(q)) continue;
    res.push(q);
  }
  return res;
}

/* ---------- Dessins communs ---------- */

export function Dessin({ id, taille }: { id: DessinSciences; taille?: number }) {
  return <svg class="objet" viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(id) }} />;
}

/** Une réponse en image avec son nom écrit dessous (le renard l'a dit dans la consigne). */
function Categorie({ dessins, nom }: { dessins: DessinSciences[]; nom: string }) {
  return (
    <span class="categorie">
      <svg class={dessins.length > 1 ? "groupe" : ""} viewBox={`0 0 ${64 * dessins.length} 64`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: dessins.map((d, i) => `<g transform="translate(${64 * i} 0)">${contenuSciences(d)}</g>`).join("") }} />
      <span class="categorie-nom">{nom}</span>
    </span>
  );
}

/** Un dessin seul, grand, au centre de la question. */
const DessinQuestion = ({ id }: { id: DessinSciences }) => (
  <svg class="dessin-sciences" viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(id) }} />
);

/* =====================================================================
 * Vivant, non vivant, fabriqué par un être vivant — et où vivent les animaux
 * ===================================================================== */

type Etat = "vivant" | "non-vivant" | "fabrique";
interface Chose {
  id: DessinSciences;
  nom: string;
  f?: boolean;
  par?: string;
}
// Les dessins des pictogrammes (pousse, caillou, nid) ne sont jamais demandés : la réponse serait trop facile.
export const VIVANTS: Chose[] = [
  { id: "chat", nom: "le chat" }, { id: "chien", nom: "le chien" }, { id: "lapin", nom: "le lapin" }, { id: "poule", nom: "la poule", f: true },
  { id: "escargot", nom: "l'escargot" }, { id: "oiseau", nom: "l'oiseau" }, { id: "poisson", nom: "le poisson" }, { id: "papillon", nom: "le papillon" },
  { id: "coccinelle", nom: "la coccinelle", f: true }, { id: "grenouille", nom: "la grenouille", f: true }, { id: "ver", nom: "le ver de terre" },
  { id: "fourmi", nom: "la fourmi", f: true }, { id: "ecureuil", nom: "l'écureuil" }, { id: "arbre", nom: "l'arbre" }, { id: "fleur", nom: "la fleur", f: true },
  { id: "champignon", nom: "le champignon" },
];
export const NON_VIVANTS: Chose[] = [
  { id: "eau", nom: "l'eau", f: true }, { id: "soleil", nom: "le soleil" }, { id: "lune", nom: "la lune", f: true }, { id: "etoile", nom: "l'étoile", f: true },
  { id: "neige", nom: "la neige", f: true }, { id: "sel", nom: "le sel" },
];
export const FABRIQUES: Chose[] = [
  { id: "oeuf", nom: "l'œuf", par: "pondu par un être vivant : la poule" }, { id: "lait", nom: "le lait", par: "fabriqué par un être vivant : la vache" },
  { id: "laine", nom: "la laine", f: true, par: "fabriquée par un être vivant : le mouton" }, { id: "miel", nom: "le miel", par: "fabriqué par des êtres vivants : les abeilles" },
  { id: "toile", nom: "la toile d'araignée", f: true, par: "tissée par un être vivant : l'araignée" },
];
const ETATS: Record<Etat, { dessin: DessinSciences; nom: string }> = {
  vivant: { dessin: "pousse", nom: "vivant" },
  "non-vivant": { dessin: "caillou", nom: "non vivant" },
  fabrique: { dessin: "nid", nom: "fabriqué par un être vivant" },
};

type Milieu = "mare" | "sol" | "arbre";
const MILIEUX: Record<Milieu, string> = { mare: "dans la mare", sol: "dans le sol", arbre: "dans les arbres" };
export const HABITANTS: Array<[Chose, Milieu]> = [
  [{ id: "poisson", nom: "le poisson" }, "mare"], [{ id: "grenouille", nom: "la grenouille" }, "mare"], [{ id: "canard", nom: "le canard" }, "mare"],
  [{ id: "ver", nom: "le ver de terre" }, "sol"], [{ id: "fourmi", nom: "la fourmi" }, "sol"],
  [{ id: "ecureuil", nom: "l'écureuil" }, "arbre"], [{ id: "oiseau", nom: "l'oiseau" }, "arbre"],
];

export const PHRASE_VIVANT_2 = (c: Chose) => `Vivant ou non vivant ? ${maj(c.nom)}.`;
export const PHRASE_VIVANT_3 = (c: Chose) => `Vivant, non vivant, ou fabriqué par un être vivant ? ${maj(c.nom)}.`;
export const phraseMilieu = (c: Chose) => `Où vit ${c.nom} ? Dans la mare, dans le sol, ou dans les arbres ?`;
export function correctionEtat(c: Chose, e: Etat): string {
  const il = c.f ? "elle" : "il";
  if (e === "vivant") return `${maj(c.nom)} est ${c.f ? "vivante" : "vivant"} : ${il} naît, ${il} grandit, ${il} se nourrit.`;
  if (e === "non-vivant") return `${maj(c.nom)} n'est pas ${c.f ? "vivante" : "vivant"} : ${il} ne se nourrit pas, ${il} ne fait pas de petits.`;
  return `${maj(c.nom)} n'est pas ${c.f ? "vivante" : "vivant"}, mais ${il} est ${c.par}.`;
}
export const correctionMilieu = (c: Chose, m: Milieu) => `${maj(c.nom)} vit ${MILIEUX[m]}.`;

type DonneesVivant = { chose: Chose; sorte: "etat" | "milieu" };
export const SCIENCES_VIVANT: JeuChoixDef<DonneesVivant, string> = {
  id: "sciences-vivant",
  titre: "Vivant ou pas ?",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const trois = couleur !== "jaune";
    const milieu = couleur === "bleue" || fin(couleur);
    return serie<DonneesVivant, string>(n, () => {
      if (milieu && rand() < 0.35) {
        const [chose, m] = tirer(HABITANTS, rand);
        return { phrase: phraseMilieu(chose), affiche: `Où vit ${chose.nom} ?`, reponse: m, choix: ["mare", "sol", "arbre"], donnees: { chose, sorte: "milieu" } };
      }
      const etats: Etat[] = trois ? ["vivant", "non-vivant", "fabrique"] : ["vivant", "non-vivant"];
      const e = tirer(etats, rand);
      const chose = tirer(e === "vivant" ? VIVANTS : e === "non-vivant" ? NON_VIVANTS : FABRIQUES, rand);
      return { phrase: trois ? PHRASE_VIVANT_3(chose) : PHRASE_VIVANT_2(chose), affiche: trois ? `${maj(chose.nom)} : vivant, non vivant, ou fabriqué par un être vivant ?` : `${maj(chose.nom)} : vivant ou non vivant ?`, reponse: e, choix: etats, donnees: { chose, sorte: "etat" } };
    });
  },
  dessin: (q) => <DessinQuestion id={q.donnees.chose.id} />,
  rendreChoix: (x, q) =>
    q.donnees.sorte === "milieu" ? <Categorie dessins={[x as Milieu]} nom={MILIEUX[x as Milieu]} /> : <Categorie dessins={[ETATS[x as Etat].dessin]} nom={ETATS[x as Etat].nom} />,
  libelle: (x) => (x in ETATS ? ETATS[x as Etat].nom : MILIEUX[x as Milieu]),
  correction: (q) => (q.donnees.sorte === "milieu" ? correctionMilieu(q.donnees.chose, q.reponse as Milieu) : correctionEtat(q.donnees.chose, q.reponse as Etat)),
  phrases: () => [
    ...VIVANTS.flatMap((c) => [PHRASE_VIVANT_2(c), PHRASE_VIVANT_3(c), correctionEtat(c, "vivant")]),
    ...NON_VIVANTS.flatMap((c) => [PHRASE_VIVANT_2(c), PHRASE_VIVANT_3(c), correctionEtat(c, "non-vivant")]),
    ...FABRIQUES.flatMap((c) => [PHRASE_VIVANT_3(c), correctionEtat(c, "fabrique")]),
    ...HABITANTS.flatMap(([c, m]) => [phraseMilieu(c), correctionMilieu(c, m)]),
  ],
};

/* =====================================================================
 * Le corps : les parties du corps, les articulations, plier ou tourner
 * ===================================================================== */

export type Partie = "tete" | "bras" | "main" | "ventre" | "jambe" | "pied" | "cou" | "epaule" | "coude" | "poignet" | "hanche" | "genou" | "cheville";
export const PARTIES: Record<Partie, { nom: string; x: number; y: number }> = {
  tete: { nom: "la tête", x: 50, y: 18 },
  bras: { nom: "le bras", x: 27, y: 59 },
  main: { nom: "la main", x: 16, y: 104 },
  ventre: { nom: "le ventre", x: 50, y: 78 },
  jambe: { nom: "la jambe", x: 41, y: 142 },
  pied: { nom: "le pied", x: 36, y: 163 },
  cou: { nom: "le cou", x: 50, y: 38 },
  epaule: { nom: "l'épaule", x: 33, y: 45 },
  coude: { nom: "le coude", x: 22, y: 74 },
  poignet: { nom: "le poignet", x: 17, y: 96 },
  hanche: { nom: "la hanche", x: 38, y: 98 },
  genou: { nom: "le genou", x: 41, y: 127 },
  cheville: { nom: "la cheville", x: 41, y: 155 },
};
export const PARTIES_SIMPLES: Partie[] = ["tete", "bras", "main", "ventre", "jambe", "pied"];
export const ARTICULATIONS: Partie[] = ["cou", "epaule", "coude", "poignet", "hanche", "genou", "cheville"];
/** Le programme distingue les articulations qui tournent (rotation) et celles qui plient (flexion). */
export const PLIE: Partie[] = ["coude", "genou"];
const TOURNE: Partie[] = ["cou", "epaule", "poignet", "hanche", "cheville"];

/** Un enfant de face ; « point » entoure une partie du corps. */
export function Bonhomme({ point, petit }: { point?: Partie; petit?: boolean }) {
  const peau = "#f2c6a0",
    T = { stroke: "#1f2a3c", "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };
  const membre = (d: string, couleur: string, l = 11) => (
    <>
      <path d={d} fill="none" {...T} stroke-width={l + 3} />
      <path d={d} fill="none" stroke={couleur} stroke-width={l} stroke-linecap="round" stroke-linejoin="round" />
    </>
  );
  const p = point && PARTIES[point];
  return (
    <svg class={`bonhomme ${petit ? "petit" : ""}`} viewBox="0 0 100 172" aria-hidden="true">
      {membre("M34 46L22 74 17 98", peau)}
      {membre("M66 46L78 74 83 98", peau)}
      {membre("M34 46L25 66", "#3f7fe0")}
      {membre("M66 46L75 66", "#3f7fe0")}
      <circle cx="16" cy="104" r="6.5" fill={peau} {...T} stroke-width="1.6" />
      <circle cx="84" cy="104" r="6.5" fill={peau} {...T} stroke-width="1.6" />
      {membre("M41 98L41 128 41 156", peau, 12)}
      {membre("M59 98L59 128 59 156", peau, 12)}
      <path d="M34 162c0-4 3-6 7-6s5 2 5 6z" fill="#e0453a" {...T} stroke-width="1.6" />
      <path d="M54 162c0-4 2-6 5-6s7 2 7 6z" fill="#e0453a" {...T} stroke-width="1.6" />
      <path d="M33 96h34l2 18H53l-3-6-3 6H31z" fill="#2c62bd" {...T} stroke-width="1.6" />
      <path d="M34 44c4-3 28-3 32 0l2 52H32z" fill="#3f7fe0" {...T} stroke-width="1.6" />
      <rect x="45" y="33" width="10" height="9" fill={peau} {...T} stroke-width="1.6" />
      <circle cx="50" cy="20" r="14" fill={peau} {...T} stroke-width="1.6" />
      <path d="M36 18c0-10 8-14 14-14s14 4 14 14c-4-4-10-6-14-4-4-2-10 0-14 4z" fill="#7a4a2a" {...T} stroke-width="1.6" />
      <circle cx="45" cy="21" r="1.6" fill="#1f2a3c" />
      <circle cx="55" cy="21" r="1.6" fill="#1f2a3c" />
      <path d="M46 27c2 2 6 2 8 0" fill="none" {...T} stroke-width="1.4" />
      {p && (
        <>
          <circle cx={p.x} cy={p.y} r={petit ? 10 : 8} fill="#e0453a" fill-opacity="0.3" stroke="#fff" stroke-width={petit ? 8 : 7} />
          <circle class="point-corps" cx={p.x} cy={p.y} r={petit ? 10 : 8} fill="none" stroke="#e0453a" stroke-width={petit ? 5 : 4} />
        </>
      )}
    </svg>
  );
}

export const phraseOuEstPartie = (p: Partie) => `Où est ${PARTIES[p].nom} ? Touche le bon dessin.`;
export const correctionPartie = (p: Partie) => `Regarde : le point rouge montre ${PARTIES[p].nom}.`;
export const phraseMouvement = (p: Partie) => `${maj(PARTIES[p].nom)} : est-ce que ça plie, ou est-ce que ça tourne ?`;
export const correctionMouvement = (p: Partie) => (PLIE.includes(p) ? `${maj(PARTIES[p].nom)} plie et se déplie.` : `${maj(PARTIES[p].nom)} peut tourner.`);

type DonneesCorps = { sorte: "ou" | "mouvement"; partie: Partie };
export const SCIENCES_CORPS: JeuChoixDef<DonneesCorps, string> = {
  id: "sciences-corps",
  titre: "Mon corps",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste: Partie[] = couleur === "jaune" || couleur === "orange" ? PARTIES_SIMPLES : couleur === "verte" ? [...PARTIES_SIMPLES, ...ARTICULATIONS] : ARTICULATIONS;
    const mouvement = fin(couleur);
    return serie<DonneesCorps, string>(n, () => {
      if (mouvement && rand() < 0.4) {
        const p = tirer(rand() < 0.5 ? PLIE : TOURNE, rand);
        return { phrase: phraseMouvement(p), affiche: `${maj(PARTIES[p].nom)} : ça plie ou ça tourne ?`, reponse: PLIE.includes(p) ? "plie" : "tourne", choix: ["plie", "tourne"], donnees: { sorte: "mouvement", partie: p } };
      }
      const p = tirer(liste, rand);
      // Les leurres sont pris dans la même liste, assez loin pour qu'on ne confonde pas les deux points.
      const loin = (a: Partie) => Math.hypot(PARTIES[a].x - PARTIES[p].x, PARTIES[a].y - PARTIES[p].y) > 16;
      const leurres = melanger(liste.filter((x) => x !== p && loin(x)), rand).filter((x, i, a) => a.slice(0, i).every((y) => Math.hypot(PARTIES[y].x - PARTIES[x].x, PARTIES[y].y - PARTIES[x].y) > 16)).slice(0, 2);
      return { phrase: phraseOuEstPartie(p), affiche: `Où est ${PARTIES[p].nom} ?`, reponse: p, choix: melanger([p, ...leurres], rand), donnees: { sorte: "ou", partie: p } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "mouvement" ? <Bonhomme point={q.donnees.partie} /> : <div class="consigne-seule" aria-hidden="true" />),
  rendreChoix: (x, q) => (q.donnees.sorte === "mouvement" ? <Categorie dessins={[x as "plie" | "tourne"]} nom={x === "plie" ? "ça plie" : "ça tourne"} /> : <Bonhomme point={x as Partie} petit />),
  libelle: (x) => (x === "plie" ? "ça plie" : x === "tourne" ? "ça tourne" : PARTIES[x as Partie].nom),
  correction: (q) => (q.donnees.sorte === "mouvement" ? correctionMouvement(q.donnees.partie) : correctionPartie(q.donnees.partie)),
  phrases: () => [
    ...(Object.keys(PARTIES) as Partie[]).flatMap((p) => [phraseOuEstPartie(p), correctionPartie(p)]),
    ...[...PLIE, ...TOURNE].flatMap((p) => [phraseMouvement(p), correctionMouvement(p)]),
  ],
};

/* =====================================================================
 * Les aliments : les familles et leur origine
 * ===================================================================== */

export type Famille = "fruits-legumes" | "viande-poisson-oeufs" | "laitiers" | "feculents" | "matieres-grasses" | "boissons";
export const FAMILLES: Record<Famille, string> = {
  "fruits-legumes": "les fruits et légumes",
  "viande-poisson-oeufs": "la viande, le poisson et les œufs",
  laitiers: "les produits laitiers",
  feculents: "les féculents",
  "matieres-grasses": "les matières grasses",
  boissons: "les boissons",
};
const NOM_COURT: Record<Famille, string> = {
  "fruits-legumes": "fruits et légumes",
  "viande-poisson-oeufs": "viande, poisson, œufs",
  laitiers: "produits laitiers",
  feculents: "féculents",
  "matieres-grasses": "matières grasses",
  boissons: "boissons",
};
type Origine = "animal" | "plante" | "mineral";
interface Aliment {
  id: DessinSciences;
  nom: string;
  /** Le sel n'est rangé dans aucune famille : il ne sert qu'aux questions d'origine. */
  famille: Famille | null;
  origine: Origine;
  /** Ce qu'on dit de son origine quand elle ne se voit pas. */
  pourquoi?: string;
}
export const ALIMENTS: Aliment[] = [
  { id: "pomme", nom: "la pomme", famille: "fruits-legumes", origine: "plante" },
  { id: "banane", nom: "la banane", famille: "fruits-legumes", origine: "plante" },
  { id: "poire", nom: "la poire", famille: "fruits-legumes", origine: "plante" },
  { id: "cerise", nom: "la cerise", famille: "fruits-legumes", origine: "plante" },
  { id: "tomate", nom: "la tomate", famille: "fruits-legumes", origine: "plante" },
  { id: "carotte", nom: "la carotte", famille: "fruits-legumes", origine: "plante" },
  { id: "fraise", nom: "la fraise", famille: "fruits-legumes", origine: "plante" },
  { id: "viande", nom: "la viande", famille: "viande-poisson-oeufs", origine: "animal" },
  { id: "poisson", nom: "le poisson", famille: "viande-poisson-oeufs", origine: "animal" },
  { id: "oeuf", nom: "l'œuf", famille: "viande-poisson-oeufs", origine: "animal", pourquoi: "il est pondu par la poule" },
  { id: "lait", nom: "le lait", famille: "laitiers", origine: "animal", pourquoi: "il vient de la vache" },
  { id: "fromage", nom: "le fromage", famille: "laitiers", origine: "animal", pourquoi: "il est fait avec du lait" },
  { id: "yaourt", nom: "le yaourt", famille: "laitiers", origine: "animal", pourquoi: "il est fait avec du lait" },
  { id: "pain", nom: "le pain", famille: "feculents", origine: "plante", pourquoi: "il est fait avec du blé" },
  { id: "pates", nom: "les pâtes", famille: "feculents", origine: "plante", pourquoi: "elles sont faites avec du blé" },
  { id: "pommeDeTerre", nom: "la pomme de terre", famille: "feculents", origine: "plante" },
  { id: "beurre", nom: "le beurre", famille: "matieres-grasses", origine: "animal", pourquoi: "il est fait avec du lait" },
  { id: "huile", nom: "l'huile", famille: "matieres-grasses", origine: "plante", pourquoi: "elle est faite avec des olives ou des graines" },
  { id: "bouteille", nom: "l'eau", famille: "boissons", origine: "mineral", pourquoi: "vient de la nature, ni d'un animal ni d'une plante" },
  { id: "sel", nom: "le sel", famille: null, origine: "mineral", pourquoi: "vient de la mer ou des roches" },
];
const A_RANGER = ALIMENTS.filter((a) => a.famille !== null);
const ORIGINES: Record<Origine, { dessin: DessinSciences; nom: string; dit: string }> = {
  animal: { dessin: "vache", nom: "animal", dit: "d'un animal" },
  plante: { dessin: "epi", nom: "plante", dit: "d'une plante" },
  mineral: { dessin: "caillou", nom: "minéral", dit: "de la nature, sans être ni un animal ni une plante : c'est un minéral" },
};
/** Les dessins qui représentent une famille sur sa carte (jamais l'aliment demandé). */
function exemples(famille: Famille, sauf: DessinSciences): DessinSciences[] {
  if (famille === "boissons") return ["eau", "tasse"];
  // Un fruit et un légume pour « fruits et légumes » ; sinon, les deux premiers de la famille.
  if (famille === "fruits-legumes") return [sauf === "pomme" ? "cerise" : "pomme", sauf === "carotte" ? "tomate" : "carotte"];
  return A_RANGER.filter((a) => a.famille === famille && a.id !== sauf).map((a) => a.id).slice(0, 2);
}

const TIRAGE_FAMILLES: Famille[] = ["fruits-legumes", "fruits-legumes", "viande-poisson-oeufs", "viande-poisson-oeufs", "laitiers", "laitiers", "feculents", "feculents", "matieres-grasses", "boissons"];

export const phraseFamille = (a: Aliment) => `Dans quelle famille ranges-tu ${a.nom} ?`;
export const correctionFamille = (a: Aliment) => `${maj(a.nom)} ${a.id === "pates" ? "vont" : "va"} avec ${FAMILLES[a.famille!]}.`;
export const phraseOrigine = (a: Aliment) => `D'où ${a.id === "pates" ? "viennent" : "vient"} ${a.nom} ? D'un animal, d'une plante, ou d'un minéral ?`;
export const correctionOrigine = (a: Aliment) =>
  a.origine === "mineral" ? `${maj(a.nom)} ${a.pourquoi} : c'est un minéral.` : `${maj(a.nom)} ${a.id === "pates" ? "viennent" : "vient"} ${ORIGINES[a.origine].dit}${a.pourquoi ? ` : ${a.pourquoi}` : ""}.`;

type DonneesAliment = { aliment: Aliment; sorte: "famille" | "origine"; cartes?: Record<string, DessinSciences[]> };
export const SCIENCES_ALIMENTS: JeuChoixDef<DonneesAliment, string> = {
  id: "sciences-aliments",
  titre: "Les familles d'aliments",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    serie<DonneesAliment, string>(n, () => {
      if (fin(couleur) && rand() < 0.45) {
        const aliment = tirer(ALIMENTS, rand);
        return { phrase: phraseOrigine(aliment), affiche: `D'où vient ${aliment.nom} ?`, reponse: aliment.origine, choix: ["animal", "plante", "mineral"], donnees: { aliment, sorte: "origine" } };
      }
      // D'abord la famille, puis l'aliment : sinon les fruits reviendraient sans cesse. Les familles
      // d'un ou deux aliments (l'eau ; le beurre et l'huile) reviennent moins souvent pour ne pas lasser.
      const famille = tirer(TIRAGE_FAMILLES, rand);
      const aliment = tirer(A_RANGER.filter((a) => a.famille === famille), rand);
      const autres = melanger((Object.keys(FAMILLES) as Famille[]).filter((x) => x !== aliment.famille), rand).slice(0, 2);
      const choix = melanger([aliment.famille!, ...autres], rand);
      const cartes = Object.fromEntries(choix.map((fa) => [fa, exemples(fa, aliment.id)]));
      return { phrase: phraseFamille(aliment), affiche: `Dans quelle famille ranges-tu ${aliment.nom} ?`, reponse: aliment.famille!, choix, donnees: { aliment, sorte: "famille", cartes } };
    }),
  dessin: (q) => <DessinQuestion id={q.donnees.aliment.id} />,
  rendreChoix: (x, q) =>
    q.donnees.sorte === "origine" ? <Categorie dessins={[ORIGINES[x as Origine].dessin]} nom={ORIGINES[x as Origine].nom} /> : <Categorie dessins={q.donnees.cartes![x]} nom={NOM_COURT[x as Famille]} />,
  libelle: (x) => (x in ORIGINES ? ORIGINES[x as Origine].nom : NOM_COURT[x as Famille]),
  correction: (q) => (q.donnees.sorte === "origine" ? correctionOrigine(q.donnees.aliment) : correctionFamille(q.donnees.aliment)),
  phrases: () => [...A_RANGER.flatMap((a) => [phraseFamille(a), correctionFamille(a)]), ...ALIMENTS.flatMap((a) => [phraseOrigine(a), correctionOrigine(a)])],
};

/* =====================================================================
 * La balance : plus lourd, plus léger
 * ===================================================================== */

interface Pesee {
  id: DessinSciences;
  nom: string;
  f?: boolean;
  /** Masse approximative en grammes : sert seulement à savoir qui est le plus lourd. */
  g: number;
}
export const A_PESER: Pesee[] = [
  { id: "plume", nom: "la plume", f: true, g: 1 },
  { id: "ballon", nom: "le ballon", g: 3 },
  { id: "bille", nom: "la bille", f: true, g: 6 },
  { id: "cle", nom: "la clé", f: true, g: 15 },
  { id: "cuillere", nom: "la cuillère", f: true, g: 35 },
  { id: "pomme", nom: "la pomme", f: true, g: 150 },
  { id: "tasse", nom: "la tasse", f: true, g: 250 },
  { id: "livre", nom: "le livre", g: 450 },
  { id: "caillou", nom: "le caillou", g: 900 },
];
/** Deux objets ne sont comparés que si leurs masses sont nettement différentes. */
const nettement = (a: Pesee, b: Pesee) => Math.max(a.g, b.g) / Math.min(a.g, b.g) >= 1.6;

export const PHRASE_LOURD = "Quel objet est le plus lourd ?";
export const PHRASE_LEGER = "Quel objet est le plus léger ?";
export const PHRASE_LOURD_3 = "Les deux balances t'aident. Quel est l'objet le plus lourd des trois ?";
export const PHRASE_LEGER_3 = "Les deux balances t'aident. Quel est l'objet le plus léger des trois ?";
export const correctionLourd = (p: Pesee) => `${maj(p.nom)} est ${p.f ? "la plus lourde" : "le plus lourd"} : son plateau descend.`;
export const correctionLeger = (p: Pesee) => `${maj(p.nom)} est ${p.f ? "la plus légère" : "le plus léger"} : son plateau monte.`;
export const correctionLourd3 = (p: Pesee) => `${maj(p.nom)} est ${p.f ? "la plus lourde" : "le plus lourd"} des trois.`;
export const correctionLeger3 = (p: Pesee) => `${maj(p.nom)} est ${p.f ? "la plus légère" : "le plus léger"} des trois.`;

/** Une balance de Roberval : les objets sont posés sur les plateaux, le plus lourd descend. */
function Balance({ gauche, droite, y = 0 }: { gauche: Pesee; droite: Pesee; y?: number }) {
  const a = gauche.g > droite.g ? 8 : -8; // inclinaison en degrés : positif, la gauche descend
  const r = (a * Math.PI) / 180,
    L = 86,
    cx = 130,
    cy = 128;
  const g = { x: cx - L * Math.cos(r), y: cy + L * Math.sin(r) },
    d = { x: cx + L * Math.cos(r), y: cy - L * Math.sin(r) };
  const T = { stroke: "#1f2a3c", "stroke-width": 2, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };
  const plateau = (p: { x: number; y: number }, objet: Pesee) => (
    <g>
      <rect x={p.x - 4} y={p.y - 16} width="8" height="16" fill="#8794a8" {...T} />
      <path d={`M${p.x - 40} ${p.y - 22}h80c-3 7-12 10-40 10s-37-3-40-10z`} fill="#c9d6e2" {...T} />
      <svg x={p.x - 36} y={p.y - 92} width="72" height="72" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(objet.id) }} />
    </g>
  );
  return (
    <g transform={`translate(0 ${y})`}>
      <path d={`M92 ${cy + 46}l10-14h56l10 14z`} fill="#8a5a34" {...T} />
      <rect x="124" y={cy} width="12" height="34" fill="#b5794a" {...T} />
      {plateau(g, gauche)}
      {plateau(d, droite)}
      <path d={`M${g.x} ${g.y}L${d.x} ${d.y}`} stroke="#1f2a3c" stroke-width="10" stroke-linecap="round" />
      <path d={`M${g.x} ${g.y}L${d.x} ${d.y}`} stroke="#9a6238" stroke-width="7" stroke-linecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#f6c343" {...T} />
    </g>
  );
}

type DonneesBalance = { objets: Pesee[]; sorte: "deux" | "trois"; lourd: boolean };
export const SCIENCES_BALANCE: JeuChoixDef<DonneesBalance, string> = {
  id: "sciences-balance",
  titre: "Plus lourd, plus léger",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    serie<DonneesBalance, string>(
      n,
      () => {
        const lourd = rand() < 0.6;
        if (fin(couleur) && rand() < 0.5) {
          // Trois objets : a < b < c, deux pesées (a contre b, b contre c).
          let t: Pesee[];
          do t = melanger(A_PESER, rand).slice(0, 3).sort((x, y) => x.g - y.g);
          while (!nettement(t[0], t[1]) || !nettement(t[1], t[2]));
          const rep = lourd ? t[2] : t[0];
          return { phrase: lourd ? PHRASE_LOURD_3 : PHRASE_LEGER_3, affiche: lourd ? "Le plus lourd des trois ?" : "Le plus léger des trois ?", reponse: rep.id, choix: melanger(t.map((p) => p.id), rand), donnees: { objets: t, sorte: "trois", lourd } };
        }
        let a: Pesee, b: Pesee;
        do [a, b] = melanger(A_PESER, rand);
        while (!nettement(a, b));
        const rep = (a.g > b.g) === lourd ? a : b;
        return { phrase: lourd ? PHRASE_LOURD : PHRASE_LEGER, reponse: rep.id, choix: [a.id, b.id], donnees: { objets: [a, b], sorte: "deux", lourd } };
      },
      (q) => q.reponse,
    ),
  dessin: (q) => {
    const o = q.donnees.objets;
    if (q.donnees.sorte === "deux")
      return (
        <svg class="balance" viewBox="0 0 260 180" aria-hidden="true">
          <Balance gauche={o[0]} droite={o[1]} />
        </svg>
      );
    // Les deux pesées, dans un ordre mélangé pour ne pas donner la réponse par la place.
    const [p1, p2] = q.donnees.objets[0].id < q.donnees.objets[2].id ? [[o[1], o[0]], [o[2], o[1]]] : [[o[2], o[1]], [o[0], o[1]]];
    return (
      <svg class="balance deux-balances" viewBox="0 0 260 360" aria-hidden="true">
        <Balance gauche={p1[0]} droite={p1[1]} />
        <Balance gauche={p2[0]} droite={p2[1]} y={180} />
      </svg>
    );
  },
  rendreChoix: (x) => <Dessin id={x as DessinSciences} />,
  libelle: (x) => A_PESER.find((p) => p.id === x)?.nom ?? x,
  correction: (q) => {
    const p = A_PESER.find((o) => o.id === q.reponse)!;
    if (q.donnees.sorte === "trois") return q.donnees.lourd ? correctionLourd3(p) : correctionLeger3(p);
    return q.donnees.lourd ? correctionLourd(p) : correctionLeger(p);
  },
  phrases: () => [PHRASE_LOURD, PHRASE_LEGER, PHRASE_LOURD_3, PHRASE_LEGER_3, ...A_PESER.flatMap((p) => [correctionLourd(p), correctionLeger(p), correctionLourd3(p), correctionLeger3(p)])],
};

/* =====================================================================
 * L'eau liquide ou solide
 * ===================================================================== */

export const EAUX: Array<{ id: DessinSciences; dans: string; etat: "liquide" | "solide" }> = [
  { id: "pluie", dans: "dans la pluie", etat: "liquide" },
  { id: "mer", dans: "dans la mer", etat: "liquide" },
  { id: "cascade", dans: "dans la cascade", etat: "liquide" },
  { id: "riviere", dans: "dans la rivière", etat: "liquide" },
  { id: "bouteille", dans: "dans la bouteille", etat: "liquide" },
  { id: "neige", dans: "dans la neige", etat: "solide" },
  { id: "grele", dans: "dans la grêle", etat: "solide" },
  { id: "glacons", dans: "dans les glaçons", etat: "solide" },
  { id: "glacier", dans: "dans le glacier", etat: "solide" },
  { id: "banquise", dans: "dans la banquise", etat: "solide" },
  { id: "bonhommeDeNeige", dans: "dans le bonhomme de neige", etat: "solide" },
];
export const phraseEau = (e: (typeof EAUX)[number]) => `${maj(e.dans)}, l'eau est-elle liquide ou solide ?`;
export const correctionEau = (e: (typeof EAUX)[number]) => (e.etat === "liquide" ? `${maj(e.dans)}, l'eau est liquide : elle coule.` : `${maj(e.dans)}, l'eau est solide : c'est de la glace, elle garde sa forme.`);

export const SCIENCES_EAU: JeuChoixDef<{ eau: (typeof EAUX)[number] }, string> = {
  id: "sciences-eau",
  titre: "Liquide ou solide ?",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    serie<{ eau: (typeof EAUX)[number] }, string>(n, () => {
      const eau = tirer(EAUX, rand);
      return { phrase: phraseEau(eau), affiche: `${maj(eau.dans)}, l'eau est…`, reponse: eau.etat, choix: ["liquide", "solide"], donnees: { eau } };
    }),
  dessin: (q) => <DessinQuestion id={q.donnees.eau.id} />,
  rendreChoix: (x) => <Categorie dessins={[x as "liquide" | "solide"]} nom={x} />,
  libelle: (x) => x,
  correction: (q) => correctionEau(q.donnees.eau),
  phrases: () => EAUX.flatMap((e) => [phraseEau(e), correctionEau(e)]),
};

/* =====================================================================
 * Le thermomètre
 * ===================================================================== */

export const PHRASE_THERMOMETRE = "Quelle température montre le thermomètre ?";
export const correctionThermometre = (t: number) => `Le liquide rouge s'arrête à ${t} : il fait ${t} degré${t > 1 ? "s" : ""}.`;
const ecrireDegres = (t: number) => `${t} °C`;

/** Un thermomètre à liquide gradué de 0 à 40 °C, un trait par degré. */
export function Thermometre({ t }: { t: number }) {
  const y = (v: number) => 232 - v * 5;
  const T = { stroke: "#1f2a3c", "stroke-width": 2, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };
  return (
    <svg class="thermometre" viewBox="0 0 140 290" aria-hidden="true">
      <rect x="58" y="10" width="64" height="244" rx="12" fill="#f7f3ec" {...T} />
      <path d={`M80 ${y(42)}v${y(0) - y(42) + 20}`} stroke="#1f2a3c" stroke-width="13" stroke-linecap="round" />
      <path d={`M80 ${y(42)}v${y(0) - y(42) + 20}`} stroke="#ffffff" stroke-width="9" stroke-linecap="round" />
      <circle cx="80" cy="262" r="16" fill="#e0453a" {...T} />
      <path d={`M80 ${y(t)}V258`} stroke="#e0453a" stroke-width="9" stroke-linecap={t > 0 ? "round" : "butt"} />
      <circle cx="75" cy="257" r="4" fill="#fff" opacity=".5" />
      {Array.from({ length: 41 }, (_, v) => (
        <path key={v} d={`M${v % 10 === 0 ? 89 : 89} ${y(v)}h${v % 10 === 0 ? 16 : v % 5 === 0 ? 11 : 6}`} stroke="#1f2a3c" stroke-width={v % 10 === 0 ? 2 : 1.2} />
      ))}
      {[0, 10, 20, 30, 40].map((v) => (
        <text key={v} x="48" y={y(v) + 6} text-anchor="end" font-size="17" font-weight="700" fill="#1f2a3c">
          {v}
        </text>
      ))}
      <text x="108" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#1f2a3c">°C</text>
    </svg>
  );
}

export const SCIENCES_THERMOMETRE: JeuChoixDef<null, number> = {
  id: "sciences-thermometre",
  titre: "Le thermomètre",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const pas = fin(couleur) ? 1 : couleur === "bleue" ? 5 : 10;
    return serie<null, number>(n, () => {
      const t = pas * Math.floor(rand() * (40 / pas + 1));
      // Les leurres typiques : une graduation de trop ou de moins, ou la dizaine voisine.
      const ecarts = pas === 1 ? [1, 2, 5, 10] : pas === 5 ? [5, 10] : [10, 20];
      const leurres = melanger(ecarts.flatMap((e) => [t - e, t + e]).filter((v) => v >= 0 && v <= 40), rand).slice(0, 2);
      return { phrase: PHRASE_THERMOMETRE, reponse: t, choix: melanger([t, ...leurres], rand), donnees: null };
    }, (q) => String(q.reponse));
  },
  dessin: (q) => <Thermometre t={q.reponse} />,
  rendreChoix: (x) => <span class="degres">{ecrireDegres(x)}</span>,
  libelle: (x) => `${x} degrés`,
  correction: (q) => correctionThermometre(q.reponse),
  phrases: () => [PHRASE_THERMOMETRE, ...Array.from({ length: 41 }, (_, t) => correctionThermometre(t))],
};

/* =====================================================================
 * Les objets techniques : fabriqué ou naturel, à quoi ça sert, avec quoi
 * ===================================================================== */

export const NATURELS: Chose[] = [
  { id: "branche", nom: "la branche", f: true }, { id: "caillou", nom: "le caillou" }, { id: "feuille", nom: "la feuille", f: true },
  { id: "coquillage", nom: "le coquillage" }, { id: "plume", nom: "la plume", f: true }, { id: "pommeDePin", nom: "la pomme de pin", f: true },
];
export const OBJETS_FABRIQUES: Chose[] = [
  { id: "crayon", nom: "le crayon" }, { id: "livre", nom: "le livre" }, { id: "gomme", nom: "la gomme", f: true }, { id: "regle", nom: "la règle", f: true },
  { id: "ballon", nom: "le ballon" }, { id: "tasse", nom: "la tasse", f: true }, { id: "cle", nom: "la clé", f: true }, { id: "ciseaux", nom: "les ciseaux" },
  { id: "parapluie", nom: "le parapluie" }, { id: "velo", nom: "le vélo" },
];
export const BESOINS: Array<[string, DessinSciences, string]> = [
  ["Il pleut. Que prends-tu pour rester au sec ?", "parapluie", "Le parapluie protège de la pluie."],
  ["Il fait très froid. Que mets-tu sur ta tête ?", "bonnet", "Le bonnet tient la tête au chaud."],
  ["Il fait nuit noire. Que prends-tu pour voir ?", "lampe", "La lampe torche éclaire dans le noir."],
  ["Tu veux découper une feuille de papier. Que prends-tu ?", "ciseaux", "Les ciseaux servent à découper."],
  ["Tu veux tracer un trait bien droit. Que prends-tu ?", "regle", "La règle sert à tracer des traits droits."],
  ["L'école est loin. Que prends-tu pour aller plus vite qu'à pied ?", "velo", "Le vélo permet d'aller plus vite qu'à pied."],
  ["Tu veux boire ton lait chaud. Que prends-tu ?", "tasse", "La tasse sert à boire."],
  ["Ton dessin au crayon a un trait en trop. Que prends-tu pour l'effacer ?", "gomme", "La gomme sert à effacer le crayon."],
  ["La porte de la maison est fermée. Que prends-tu pour l'ouvrir ?", "cle", "La clé sert à ouvrir la porte."],
];
type Matiere = "mouton" | "buche" | "argile";
const MATIERES: Record<Matiere, string> = { mouton: "la laine du mouton", buche: "le bois", argile: "l'argile" };
const AVEC: Record<Matiere, string> = { mouton: "la laine du mouton", buche: "du bois", argile: "de l'argile" };
export const FABRICATIONS: Array<[Chose, Matiere]> = [
  [{ id: "pull", nom: "le pull" }, "mouton"],
  [{ id: "cuillere", nom: "la cuillère de cuisine", f: true }, "buche"],
  [{ id: "tuile", nom: "la tuile du toit", f: true }, "argile"],
];

export const phraseNature = (c: Chose) => `${maj(c.nom)} : fabriqué par l'humain, ou trouvé dans la nature ?`;
export const correctionNature = (c: Chose, humain: boolean) =>
  humain ? `${maj(c.nom)} ${c.id === "ciseaux" ? "sont fabriqués" : c.f ? "est fabriquée" : "est fabriqué"} par l'humain : c'est un objet technique.` : `${maj(c.nom)} ${c.f ? "est trouvée" : "est trouvé"} dans la nature : personne ne l'a fabriqué${c.f ? "e" : ""}.`;
export const phraseMatiere = (c: Chose) => `Avec quoi fabrique-t-on ${c.nom} ?`;
export const correctionMatiere = (c: Chose, m: Matiere) => `${maj(c.nom)} ${c.f ? "est fabriquée" : "est fabriqué"} avec ${AVEC[m]}.`;

type DonneesObjet = { sorte: "nature" | "besoin" | "matiere"; chose?: Chose; besoin?: number };
export const SCIENCES_OBJETS: JeuChoixDef<DonneesObjet, string> = {
  id: "sciences-objets",
  titre: "Les objets",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesObjet["sorte"][] = couleur === "jaune" || couleur === "orange" ? ["nature"] : fin(couleur) ? ["nature", "besoin", "matiere"] : ["nature", "besoin"];
    return serie<DonneesObjet, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "besoin") {
        const i = Math.floor(rand() * BESOINS.length);
        const [phrase, rep] = BESOINS[i];
        const leurres = melanger(BESOINS.filter((b) => b[1] !== rep).map((b) => b[1]), rand).slice(0, 2);
        return { phrase, reponse: rep, choix: melanger([rep, ...leurres], rand), donnees: { sorte, besoin: i } };
      }
      if (sorte === "matiere") {
        const [chose, m] = tirer(FABRICATIONS, rand);
        return { phrase: phraseMatiere(chose), reponse: m, choix: ["mouton", "buche", "argile"], donnees: { sorte, chose } };
      }
      const humain = rand() < 0.5;
      const chose = tirer(humain ? OBJETS_FABRIQUES : NATURELS, rand);
      return { phrase: phraseNature(chose), affiche: "Fabriqué par l'humain, ou trouvé dans la nature ?", reponse: humain ? "humain" : "nature", choix: ["humain", "nature"], donnees: { sorte, chose } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "besoin" ? <div class="consigne-seule" aria-hidden="true" /> : <DessinQuestion id={q.donnees.chose!.id} />),
  rendreChoix: (x, q) =>
    q.donnees.sorte === "nature" ? (
      <Categorie dessins={[x === "humain" ? "marteau" : "arbre"]} nom={x === "humain" ? "fabriqué par l'humain" : "dans la nature"} />
    ) : q.donnees.sorte === "matiere" ? (
      <Categorie dessins={[x as Matiere]} nom={MATIERES[x as Matiere]} />
    ) : (
      <Dessin id={x as DessinSciences} />
    ),
  libelle: (x) => (x === "humain" ? "fabriqué par l'humain" : x === "nature" ? "dans la nature" : x in MATIERES ? MATIERES[x as Matiere] : x),
  correction: (q) =>
    q.donnees.sorte === "besoin" ? BESOINS[q.donnees.besoin!][2] : q.donnees.sorte === "matiere" ? correctionMatiere(q.donnees.chose!, q.reponse as Matiere) : correctionNature(q.donnees.chose!, q.reponse === "humain"),
  phrases: () => [
    ...OBJETS_FABRIQUES.flatMap((c) => [phraseNature(c), correctionNature(c, true)]),
    ...NATURELS.flatMap((c) => [phraseNature(c), correctionNature(c, false)]),
    ...BESOINS.flatMap(([p, , c]) => [p, c]),
    ...FABRICATIONS.flatMap(([c, m]) => [phraseMatiere(c), correctionMatiere(c, m)]),
  ],
};

/* =====================================================================
 * Les bons gestes : la santé et l'environnement
 * ===================================================================== */

// Le programme demande d'aborder la santé sans culpabiliser : on part toujours
// d'une situation de la journée et on cherche ce qui aide, jamais ce qui est « mal ».
export const GESTES: Array<[string, DessinSciences, string]> = [
  ["Tu vas passer à table. Que fais-tu avant de manger ?", "savon", "Avant de manger, on se lave les mains avec du savon."],
  ["Tu as fini ton repas du soir. Que fais-tu ?", "brosse", "Après le repas, on se brosse les dents."],
  ["La journée est finie, c'est le soir. De quoi ton corps a-t-il besoin ?", "lit", "Le sommeil aide ton corps à se reposer et à grandir."],
  ["Tu as joué dans la boue. Que fais-tu en rentrant à la maison ?", "baignoire", "On se lave le corps pour rester propre."],
  ["Tu as envie de courir et de jouer dans la cour. Que prends-tu ?", "ballon", "Bouger et jouer chaque jour aide ton corps à rester en forme."],
  ["La bouteille en plastique est vide. Où la jettes-tu ?", "poubelle", "La bouteille va dans la poubelle de tri : elle sera recyclée."],
  ["Tu sors de ta chambre. La lumière est restée allumée. Que fais-tu ?", "interrupteur", "On éteint la lumière en sortant : on économise l'énergie."],
  ["Tu te brosses les dents. Que fais-tu du robinet ?", "robinet", "On ferme le robinet pendant le brossage : on économise l'eau."],
];

const SE_LAVER: DessinSciences[] = ["savon", "brosse", "baignoire", "robinet"];

export const SCIENCES_GESTES: JeuChoixDef<{ i: number }, string> = {
  id: "sciences-gestes",
  titre: "Les bons gestes",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    serie<{ i: number }, string>(n, () => {
      const i = Math.floor(rand() * GESTES.length);
      const rep = GESTES[i][1];
      // Le savon, la brosse à dents, la baignoire et le robinet servent tous à se laver : quand
      // la réponse en fait partie, les autres ne sont jamais proposés (deux réponses seraient justes).
      const lies = (x: DessinSciences) => SE_LAVER.includes(rep) && SE_LAVER.includes(x);
      const leurres = melanger(GESTES.map((g) => g[1]).filter((x) => x !== rep && !lies(x)), rand).slice(0, 2);
      return { phrase: GESTES[i][0], reponse: rep, choix: melanger([rep, ...leurres], rand), donnees: { i } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Dessin id={x as DessinSciences} />,
  libelle: (x) => ({ savon: "le savon", brosse: "la brosse à dents", lit: "le lit", baignoire: "la baignoire", ballon: "le ballon", poubelle: "la poubelle de tri", interrupteur: "l'interrupteur", robinet: "le robinet" })[x] ?? x,
  correction: (q) => GESTES[q.donnees.i][2],
  phrases: () => GESTES.flatMap(([p, , c]) => [p, c]),
};
