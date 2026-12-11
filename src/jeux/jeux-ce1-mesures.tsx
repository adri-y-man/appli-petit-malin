import { entre, melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Jeux du CE1 pour les grandeurs, la géométrie dans l'espace et les rangs
// (annexe 4 du BO n°41 du 31 octobre 2024). Tout ce que dit le renard vient
// de banques fermées : la voix est générée à l'avance.

const tirer = <T,>(t: T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const majuscule = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Générateur à graine : les banques d'énoncés sont toujours les mêmes. */
const graine = (s: number): Rand => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/* ---------- Mesurer et peser (CE1, grandeurs) ---------- */
// Programme : « L'élève sait dire si la longueur d'une trousse est plutôt 2 cm,
// 20 cm ou 2 m » ; « 1 m = 100 cm et 1 km = 1 000 m » ; « 1 m + 46 cm = 146 cm » ;
// « un paquet de sucre pèse 1 kg et un sachet de levure environ 10 g » ;
// « ordonner quatre masses : 1 kg et 300 g ; 1 000 g ; 50 kg ; 2 kg et 100 g ».

interface Estimation {
  objet: string;
  verbe: "mesure" | "pèse";
  reponse: string;
  leurres: [string, string];
}
const LONGUEURS: Estimation[] = [
  { objet: "une trousse", verbe: "mesure", reponse: "20 cm", leurres: ["2 cm", "2 m"] },
  { objet: "un crayon neuf", verbe: "mesure", reponse: "18 cm", leurres: ["18 m", "1 cm"] },
  { objet: "une porte", verbe: "mesure", reponse: "2 m", leurres: ["2 cm", "20 m"] },
  { objet: "une gomme", verbe: "mesure", reponse: "4 cm", leurres: ["4 m", "40 cm"] },
  { objet: "un bus", verbe: "mesure", reponse: "12 m", leurres: ["12 cm", "120 m"] },
  { objet: "une table de classe", verbe: "mesure", reponse: "1 m", leurres: ["1 cm", "10 m"] },
  { objet: "une fourmi", verbe: "mesure", reponse: "5 mm", leurres: ["5 cm", "5 m"] },
  { objet: "un terrain de football", verbe: "mesure", reponse: "100 m", leurres: ["100 cm", "10 m"] },
];
const MASSES: Estimation[] = [
  { objet: "un paquet de sucre", verbe: "pèse", reponse: "1 kg", leurres: ["1 g", "100 kg"] },
  { objet: "un sachet de levure", verbe: "pèse", reponse: "10 g", leurres: ["10 kg", "1 kg"] },
  { objet: "une pomme", verbe: "pèse", reponse: "150 g", leurres: ["150 kg", "15 kg"] },
  { objet: "un enfant de CE1", verbe: "pèse", reponse: "25 kg", leurres: ["25 g", "250 kg"] },
  { objet: "une plume", verbe: "pèse", reponse: "1 g", leurres: ["1 kg", "10 kg"] },
  { objet: "un cartable rempli", verbe: "pèse", reponse: "3 kg", leurres: ["3 g", "30 kg"] },
  { objet: "une voiture", verbe: "pèse", reponse: "1 000 kg", leurres: ["1 000 g", "10 kg"] },
];
export const phraseEstimation = (e: Estimation) => `Combien ${e.verbe} ${e.objet}, à peu près ?`;
const UNITES: Record<string, [string, string]> = { mm: ["millimètre", "millimètres"], cm: ["centimètre", "centimètres"], m: ["mètre", "mètres"], g: ["gramme", "grammes"], kg: ["kilo", "kilos"] };
/** « 20 cm » se dit « 20 centimètres », « 1 kg » se dit « 1 kilo ». */
export const enMots = (mesure: string) => {
  const [, nombre, unite] = mesure.match(/^([\d ]+) (\w+)$/)!;
  return `${nombre} ${UNITES[unite][nombre === "1" ? 0 : 1]}`;
};
export const correctionEstimation = (e: Estimation) => `Presque ! ${majuscule(e.objet)} ${e.verbe} environ ${enMots(e.reponse)}.`;

export const PHRASE_CONVERSION_CM = "Combien de centimètres en tout ?";
export const PHRASE_CONVERSION_M = "Combien de mètres ?";
export const PHRASE_CONVERSION_G = "Combien de grammes ?";
export const PHRASE_PLUS_LOURD = "Quelle masse est la plus lourde ?";
export const CORRECTION_METRE = "Presque ! Un mètre, c'est cent centimètres.";
export const CORRECTION_KILOMETRE = "Presque ! Un kilomètre, c'est mille mètres.";
export const CORRECTION_KILO = "Presque ! Un kilogramme, c'est mille grammes.";

type SorteMesure = "longueur" | "masse" | "cm" | "km" | "g" | "plusLourd";
type DonneesMesure = { sorte: SorteMesure; ecrit: string; correction: string };

/** « 1 300 g », avec une espace insécable entre les milliers. */
const grammes = (g: number) => `${g >= 1000 ? `${Math.floor(g / 1000)}\u00a0${String(g % 1000).padStart(3, "0")}` : g}\u00a0g`;
/** « 1 kg 300 g » écrit à partir d'un nombre de grammes. */
const masseEcrite = (g: number) => (g >= 1000 ? `${Math.floor(g / 1000)} kg${g % 1000 ? ` ${g % 1000} g` : ""}` : `${g} g`);

function mesure(sorte: SorteMesure, rand: Rand): QuestionChoix<DonneesMesure, string> {
  if (sorte === "longueur" || sorte === "masse") {
    const e = tirer(sorte === "longueur" ? LONGUEURS : MASSES, rand);
    return { phrase: phraseEstimation(e), affiche: `${majuscule(e.objet)} ${e.verbe} à peu près…`, reponse: e.reponse, choix: melanger([e.reponse, ...e.leurres], rand), donnees: { sorte, ecrit: majuscule(e.objet), correction: correctionEstimation(e) } };
  }
  if (sorte === "cm") {
    // 1 m 46 cm = 146 cm. Pièges : 46 + 1 = 47 ; 1 m pris pour 1 000 cm.
    const m = entre(rand, 1, 4),
      cm = entre(rand, 5, 95);
    const v = m * 100 + cm;
    const ecrire = (x: number) => `${x >= 1000 ? `${Math.floor(x / 1000)}\u00a0${String(x % 1000).padStart(3, "0")}` : x}\u00a0cm`;
    return { phrase: PHRASE_CONVERSION_CM, reponse: ecrire(v), choix: melanger([v, m + cm, m * 1000 + cm].map(ecrire), rand), donnees: { sorte, ecrit: `${m} m ${cm} cm = ? cm`, correction: CORRECTION_METRE } };
  }
  if (sorte === "km") {
    return { phrase: PHRASE_CONVERSION_M, reponse: "1\u00a0000\u00a0m", choix: melanger(["1\u00a0000\u00a0m", "100\u00a0m", "10\u00a0m"], rand), donnees: { sorte, ecrit: "1 km = ? m", correction: CORRECTION_KILOMETRE } };
  }
  if (sorte === "g") {
    // 1 kg 300 g = 1 300 g. Pièges : 1 kg pris pour 100 g ; 1 + 300.
    const kg = entre(rand, 1, 2),
      g = rand() < 0.3 ? 0 : entre(rand, 1, 9) * 100;
    const v = kg * 1000 + g;
    const choix = [v, kg * 100 + g, kg + g || kg * 10].filter((x, i, a) => a.indexOf(x) === i);
    return { phrase: PHRASE_CONVERSION_G, reponse: grammes(v), choix: melanger(choix.map(grammes), rand), donnees: { sorte, ecrit: `${masseEcrite(v)} = ? g`, correction: CORRECTION_KILO } };
  }
  // La plus lourde : 1 kg 300 g, 1 000 g, 50 kg, 2 kg 100 g… Piège : 900 g n'est pas plus lourd que 1 kg.
  const valeurs = melanger([1300, 1000, 900, 2100, 500, 1050, 3000, 800], rand).slice(0, 3);
  const max = Math.max(...valeurs);
  // Les masses sont écrites de deux façons (1 kg 300 g ou 1 300 g), comme dans le programme.
  const ecrire = (g: number) => (g < 1000 || rand() < 0.5 ? grammes(g) : masseEcrite(g));
  const ecrits = valeurs.map(ecrire);
  return { phrase: PHRASE_PLUS_LOURD, reponse: ecrits[valeurs.indexOf(max)], choix: ecrits, donnees: { sorte, ecrit: "", correction: CORRECTION_KILO } };
}

const sortesMesure = (c: CouleurVisee): SorteMesure[] =>
  c === "jaune" || c === "orange" || c === "verte" ? ["longueur", "longueur", "cm"] : c === "bleue" ? ["masse", "g", "longueur"] : ["longueur", "masse", "cm", "km", "g", "plusLourd"];

export const MESURER_ET_PESER: JeuChoixDef<DonneesMesure, string> = {
  id: "mesurer-et-peser",
  titre: "Mesurer et peser",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes = sortesMesure(couleur);
    const res: QuestionChoix<DonneesMesure, string>[] = [];
    while (res.length < n) {
      const q = mesure(tirer(sortes, rand), rand);
      if (new Set(q.choix).size < 3 || (res.length && res[res.length - 1].phrase === q.phrase && res[res.length - 1].reponse === q.reponse)) continue;
      res.push(q);
    }
    return res;
  },
  dessin: (q) =>
    q.donnees.ecrit ? (
      <div class={`mot-flash ${q.donnees.sorte === "longueur" || q.donnees.sorte === "masse" ? "carte-mot" : "conversion"}`}>
        {q.donnees.sorte === "longueur" || q.donnees.sorte === "masse" ? <span class="etiquette-mot">{q.donnees.sorte === "longueur" ? "combien mesure" : "combien pèse"}</span> : null}
        <span>{q.donnees.ecrit}</span>
      </div>
    ) : (
      <div class="consigne-seule" aria-hidden="true" />
    ),
  correction: (q) => q.donnees.correction,
  phrases: () => [...[...LONGUEURS, ...MASSES].flatMap((e) => [phraseEstimation(e), correctionEstimation(e)]), PHRASE_CONVERSION_CM, PHRASE_CONVERSION_M, PHRASE_CONVERSION_G, PHRASE_PLUS_LOURD, CORRECTION_METRE, CORRECTION_KILOMETRE, CORRECTION_KILO],
};

/* ---------- Les solides (CE1, espace et géométrie) ---------- */
// Programme : reconnaitre et nommer cube, boule, cône, pyramide, cylindre, pavé ;
// les repérer dans l'environnement (boite à chaussures : pavé ; boite de conserve :
// cylindre ; balle de tennis : boule) ; dénombrer faces, arêtes et sommets.

export type Solide = "cube" | "pavé" | "cylindre" | "cône" | "pyramide" | "boule";
export const SOLIDES: Solide[] = ["cube", "pavé", "cylindre", "cône", "pyramide", "boule"];
const ARTICLE: Record<Solide, string> = { cube: "un cube", pavé: "un pavé", cylindre: "un cylindre", cône: "un cône", pyramide: "une pyramide", boule: "une boule" };
/** Solides qui se ressemblent : les leurres viennent d'abord de là. */
const VOISINS: Record<Solide, Solide[]> = { cube: ["pavé", "pyramide"], pavé: ["cube", "cylindre"], cylindre: ["cône", "pavé"], cône: ["pyramide", "cylindre"], pyramide: ["cône", "cube"], boule: ["cylindre", "cône"] };
const OBJETS: Array<[string, Solide]> = [
  ["une boîte à chaussures", "pavé"], ["une boîte de conserve", "cylindre"], ["une balle de tennis", "boule"], ["un dé à jouer", "cube"],
  ["un cornet de glace", "cône"], ["une brique de lait", "pavé"], ["une orange", "boule"], ["un rouleau de papier", "cylindre"],
  ["un chapeau de clown", "cône"], ["un morceau de sucre", "cube"],
];
/** Faces, arêtes, sommets (la pyramide à base carrée). */
const COMPTES: Array<{ solide: "cube" | "pavé" | "pyramide"; quoi: "faces" | "arêtes" | "sommets"; n: number; leurres: [number, number] }> = [
  { solide: "cube", quoi: "faces", n: 6, leurres: [4, 8] },
  { solide: "cube", quoi: "sommets", n: 8, leurres: [6, 4] },
  { solide: "cube", quoi: "arêtes", n: 12, leurres: [8, 6] },
  { solide: "pavé", quoi: "faces", n: 6, leurres: [4, 8] },
  { solide: "pyramide", quoi: "faces", n: 5, leurres: [4, 6] },
  { solide: "pyramide", quoi: "sommets", n: 5, leurres: [4, 8] },
];
export const PHRASE_SOLIDE = "Comment s'appelle ce solide ?";
export const phraseObjetSolide = (o: string) => `Quelle forme a ${o} ?`;
export const phraseCompte = (c: (typeof COMPTES)[number]) => `Combien ${c.quoi === "arêtes" ? "d'arêtes" : `de ${c.quoi}`} a ${c.solide === "pyramide" ? "cette pyramide" : `ce ${c.solide}`} ?`;
export const correctionSolide = (s: Solide) => `Presque ! C'est ${ARTICLE[s]}.`;
export const CORRECTION_COMPTE = "Presque ! Compte bien, sans oublier ce qui est caché derrière.";

type DonneesSolide = { solide: Solide; sorte: "nommer" | "objet" | "compter"; objet?: string };

export const LES_SOLIDES: JeuChoixDef<DonneesSolide, string> = {
  id: "les-solides",
  titre: "Les solides",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: Array<DonneesSolide["sorte"]> = couleur === "noire" || couleur === "rouge" ? ["nommer", "objet", "compter"] : ["nommer", "objet"];
    const res: QuestionChoix<DonneesSolide, string>[] = [];
    while (res.length < n) {
      const sorte = tirer(sortes, rand);
      if (sorte === "compter") {
        const c = tirer(COMPTES, rand);
        res.push({ phrase: phraseCompte(c), reponse: String(c.n), choix: melanger([c.n, ...c.leurres].map(String), rand), donnees: { solide: c.solide, sorte } });
        continue;
      }
      const [objet, solide] = sorte === "objet" ? tirer(OBJETS, rand) : [undefined, tirer(SOLIDES, rand)];
      const leurres = [...VOISINS[solide], ...melanger(SOLIDES, rand)].filter((x, i, a) => x !== solide && a.indexOf(x) === i).slice(0, 2);
      if (res.length && res[res.length - 1].reponse === solide) continue;
      res.push({ phrase: objet ? phraseObjetSolide(objet) : PHRASE_SOLIDE, affiche: objet ? `${majuscule(objet)} a la forme…` : undefined, reponse: solide, choix: melanger([solide, ...leurres], rand), donnees: { solide, sorte, objet } });
    }
    return res;
  },
  dessin: (q) =>
    q.donnees.sorte === "objet" ? (
      <div class="mot-flash carte-mot">
        <span class="etiquette-mot">a la forme de…</span>
        <span>{majuscule(q.donnees.objet!)}</span>
      </div>
    ) : (
      <DessinSolide s={q.donnees.solide} />
    ),
  libelle: (x) => (SOLIDES.includes(x as Solide) ? ARTICLE[x as Solide] : x),
  correction: (q) => (q.donnees.sorte === "compter" ? CORRECTION_COMPTE : correctionSolide(q.donnees.solide)),
  phrases: () => [PHRASE_SOLIDE, CORRECTION_COMPTE, ...OBJETS.map(([o]) => phraseObjetSolide(o)), ...COMPTES.map(phraseCompte), ...SOLIDES.map(correctionSolide)],
};

