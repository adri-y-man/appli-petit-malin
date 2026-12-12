import { useEtape } from "../ui/correction";
import type { Classe } from "../domain/types";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { Renard } from "../ui/renard";
import { entre, melanger, troisChoix, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

/** « de pommes », « d'étoiles ». */
const de = (mot: string) => (/^[aeiouyéèh]/i.test(mot) ? `d'${mot}` : `de ${mot}`);

/** Générateur pseudo-aléatoire à graine : les banques d'énoncés sont toujours les mêmes. */
const graine = (s: number): Rand => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/* ---------- Les problèmes du renard (GS et CP, nombres) ---------- */
// Des problèmes courts, dits par le renard et écrits à l'écran. Les énoncés
// viennent d'une banque fixe par niveau, pour que la voix soit générée à l'avance.

type Sorte = "ajout" | "retrait" | "reunir" | "comparer" | "fois" | "partage" | "etapes" | "partie" | "initial" | "ecart" | "parts";
const ENFANTS: Array<[string, "il" | "elle"]> = [["Léo", "il"], ["Inès", "elle"], ["Sam", "il"], ["Lou", "elle"], ["Noé", "il"], ["Jade", "elle"]];
const CHOSES: Array<[ObjetDessin, string, string]> = [
  // dessin, pluriel, « paquets » pour les problèmes multiplicatifs
  ["pomme", "pommes", "sacs"], ["ballon", "ballons", "filets"], ["fraise", "fraises", "barquettes"], ["carotte", "carottes", "bottes"], ["etoile", "étoiles", "planches"], ["champignon", "champignons", "paniers"],
];

const GRANDES_CHOSES: Array<[ObjetDessin, string, string]> = [
  ["etoile", "billes", "sacs"], ["etoile", "images", "pochettes"], ["etoile", "autocollants", "planches"], ["etoile", "photos", "albums"],
];

interface Probleme {
  sorte: Sorte;
  objet: ObjetDessin;
  /** Nombres à dessiner (GS), dans l'ordre de l'histoire. */
  groupes: number[];
}

/** Ce que chaque niveau propose : sortes de problèmes et taille des nombres. */
function niveau(classe: Classe, couleur: CouleurVisee): { sortes: Sorte[]; max: number; inutile: boolean } {
  if (classe === "PS" || classe === "MS" || classe === "GS") {
    if (couleur === "rouge") return { sortes: ["ajout", "retrait", "comparer"], max: 10, inutile: true };
    return { sortes: ["ajout", "retrait", "reunir"], max: couleur === "noire" ? 10 : 6, inutile: false };
  }
  if (classe === "CE1" || classe === "CE2") {
    // CE1 (programme) : nombres jusqu'à 1 000 ; parties d'un tout, transformations
    // (y compris l'état de départ), comparaisons, groupes égaux, partages, deux étapes.
    if (couleur === "jaune") return { sortes: ["reunir", "partie", "ajout", "retrait"], max: 300, inutile: false };
    if (couleur === "orange") return { sortes: ["partie", "comparer", "fois", "retrait"], max: 999, inutile: false };
    if (couleur === "verte") return { sortes: ["fois", "partage", "initial", "ecart"], max: 999, inutile: false };
    if (couleur === "bleue") return { sortes: ["etapes", "parts", "partage", "initial"], max: 999, inutile: false };
    if (couleur === "noire") return { sortes: ["etapes", "fois", "parts", "ecart", "partie", "initial"], max: 999, inutile: false };
    return { sortes: ["etapes", "initial", "ecart", "parts", "partie"], max: 999, inutile: true };
  }
  // CP, période 1 : nombres jusqu'à 10 (le calcul mental s'arrête à 5 + 5) ; période 2 : jusqu'à 20.
  if (couleur === "jaune") return { sortes: ["ajout", "reunir"], max: 10, inutile: false };
  if (couleur === "orange") return { sortes: ["ajout", "reunir"], max: 20, inutile: false };
  if (couleur === "verte" || couleur === "bleue") return { sortes: ["ajout", "retrait", "reunir", "comparer"], max: 59, inutile: false };
  if (couleur === "noire") return { sortes: ["ajout", "retrait", "comparer", "fois"], max: 100, inutile: false };
  return { sortes: ["retrait", "comparer", "fois"], max: 100, inutile: true };
}

function ecrire(sorte: Sorte, max: number, inutile: boolean, r: Rand, ce1 = false): QuestionChoix<Probleme, number> {
  const [nom, il] = ENFANTS[Math.floor(r() * ENFANTS.length)];
  // Au-delà de 100, des choses que l'on compte par centaines (on n'a pas 292 ballons).
  const liste = ce1 && max > 100 && !["fois", "partage", "parts"].includes(sorte) ? GRANDES_CHOSES : CHOSES;
  const [objet, choses, paquets] = liste[Math.floor(r() * liste.length)];
  const Il = il === "il" ? "Il" : "Elle";
  const lui = "lui";
  let texte: string, reponse: number, pieges: number[], groupes: number[];
  if (sorte === "partie") {
    // « Dans mes deux coffres, j'ai 227 billes. J'en ai 113 dans le vert. Combien dans le rouge ? »
    const t = entre(r, Math.min(40, max - 10), max);
    const a = entre(r, 10, t - 10);
    texte = `${nom} a ${t} ${choses} en tout, dans deux boîtes. Il y en a ${a} dans la boîte verte. Combien ${de(choses)} y a-t-il dans la boîte rouge ?`;
    reponse = t - a;
    pieges = [t + a, a, t - a + 10];
    groupes = [a, t - a];
  } else if (sorte === "initial") {
    // « J'en ai distribué 56 et il m'en reste 217. Combien y en avait-il au début ? »
    const reste = entre(r, 20, Math.floor(max * 0.7));
    const donne = entre(r, 10, max - reste);
    texte = `${nom} a donné ${donne} ${choses}. Il lui en reste ${reste}. Combien ${de(choses)} avait-${il} au début ?`;
    reponse = reste + donne;
    pieges = [reste - donne, reste, reponse + 10];
    groupes = [reste, donne];
  } else if (sorte === "ecart") {
    // Comparaison : on cherche l'écart (« combien de plus ? »).
    const [autre] = ENFANTS.find(([x]) => x !== nom)!;
    const a = entre(r, 20, max - 20);
    const b = entre(r, a + 5, max);
    texte = `${nom} a ${a} ${choses}. ${autre} en a ${b}. Combien ${de(choses)} ${autre} a-t-il de plus que ${nom} ?`.replace(/ a-t-il de plus que/, ENFANTS.find(([x]) => x === autre)![1] === "elle" ? " a-t-elle de plus que" : " a-t-il de plus que");
    reponse = b - a;
    pieges = [a + b, b, b - a + 10];
    groupes = [a, b];
  } else if (sorte === "parts") {
    // Partage, nombre de parts : « 24 images, par paquets de 6 : combien de paquets ? »
    const taille = entre(r, 2, 10);
    const nb = entre(r, 2, 9);
    texte = `${nom} range ${taille * nb} ${choses} par paquets de ${taille}. Combien de paquets fait-${il} ?`;
    reponse = nb;
    pieges = [taille * nb - taille, taille, nb + 1];
    groupes = Array(nb).fill(taille);
  } else if (sorte === "partage") {
    // Partage équitable : 24 fraises entre 4 enfants.
    const k = entre(r, 2, 5);
    const part = entre(r, 2, 10);
    const t = k * part;
    texte = `${nom} partage ${t} ${choses} entre ${k} amis. Chacun en reçoit autant. Combien ${de(choses)} chaque ami reçoit-il ?`;
    reponse = part;
    pieges = [t - k, k, part + 1, part * 2];
    groupes = Array(k).fill(part);
  } else if (sorte === "etapes") {
    const a = entre(r, 10, Math.floor(max / 2));
    const b = entre(r, 5, Math.floor(max / 3));
    const c = entre(r, 3, Math.min(a + b - 1, Math.floor(max / 3)));
    texte = `${nom} a ${a} ${choses}. ${Il} en gagne ${b}, puis en donne ${c}. Combien ${de(choses)} a-t-${il} maintenant ?`;
    reponse = a + b - c;
    pieges = [a + b + c, a + b, a - c];
    groupes = [a, b, c];
  } else if (sorte === "fois") {
    const k = ce1 ? [2, 3, 4, 5, 10][Math.floor(r() * 5)] : [2, 5, 10, 20][Math.floor(r() * 4)];
    const n = entre(r, 2, ce1 ? 9 : Math.min(5, Math.floor(max / k)));
    texte = `${nom} a ${n} ${paquets} de ${k} ${choses}. Combien ${de(choses)} en tout ?`;
    reponse = n * k;
    pieges = [n + k, n * k + k, n * k - k];
    groupes = Array(n).fill(k);
  } else {
    // Le résultat est tiré uniformément : avant, les sommes se tassaient près du maximum.
    let a: number, b: number;
    // Au CE1, pas de « 2 étoiles, j'en donne 1 » : des nombres à deux chiffres au moins.
    const bas = ce1 ? Math.min(20, max - 5) : 2;
    if (sorte === "retrait") {
      a = entre(r, bas, max);
      b = entre(r, ce1 ? 4 : 1, a - 1);
    } else {
      const total = entre(r, bas + 1, max);
      b = entre(r, ce1 ? 4 : 1, Math.min(total - 2, sorte === "comparer" ? (ce1 ? 30 : 9) : max));
      a = total - b;
    }
    if (sorte === "ajout") {
      texte = `${nom} a ${a} ${choses}. On ${lui} en donne ${b}. Combien ${de(choses)} a-t-${il} maintenant ?`;
      reponse = a + b;
      pieges = [a - b, a, a + b + 1];
      groupes = [a, b];
    } else if (sorte === "retrait") {
      texte = `${nom} a ${a} ${choses}. ${Il} en donne ${b}. Combien ${de(choses)} ${lui} reste-t-il ?`;
      reponse = a - b;
      pieges = [a + b, b, a - b + 1];
      groupes = [a, b];
    } else if (sorte === "reunir") {
      texte = `Dans un panier, il y a ${a} ${choses}. Dans l'autre, il y en a ${b}. Combien ${de(choses)} en tout ?`;
      reponse = a + b;
      pieges = [a - b, a + b - 1, a + b + 1];
      groupes = [a, b];
    } else {
      const [autre, il2] = ENFANTS.find(([n]) => n !== nom)!;
      texte = `${nom} a ${a} ${choses}. ${autre} en a ${b} de plus. Combien ${de(choses)} a ${autre} ?`;
      reponse = a + b;
      pieges = [b, a - b, a + b + 1];
      groupes = [a, b];
      void il2;
    }
  }
  if (inutile) {
    const n = entre(r, 2, 9);
    // L'information inutile nomme l'enfant : « Elle » serait ambigu quand deux enfants sont cités.
    texte = texte.replace(/\. ([^.]*\?)$/, `. ${nom} a aussi ${n} ${choses === "billes" ? "crayons" : "billes"}. $1`);
    pieges = [n, ...pieges];
  }
  const ok = pieges.filter((x) => x >= 0 && x !== reponse);
  return { phrase: texte, reponse, choix: troisChoix(reponse, 0, max <= 10 ? 10 : Math.min(ce1 ? 999 : 100, Math.max(reponse + 3, max)), r, ok), donnees: { sorte, objet, groupes } };
}

const banques = new Map<string, QuestionChoix<Probleme, number>[]>();
/** La banque fixe d'un niveau : 30 énoncés, toujours les mêmes. */
export function banqueProblemes(classe: Classe, couleur: CouleurVisee): QuestionChoix<Probleme, number>[] {
  const cycle1 = classe === "PS" || classe === "MS" || classe === "GS";
  const ce1 = classe === "CE1" || classe === "CE2";
  const cle = `${cycle1 ? "GS" : ce1 ? "CE1" : "CP"}-${couleur}`;
  if (!banques.has(cle)) {
    const { sortes, max, inutile } = niveau(classe, couleur);
    const r = graine(cle.split("").reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 2147483646 || 1);
    const b: QuestionChoix<Probleme, number>[] = [];
    for (let k = 0; b.length < 30 && k < 300; k++) {
      const q = ecrire(sortes[k % sortes.length], max, inutile, r, ce1);
      if (!b.some((x) => x.phrase === q.phrase)) b.push(q);
    }
    banques.set(cle, b);
  }
  return banques.get(cle)!;
}

export const PROBLEMES_DU_RENARD: JeuChoixDef<Probleme, number> = {
  id: "problemes-du-renard",
  titre: "Les problèmes du renard",
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const b = melanger(banqueProblemes(classe, couleur), rand);
    // Les choix sont remélangés à chaque partie.
    return Array.from({ length: n }, (_, k) => ({ ...b[k % b.length], choix: melanger(b[k % b.length].choix, rand) }));
  },
  dessin: (q) => <Illustration p={q.donnees} />,
  phrases: () => {
    const p = new Set<string>();
    for (const classe of ["GS", "CP", "CE1"] as const) for (const c of ["jaune", "orange", "verte", "bleue", "noire", "rouge"] as const) banqueProblemes(classe, c).forEach((q) => p.add(q.phrase));
    return [...p];
  },
};