const TRAIT = { stroke: "#1f2a3c", "stroke-width": 2.4, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };
const CACHE = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-dasharray": "5 4", fill: "none" };

/** Les six solides en perspective cavalière : arêtes cachées en pointillés. */
export function DessinSolide({ s }: { s: Solide }) {
  const face = "#7cc6ee",
    dessus = "#b9e2f7",
    cote = "#4fa3d6";
  let contenu;
  if (s === "cube" || s === "pavé") {
    const [w, h] = s === "cube" ? [80, 80] : [120, 60];
    const dx = 34,
      dy = -26;
    const x0 = 70 - (w + dx) / 2 + 10,
      y0 = 150;
    contenu = (
      <g>
        <path d={`M${x0} ${y0} h${w} v${-h} h${-w} z`} fill={face} {...TRAIT} />
        <path d={`M${x0} ${y0 - h} l${dx} ${dy} h${w} l${-dx} ${-dy} z`} fill={dessus} {...TRAIT} />
        <path d={`M${x0 + w} ${y0} l${dx} ${dy} v${-h} l${-dx} ${-dy} z`} fill={cote} {...TRAIT} />
        <path d={`M${x0} ${y0} l${dx} ${dy} h${w} M${x0 + dx} ${y0 + dy} v${-h}`} {...CACHE} />
      </g>
    );
  } else if (s === "cylindre") {
    contenu = (
      <g>
        <path d="M50 60 v84 a45 14 0 0 0 90 0 v-84" fill={face} {...TRAIT} />
        <ellipse cx="95" cy="60" rx="45" ry="14" fill={dessus} {...TRAIT} />
        <path d="M50 144 a45 14 0 0 1 90 0" {...CACHE} />
      </g>
    );
  } else if (s === "cône") {
    contenu = (
      <g>
        <path d="M95 30 L50 146 a45 14 0 0 0 90 0 Z" fill={face} {...TRAIT} />
        <path d="M50 146 a45 14 0 0 1 90 0" {...CACHE} />
      </g>
    );
  } else if (s === "pyramide") {
    contenu = (
      <g>
        <path d="M100 30 L45 150 L125 150 Z" fill={face} {...TRAIT} />
        <path d="M100 30 L125 150 L160 124 Z" fill={cote} {...TRAIT} />
        <path d="M45 150 L80 124 L160 124 M80 124 L100 30" {...CACHE} />
      </g>
    );
  } else {
    contenu = (
      <g>
        <circle cx="100" cy="95" r="58" fill={face} {...TRAIT} />
        <path d="M42 95 a58 16 0 0 0 116 0" fill="none" {...TRAIT} stroke-width="1.6" />
        <path d="M42 95 a58 16 0 0 1 116 0" {...CACHE} />
        <ellipse cx="78" cy="70" rx="14" ry="9" fill="#fff" opacity=".55" />
      </g>
    );
  }
  return (
    <svg viewBox="0 0 200 180" width="200" class="illustration" role="img" aria-label="Un solide">
      {contenu}
    </svg>
  );
}