/** Quelques objets pour se représenter l'histoire (petits nombres seulement). */
function Illustration({ p }: { p: Probleme }) {
  const total = p.groupes.reduce((s, x) => s + x, 0);
  if (total > 20 || !["ajout", "retrait", "reunir", "comparer"].includes(p.sorte)) return <ObjetSeul objet={p.objet} />;
  return (
    <div class="illustration-probleme" aria-hidden="true">
      {p.groupes.map((n, g) => (
        <div key={g} class="paquet">
          {Array.from({ length: n }, (_, i) => (
            <svg key={i} viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuObjet(p.objet) }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ObjetSeul({ objet }: { objet: ObjetDessin }) {
  return <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(objet) }} />;
}

/* ---------- Les énigmes du renard (GS, ceinture rouge) ---------- */
// « Je pense à un nombre… » : situer un nombre par rapport à d'autres, jusqu'à 10.

export function enigmes(): Array<{ texte: string; reponse: number }> {
  const e: Array<{ texte: string; reponse: number }> = [];
  for (let n = 1; n <= 10; n++) {
    if (n < 10) e.push({ texte: `Je pense à un nombre. Il vient juste avant ${n + 1}. Lequel ?`, reponse: n });
    if (n > 1) e.push({ texte: `Je pense à un nombre. Il vient juste après ${n - 1}. Lequel ?`, reponse: n });
    if (n > 1 && n < 10) e.push({ texte: `Je pense à un nombre entre ${n - 1} et ${n + 1}. Lequel ?`, reponse: n });
    if (n > 2) e.push({ texte: `Je pense à un nombre. C'est 2 de plus que ${n - 2}. Lequel ?`, reponse: n });
    if (n < 9) e.push({ texte: `Je pense à un nombre. Si j'ajoute 2, j'obtiens ${n + 2}. Lequel ?`, reponse: n });
    if (n % 2 === 0) e.push({ texte: `Je pense à un nombre. C'est le double de ${n / 2}. Lequel ?`, reponse: n });
  }
  return e;
}

export const ENIGMES_DU_RENARD: JeuChoixDef<null, number> = {
  id: "enigmes-du-renard",
  titre: "Les énigmes du renard",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const b = melanger(enigmes(), rand);
    return Array.from({ length: n }, (_, k) => {
      const { texte, reponse } = b[k % b.length];
      return { phrase: texte, reponse, choix: troisChoix(reponse, 0, Math.max(10, reponse), rand), donnees: null };
    });
  },
  dessin: () => (
    <div class="renard-pense" aria-hidden="true">
      <Renard taille={84} />
      <span class="bulle">?</span>
    </div>
  ),
  phrases: () => enigmes().map((e) => e.texte),
};

/* ---------- Le collier de perles (GS, formes et motifs) ---------- */
// Un collier suit un motif qui se répète ; quelle perle vient ensuite ?

const TEINTES: Record<string, string> = { rouge: "#e0453a", bleu: "#4a8be8", jaune: "#f6c343", vert: "#5cbf60" };
type Perle = `${keyof typeof TEINTES}-${"rond" | "carre" | "triangle"}`;
export const PHRASE_COLLIER = "Quelle perle vient ensuite ?";
export const CORRECTION_COLLIER = "Presque ! Regarde bien ce qui se répète.";

/** Motifs : AB et AAB d'abord ; ABC, AABB et ABB en ceinture rouge. */
export function motifs(couleur: CouleurVisee): number[][] {
  if (couleur === "rouge") return [[0, 1, 2], [0, 0, 1, 1], [0, 1, 1], [0, 1, 2, 2]];
  if (couleur === "jaune") return [[0, 1]];
  if (couleur === "noire") return [[0, 0, 1], [0, 1, 1], [0, 0, 1, 1], [0, 1, 2]];
  return [[0, 1], [0, 0, 1], [0, 1, 1]];
}

export const COLLIER_DE_PERLES: JeuChoixDef<{ perles: Perle[] }, Perle> = {
  id: "collier-de-perles",
  titre: "Le collier de perles",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<{ perles: Perle[] }, Perle>[] = [];
    const formes = couleur === "rouge" ? (["rond", "carre", "triangle"] as const) : (["rond"] as const);
    while (res.length < n) {
      const m = motifs(couleur)[Math.floor(rand() * motifs(couleur).length)];
      const nb = Math.max(...m) + 1;
      const teintes = melanger(Object.keys(TEINTES), rand).slice(0, nb);
      // En rouge, deux perles peuvent avoir la même couleur et des formes différentes.
      const elements = teintes.map((t, i) => `${couleur === "rouge" && i === 1 ? teintes[0] : t}-${formes[i % formes.length]}` as Perle);
      if (new Set(elements).size < nb) continue;
      const longueur = m.length * 2 + entre(rand, 1, m.length - 1 || 1);
      const suite = Array.from({ length: longueur + 1 }, (_, k) => elements[m[k % m.length]]);
      const reponse = suite.pop()!;
      const autres = melanger(elements.filter((x) => x !== reponse), rand);
      const intrus = `${Object.keys(TEINTES).find((t) => !elements.some((e) => e.startsWith(t)))}-rond` as Perle;
      const choix = melanger([reponse, ...[...autres, intrus].slice(0, 2)], rand);
      res.push({ phrase: PHRASE_COLLIER, reponse, choix, donnees: { perles: suite } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => <Collier perles={q.donnees.perles.slice(-7)} reponse={apres === "faux" ? q.reponse : undefined} />,
  // Après une erreur, la bonne perle vient se glisser dans le trou.
  dureeCorrection: () => 900,
  rendreChoix: (x) => (
    <svg viewBox="0 0 34 34">
      <DessinPerle perle={x} />
    </svg>
  ),
  libelle: (x) => {
    const [t, f] = x.split("-");
    const fem: Record<string, string> = { rouge: "rouge", bleu: "bleue", jaune: "jaune", vert: "verte" };
    return `perle ${fem[t]} ${f === "carre" ? "carrée" : f === "rond" ? "ronde" : "en triangle"}`;
  },
  correction: () => CORRECTION_COLLIER,
  phrases: () => [PHRASE_COLLIER, CORRECTION_COLLIER],
};

/** Les 7 dernières perles suffisent à voir le motif, et restent assez grosses. */
function Collier({ perles, reponse }: { perles: Perle[]; reponse?: Perle }) {
  const etape = useEtape(!!reponse, 1, 300);
  const W = perles.length * 38 + 56;
  return (
    <svg viewBox={`0 0 ${W} 56`} width="100%" class="illustration" role="img" aria-label="Un collier de perles">
      <line x1="2" y1="28" x2={W - 2} y2="28" stroke="#1f2a3c" stroke-width="2" />
      {perles.map((p, i) => (
        <g key={i} transform={`translate(${6 + i * 38} 10) scale(1.06)`}>
          <DessinPerle perle={p} />
        </g>
      ))}
      <g transform={`translate(${6 + perles.length * 38} 9)`}>
        <rect width="38" height="38" rx="11" fill="#fdf0e6" stroke="#e8743b" stroke-width="2.4" stroke-dasharray="5 3" />
        {etape > 0 && reponse ? (
          <g class="perle-arrive" transform="translate(2 1) scale(1.06)">
            <DessinPerle perle={reponse} />
          </g>
        ) : (
          <text x="19" y="27" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="22" fill="#e8743b">
            ?
          </text>
        )}
      </g>
    </svg>
  );
}

function DessinPerle({ perle }: { perle: Perle }) {
  const [t, f] = perle.split("-");
  const trait = { fill: TEINTES[t], stroke: "#1f2a3c", "stroke-width": 1.6 };
  if (f === "carre") return <rect x="3" y="3" width="28" height="28" rx="5" {...trait} />;
  if (f === "triangle") return <polygon points="17,2 32,30 2,30" stroke-linejoin="round" {...trait} />;
  return (
    <g>
      <circle cx="17" cy="17" r="14" {...trait} />
      <ellipse cx="12" cy="11" rx="3" ry="4.5" transform="rotate(30 12 11)" fill="#fff" opacity=".5" />
    </g>
  );
}