/* ---------- Rangs et suites (CE1, nombres) ---------- */
// Programme : « connaitre les nombres ordinaux jusqu'à cent » ; « faire le lien
// entre le rang d'un objet dans une liste et le nombre d'éléments qui le
// précèdent » ; « dans la suite répétitive ABAB…, quelle est la 89e lettre ? ».

type DonneesRang = { motif?: string[]; course?: { total: number; rang: number } };
const PRENOMS = ["Léo", "Inès", "Sam", "Jade", "Noé", "Lou"];
const MOTIFS = [["A", "B"], ["A", "B", "C"], ["O", "X", "X"], ["A", "B", "G", "F"], ["R", "V", "B"]];

const rangEcrit = (k: number) => (k === 1 ? "1re" : `${k}e`);

function questionRang(r: Rand, couleur: CouleurVisee): QuestionChoix<DonneesRang, string> {
  const loin = couleur === "noire" || couleur === "rouge";
  if (r() < 0.5) {
    // Course : combien d'enfants sont arrivés avant le 48e ?
    const total = loin ? entre(r, 60, 100) : entre(r, 15, 40);
    const rang = entre(r, 5, total - 1);
    const nom = tirer(PRENOMS, r);
    return {
      phrase: `Dans une course de ${total} coureurs, ${nom} arrive ${rangEcrit(rang)}. Combien de coureurs sont arrivés avant ${nom} ?`,
      reponse: String(rang - 1),
      choix: melanger([rang - 1, rang, rang + 1].map(String), r),
      donnees: { course: { total, rang } },
    };
  }
  const motif = loin ? tirer(MOTIFS, r) : tirer(MOTIFS.slice(0, 3), r);
  const k = loin ? entre(r, 21, 99) : entre(r, 8, 20);
  const reponse = motif[(k - 1) % motif.length];
  const autres = [...new Set(motif)].filter((x) => x !== reponse).slice(0, 2);
  return { phrase: `Dans cette suite, quelle est la ${rangEcrit(k)} lettre ?`, reponse, choix: [reponse, ...autres], donnees: { motif } };
}

const banquesRang = new Map<string, QuestionChoix<DonneesRang, string>[]>();
/** Banque fixe par niveau : 30 énoncés, toujours les mêmes (voix générée à l'avance). */
export function banqueRangs(couleur: CouleurVisee): QuestionChoix<DonneesRang, string>[] {
  const loin = couleur === "noire" || couleur === "rouge";
  const cle = loin ? "loin" : "pres";
  if (!banquesRang.has(cle)) {
    const r = graine(loin ? 4242 : 1717);
    const b: QuestionChoix<DonneesRang, string>[] = [];
    for (let k = 0; b.length < 30 && k < 400; k++) {
      const q = questionRang(r, couleur);
      if (!b.some((x) => x.phrase === q.phrase)) b.push(q);
    }
    banquesRang.set(cle, b);
  }
  return banquesRang.get(cle)!;
}
export const CORRECTION_COURSE = "Presque ! Avant le cinquième, il y a quatre coureurs : on enlève toujours un.";
export const CORRECTION_SUITE = "Presque ! Le motif se répète : compte de motif en motif.";

export const RANGS_ET_SUITES: JeuChoixDef<DonneesRang, string> = {
  id: "rangs-et-suites",
  titre: "Rangs et suites",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const b = melanger(banqueRangs(couleur), rand);
    return Array.from({ length: n }, (_, k) => ({ ...b[k % b.length], choix: melanger(b[k % b.length].choix, rand) }));
  },
  dessin: (q) =>
    q.donnees.motif ? (
      <div class="suite-lettres" aria-label="La suite de lettres">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i}>{q.donnees.motif![i % q.donnees.motif!.length]}</span>
        ))}
        <span class="suite-fin">…</span>
      </div>
    ) : (
      <Arrivee />
    ),
  correction: (q) => (q.donnees.motif ? CORRECTION_SUITE : CORRECTION_COURSE),
  phrases: () => [...banqueRangs("jaune"), ...banqueRangs("rouge")].map((q) => q.phrase).concat([CORRECTION_COURSE, CORRECTION_SUITE]),
};

/** Une ligne d'arrivée : drapeau à damier et coureurs numérotés. */
function Arrivee() {
  return (
    <svg viewBox="0 0 220 110" width="220" class="illustration" aria-hidden="true">
      <rect x="150" y="10" width="4" height="92" fill="#1f2a3c" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={154 + (i % 4) * 10} y={10 + Math.floor(i / 4) * 10} width="10" height="10" fill={(i + Math.floor(i / 4)) % 2 ? "#fff" : "#1f2a3c"} stroke="#1f2a3c" stroke-width="1" />
      ))}
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${118 - k * 46} 56)`}>
          <circle cx="0" cy="0" r="10" fill="#e8743b" stroke="#1f2a3c" stroke-width="1.8" />
          <rect x="-12" y="12" width="24" height="26" rx="6" fill="#7cc6ee" stroke="#1f2a3c" stroke-width="1.8" />
          <text x="0" y="31" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="12" fill="#1f2a3c">
            {k + 1}
          </text>
        </g>
      ))}
      <line x1="0" y1="102" x2="220" y2="102" stroke="#1f2a3c" stroke-width="2" />
    </svg>
  );
}
