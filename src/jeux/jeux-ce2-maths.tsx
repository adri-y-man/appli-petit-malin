import { Figure, Fraction } from "./jeux-ce1-nombres";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Mathématiques au CE2 (programme du cycle 2, BO n°41 du 31 octobre 2024).
// Les nombres jusqu'à 10 000, les fractions inférieures ou égales à 1 (égalités,
// comparaison, addition, mesure de longueurs), les quatre opérations (le vocabulaire,
// le sens de la division, la multiplication posée), les longueurs et les masses
// (unités, conversions, périmètre), les figures planes.
// La voix dit une consigne générale ; les nombres de la question sont écrits à l'écran
// (un enfant de CE2 lit les nombres jusqu'à 10 000).

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const entre = (rand: Rand, a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const debut = (c: CouleurVisee) => c === "jaune" || c === "orange";
const T = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

/** Un nombre écrit à la française : une espace fine entre les milliers et les centaines (4 635). */
export const nb = (n: number) => (Math.abs(n) >= 1000 ? `${Math.trunc(n / 1000)} ${String(Math.abs(n) % 1000).padStart(3, "0")}` : String(n));

function serie<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R> | null) {
  const res: QuestionChoix<D, R>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 60) {
    const q = faire();
    if (!q || new Set(q.choix).size !== q.choix.length || !q.choix.includes(q.reponse)) continue;
    if (res.length && res[res.length - 1].reponse === q.reponse && JSON.stringify(res[res.length - 1].donnees) === JSON.stringify(q.donnees)) continue;
    res.push(q);
  }
  return res;
}
/** Trois réponses : la bonne et deux pièges distincts, positifs et différents d'elle. */
function trois(rep: number, pieges: number[], rand: Rand, max = 10_000): number[] | null {
  const p = [...new Set(pieges.filter((x) => x !== rep && x >= 0 && x <= max && Number.isInteger(x)))];
  if (p.length < 2) return null;
  return melanger([rep, ...melanger(p, rand).slice(0, 2)], rand);
}
const Ecrit = ({ t, petit }: { t: string; petit?: boolean }) => <div class={`ecrit-maths ${petit ? "petit" : ""}`}>{t}</div>;

/* =====================================================================
 * Les nombres en lettres (orthographe de 1990 : traits d'union partout)
 * ===================================================================== */

const UNITES_L = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
const DIZAINES_L = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante"];
function moinsDeCent(n: number): string {
  if (n <= 16) return UNITES_L[n];
  if (n < 20) return `dix-${UNITES_L[n - 10]}`;
  if (n < 70) {
    const d = Math.floor(n / 10),
      u = n % 10;
    return u === 0 ? DIZAINES_L[d] : u === 1 ? `${DIZAINES_L[d]}-et-un` : `${DIZAINES_L[d]}-${UNITES_L[u]}`;
  }
  if (n < 80) return n === 71 ? "soixante-et-onze" : `soixante-${moinsDeCent(n - 60)}`;
  if (n === 80) return "quatre-vingts";
  return `quatre-vingt-${moinsDeCent(n - 80)}`;
}
function moinsDeMille(n: number): string {
  const c = Math.floor(n / 100),
    r = n % 100;
  if (c === 0) return moinsDeCent(r);
  const cent = c === 1 ? "cent" : `${UNITES_L[c]}-cent${r === 0 ? "s" : ""}`;
  return r === 0 ? cent : `${cent}-${moinsDeCent(r)}`;
}
/** 4635 → « quatre-mille-six-cent-trente-cinq ». */
export function enLettres(n: number): string {
  if (n < 1000) return moinsDeMille(n);
  const m = Math.floor(n / 1000),
    r = n % 1000;
  // « mille » est invariable ; « quatre-vingts » et « cents » perdent leur s devant « mille ».
  const milliers = m === 1 ? "mille" : `${moinsDeMille(m).replace(/s$/, "")}-mille`;
  return r === 0 ? milliers : `${milliers}-${moinsDeMille(r)}`;
}

/* =====================================================================
 * Les milliers : représentations, valeur des chiffres, comparer, ranger
 * ===================================================================== */

/** Le matériel de numération : gros cubes (mille), plaques (cent), barres (dix), petits cubes (un). */
function Blocs({ m, c, d, u }: { m: number; c: number; d: number; u: number }) {
  const items: Array<{ type: "m" | "c" | "d" | "u" }> = [
    ...Array.from({ length: m }, () => ({ type: "m" as const })),
    ...Array.from({ length: c }, () => ({ type: "c" as const })),
    ...Array.from({ length: d }, () => ({ type: "d" as const })),
    ...Array.from({ length: u }, () => ({ type: "u" as const })),
  ];
  let x = 6;
  let y = 6;
  let ligne = 0;
  const largeur = { m: 54, c: 40, d: 10, u: 10 };
  const hauteur = { m: 54, c: 40, d: 40, u: 10 };
  const formes = items.map((it, i) => {
    const w = largeur[it.type],
      h = hauteur[it.type];
    if (x + w > 334) {
      x = 6;
      y += ligne + 8;
      ligne = 0;
    }
    const gx = x,
      gy = y;
    x += w + 5;
    ligne = Math.max(ligne, h);
    if (it.type === "m")
      return (
        <g key={i}>
          <rect x={gx} y={gy + 10} width="44" height="44" fill="#3f7fe0" {...T} />
          <path d={`M${gx} ${gy + 10}l10-10h44l-10 10zM${gx + 44} ${gy + 10}l10-10v44l-10 10z`} fill="#6f9ef0" {...T} />
          <path d={`M${gx + 11} ${gy + 10}v44M${gx + 22} ${gy + 10}v44M${gx + 33} ${gy + 10}v44M${gx} ${gy + 21}h44M${gx} ${gy + 32}h44M${gx} ${gy + 43}h44`} stroke="#2c62bd" stroke-width=".8" />
        </g>
      );
    if (it.type === "c")
      return (
        <g key={i}>
          <rect x={gx} y={gy} width="40" height="40" fill="#f6c343" {...T} />
          <path d={Array.from({ length: 9 }, (_, k) => `M${gx + 4 * (k + 1)} ${gy}v40M${gx} ${gy + 4 * (k + 1)}h40`).join("")} stroke="#d99a1e" stroke-width=".6" />
        </g>
      );
    if (it.type === "d")
      return (
        <g key={i}>
          <rect x={gx} y={gy} width="10" height="40" fill="#5cbf60" {...T} />
          <path d={Array.from({ length: 9 }, (_, k) => `M${gx} ${gy + 4 * (k + 1)}h10`).join("")} stroke="#3a9a46" stroke-width=".6" />
        </g>
      );
    return <rect key={i} x={gx} y={gy + 30} width="10" height="10" fill="#e0614a" {...T} />;
  });
  return (
    <svg class="blocs" viewBox={`0 0 340 ${y + ligne + 8}`} aria-hidden="true">
      {formes}
    </svg>
  );
}

const RANGS = ["unités", "dizaines", "centaines", "milliers"] as const;
export const PHRASE_BLOCS = "Quel nombre le matériel représente-t-il ?";
export const PHRASE_ECRITURE = "Quel nombre est écrit ici ?";
export const phraseChiffre = (r: (typeof RANGS)[number]) => `Dans ce nombre, quel est le chiffre des ${r} ?`;
export const phraseCombien = (r: "dizaines" | "centaines") => `Combien y a-t-il de ${r} en tout dans ce nombre ?`;
export const PHRASE_PLUS_GRAND = "Quel est le plus grand de ces nombres ?";
export const PHRASE_PLUS_PETIT = "Quel est le plus petit de ces nombres ?";
export const PHRASE_SUITE = "Quel nombre manque dans la bande ?";
export const PHRASE_LOTS = "Combien de paquets de cent faut-il acheter, au minimum ?";
export const CORRECTIONS_MILLIERS = {
  blocs: "Compte les gros cubes, ils valent mille ; les plaques valent cent ; les barres, dix ; les petits cubes, un.",
  ecriture: "Regarde bien chaque rang : les milliers, les centaines, les dizaines et les unités.",
  chiffre: "En partant de la droite : les unités, puis les dizaines, puis les centaines, puis les milliers.",
  combien: "Cache les chiffres de droite : ce qui reste donne le nombre de dizaines, ou de centaines, en tout.",
  ordre: "Compare d'abord les milliers, puis les centaines, puis les dizaines.",
  suite: "Dans la bande, chaque nombre a un de plus que celui d'avant.",
  lots: "Avec un paquet de moins, il n'y en aurait pas assez : il faut un paquet de plus pour le reste.",
};

type SorteMilliers = keyof typeof CORRECTIONS_MILLIERS;
type DonneesMilliers = { sorte: SorteMilliers; n: number; texte?: string; blocs?: { m: number; c: number; d: number; u: number }; bande?: Array<number | null> };

/** Les écritures d'un nombre : décomposition additive, multiplicative, en unités de numération, en lettres. */
function ecriture(n: number, couleur: CouleurVisee, rand: Rand): string {
  const m = Math.floor(n / 1000),
    c = Math.floor(n / 100) % 10,
    d = Math.floor(n / 10) % 10,
    u = n % 10;
  const formes = debut(couleur) ? ["additive", "unites"] : fin(couleur) ? ["additive", "produits", "unites", "melange", "lettres"] : ["additive", "produits", "unites", "lettres"];
  const f = tirer(formes, rand);
  if (f === "additive") return [m * 1000, c * 100, d * 10, u].filter((x) => x).map(nb).join(" + ");
  if (f === "produits")
    return [
      [m, "1 000"],
      [c, "100"],
      [d, "10"],
      [u, "1"],
    ]
      .filter(([k]) => k)
      .map(([k, v]) => `(${k} × ${v})`)
      .join(" + ")
      .replace("1 000", "1 000");
  if (f === "unites") return [`${m} milliers`, `${c} centaines`, `${d} dizaines`, `${u} unités`].filter((x) => !x.startsWith("0 ")).join(", ");
  if (f === "melange") {
    // Comme dans le programme : « 32 centaines et 2 milliers et 8 dizaines ».
    const cc = m * 10 + c;
    return melanger([`${cc} centaines`, `${d} dizaines`, `${u} unités`].filter((x) => !x.startsWith("0 ")), rand).join(" et ");
  }
  return enLettres(n);
}

export const LES_MILLIERS: JeuChoixDef<DonneesMilliers, number> = {
  id: "les-milliers",
  titre: "Les milliers",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteMilliers[] = couleur === "jaune" ? ["blocs", "ecriture", "chiffre"] : couleur === "orange" ? ["blocs", "ecriture", "chiffre", "ordre", "suite"] : ["blocs", "ecriture", "chiffre", "combien", "ordre", "suite", "lots"];
    const max = couleur === "jaune" ? 2999 : 9999;
    return serie<DonneesMilliers, number>(n, () => {
      const sorte = tirer(sortes, rand);
      const v = entre(rand, 1001, max);
      const m = Math.floor(v / 1000),
        c = Math.floor(v / 100) % 10,
        d = Math.floor(v / 10) % 10,
        u = v % 10;
      const inverse = (a: number, b: number) => Number(String(v).split("").map((x, i) => (i === a ? String(v)[b] : i === b ? String(v)[a] : x)).join(""));
      if (sorte === "blocs") {
        if (m > 5) return null;
        // Plus de neuf dizaines ou unités à partir de la ceinture verte : il faut regrouper.
        const plus = !debut(couleur) && rand() < 0.4 && d > 0 ? { m, c, d: d - 1, u: u + 10 } : { m, c, d, u };
        const choix = trois(v, [inverse(1, 2), inverse(2, 3), v + 10, v - 100, m * 1000 + d * 100 + c * 10 + u], rand);
        return choix && { phrase: PHRASE_BLOCS, reponse: v, choix, donnees: { sorte, n: v, blocs: plus } };
      }
      if (sorte === "ecriture") {
        const texte = ecriture(v, couleur, rand);
        const choix = trois(v, [inverse(1, 2), inverse(2, 3), inverse(0, 1), v + 1000, v - 10], rand);
        return choix && { phrase: PHRASE_ECRITURE, reponse: v, choix, donnees: { sorte, n: v, texte } };
      }
      if (sorte === "chiffre") {
        const r = entre(rand, 0, 3);
        const chiffres = String(v).split("").reverse().map(Number);
        const rep = chiffres[r];
        const autres = [...new Set(chiffres.filter((x, i) => i !== r && x !== rep))];
        if (autres.length < 2) return null;
        return { phrase: phraseChiffre(RANGS[r]), affiche: `Le chiffre des ${RANGS[r]} de ${nb(v)} ?`, reponse: rep, choix: melanger([rep, ...autres.slice(0, 2)], rand), donnees: { sorte, n: v, texte: nb(v) } };
      }
      if (sorte === "combien") {
        const r = rand() < 0.5 ? "dizaines" : "centaines";
        const rep = Math.floor(v / (r === "dizaines" ? 10 : 100));
        const choix = trois(rep, [r === "dizaines" ? d : c, r === "dizaines" ? Math.floor(v / 100) : Math.floor(v / 10), rep + 1], rand);
        return choix && { phrase: phraseCombien(r), affiche: `Combien de ${r} en tout dans ${nb(v)} ?`, reponse: rep, choix, donnees: { sorte, n: v, texte: nb(v) } };
      }
      if (sorte === "ordre") {
        const grand = rand() < 0.5;
        const t = [v, inverse(1, 2), v + entre(rand, 1, 9) * (rand() < 0.5 ? 1 : 10)].filter((x) => x <= 9999);
        if (new Set(t).size < 3) return null;
        const rep = grand ? Math.max(...t) : Math.min(...t);
        return { phrase: grand ? PHRASE_PLUS_GRAND : PHRASE_PLUS_PETIT, reponse: rep, choix: melanger(t, rand), donnees: { sorte, n: rep } };
      }
      if (sorte === "suite") {
        const pas = couleur === "orange" ? 1 : tirer([1, 10, 100], rand);
        const depart = v - (v % pas) - 3 * pas;
        if (depart < 1000 || depart + 6 * pas > 9999) return null;
        const trou = entre(rand, 2, 4);
        const bande = Array.from({ length: 7 }, (_, k) => (k === trou ? null : depart + k * pas));
        const rep = depart + trou * pas;
        const choix = trois(rep, [rep + pas * 10, rep + 1, rep - pas + 10 * (pas === 1 ? 1 : 0), rep + (pas === 1 ? 10 : 1)], rand);
        return choix && { phrase: PHRASE_SUITE, reponse: rep, choix, donnees: { sorte, n: rep, bande } };
      }
      // Les paquets de cent : 1 235 objets, il faut 13 paquets (12 ne suffisent pas).
      const besoin = v % 100 === 0 ? v + entre(rand, 1, 99) : v;
      const rep = Math.ceil(besoin / 100);
      return { phrase: PHRASE_LOTS, affiche: `Il faut ${nb(besoin)} crayons. On les vend par paquets de 100. Combien de paquets acheter ?`, reponse: rep, choix: melanger([rep, rep - 1, Math.floor(besoin / 10)], rand), donnees: { sorte, n: besoin } };
    });
  },
  dessin: (q) => {
    const d = q.donnees;
    if (d.sorte === "blocs") return <Blocs {...d.blocs!} />;
    if (d.sorte === "suite")
      return (
        <div class="bande-nombres">
          {d.bande!.map((x, i) => (
            <span key={i} class={x === null ? "trou" : ""}>
              {x === null ? "?" : nb(x)}
            </span>
          ))}
        </div>
      );
    if (d.sorte === "ordre" || d.sorte === "lots") return <div class="consigne-seule" aria-hidden="true" />;
    return <Ecrit t={d.texte!} petit={d.texte!.length > 22} />;
  },
  rendreChoix: (x) => <span class="mot-choix">{nb(x)}</span>,
  libelle: (x) => enLettres(x),
  correction: (q) => CORRECTIONS_MILLIERS[q.donnees.sorte],
  phrases: () => [PHRASE_BLOCS, PHRASE_ECRITURE, ...RANGS.map(phraseChiffre), phraseCombien("dizaines"), phraseCombien("centaines"), PHRASE_PLUS_GRAND, PHRASE_PLUS_PETIT, PHRASE_SUITE, PHRASE_LOTS, ...Object.values(CORRECTIONS_MILLIERS)],
};

/* =====================================================================
 * Les fractions au CE2 : égalités, comparaison, addition, mesure
 * ===================================================================== */

type SorteFraction = "egale" | "numerateur" | "comparer" | "calcul" | "mesure";
type DonneesFractions = { sorte: SorteFraction; a?: string; b?: string; op?: "+" | "−"; quarts?: boolean; longueur?: number };
export const PHRASES_FRACTIONS: Record<SorteFraction, string> = {
  egale: "Quelle fraction est égale à celle du dessin ?",
  numerateur: "Quel nombre manque pour que les deux fractions soient égales ?",
  comparer: "Compare les deux fractions : plus petite, égale, ou plus grande ?",
  calcul: "Calcule. Quelle fraction trouves-tu ?",
  mesure: "La bande unité est graduée. Quelle est la longueur du segment rouge ?",
};
export const CORRECTIONS_FRACTIONS: Record<SorteFraction, string> = {
  egale: "Si on fait des parts deux fois plus petites et qu'on en prend deux fois plus, on prend la même quantité.",
  numerateur: "Les deux fractions parlent de la même quantité : multiplie en haut comme en bas.",
  comparer: "Même nombre en bas : la plus grande a le plus de parts. Même nombre en haut : la plus grande a les parts les plus grandes.",
  calcul: "Quand les parts ont la même taille, on ajoute ou on retire seulement les parts.",
  mesure: "Compte les graduations depuis zéro jusqu'au bout du segment.",
};
const f = (a: number, b: number) => `${a}/${b}`;
const valeur = (x: string) => {
  const [a, b] = x.split("/").map(Number);
  return a / b;
};

function Comparaison({ a, b, signe }: { a: string; b: string; signe: string }) {
  return (
    <div class="ecrit-maths formule">
      <Fraction f={a} />
      <span class="signe">{signe}</span>
      <Fraction f={b} />
    </div>
  );
}

/** Une bande unité graduée en quarts ou en dixièmes, et un segment rouge à mesurer. */
function BandeUnite({ quarts, longueur }: { quarts: boolean; longueur: number }) {
  const parts = quarts ? 4 : 10;
  const x = (k: number) => 14 + (k / parts) * 300;
  return (
    <svg class="bande-unite" viewBox="0 0 330 100" aria-hidden="true">
      <rect x="14" y="14" width="300" height="28" fill="#f6e3b5" {...T} />
      {Array.from({ length: parts + 1 }, (_, k) => (
        <path key={k} d={`M${x(k)} 14v28`} stroke="#1f2a3c" stroke-width={k === 0 || k === parts ? 2 : 1.2} />
      ))}
      <text x="14" y="58" text-anchor="middle" font-size="14" font-weight="800" fill="#1f2a3c">0</text>
      <text x="314" y="58" text-anchor="middle" font-size="14" font-weight="800" fill="#1f2a3c">1</text>
      <path d={`M${x(0)} 80H${x(longueur)}`} stroke="#e0453a" stroke-width="7" stroke-linecap="round" />
    </svg>
  );
}

export const FRACTIONS_CE2: JeuChoixDef<DonneesFractions, string> = {
  id: "fractions-ce2",
  titre: "Les fractions",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteFraction[] = debut(couleur) ? ["egale", "numerateur", "comparer"] : couleur === "verte" ? ["egale", "numerateur", "comparer", "mesure"] : ["egale", "comparer", "calcul", "mesure", "calcul"];
    return serie<DonneesFractions, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "egale") {
        const [a, b] = tirer<[number, number]>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 6], [5, 6]], rand);
        const k = b * 2 <= 12 ? 2 : 1;
        if (k === 1) return null;
        const rep = f(a * k, b * k);
        const pieges = [f(a + 1, b * k), f(a * k, b), f(a * k + 1, b * k), f(a, b * k)].filter((x) => valeur(x) !== a / b && valeur(x) <= 1);
        if (pieges.length < 2) return null;
        return { phrase: PHRASES_FRACTIONS.egale, affiche: "Quelle fraction est égale ?", reponse: rep, choix: melanger([rep, ...melanger(pieges, rand).slice(0, 2)], rand), donnees: { sorte, a: f(a, b) } };
      }
      if (sorte === "numerateur") {
        const [a, b] = tirer<[number, number]>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [1, 6]], rand);
        const k = entre(rand, 2, Math.floor(12 / b));
        if (k < 2) return null;
        const rep = String(a * k);
        const choix = [rep, String(a + k), String(b * k - a * k)].filter((x, i, t) => t.indexOf(x) === i && Number(x) > 0);
        if (choix.length < 3) choix.push(String(a * k + 1));
        return { phrase: PHRASES_FRACTIONS.numerateur, affiche: "Quel nombre manque ?", reponse: rep, choix: melanger(choix.slice(0, 3), rand), donnees: { sorte, a: f(a, b), b: `?/${b * k}` } };
      }
      if (sorte === "comparer") {
        const type = tirer(["denominateur", "numerateur", "multiple"], rand);
        let a: string, b: string;
        if (type === "denominateur") {
          const d = entre(rand, 3, 12);
          const x = entre(rand, 1, d),
            y = entre(rand, 1, d);
          [a, b] = [f(x, d), f(y, d)];
        } else if (type === "numerateur") {
          const x = entre(rand, 1, 5);
          const d1 = entre(rand, x, 12),
            d2 = entre(rand, x, 12);
          [a, b] = [f(x, d1), f(x, d2)];
        } else {
          const d = tirer([2, 3, 4, 5, 6], rand);
          const k = d * 2 <= 12 ? 2 : 1;
          const x = entre(rand, 1, d),
            y = entre(rand, 1, d * k);
          [a, b] = rand() < 0.5 ? [f(x, d), f(y, d * k)] : [f(y, d * k), f(x, d)];
        }
        const rep = valeur(a) < valeur(b) ? "<" : valeur(a) > valeur(b) ? ">" : "=";
        return { phrase: PHRASES_FRACTIONS.comparer, affiche: "Plus petite, égale, ou plus grande ?", reponse: rep, choix: ["<", "=", ">"], donnees: { sorte, a, b } };
      }
      if (sorte === "calcul") {
        const d = tirer([4, 5, 6, 8, 10, 12], rand);
        const plus = rand() < 0.6;
        const x = entre(rand, 1, d - 1),
          y = entre(rand, 1, plus ? d - x : x);
        if (!plus && y >= x) return null;
        const r = plus ? x + y : x - y;
        const rep = f(r, d);
        const pieges = [plus ? f(x + y, d + d) : f(r, d + 1), f(r + 1, d), f(Math.max(1, r - 1), d)].filter((p) => p !== rep && !p.endsWith("/0"));
        return { phrase: PHRASES_FRACTIONS.calcul, affiche: "Calcule.", reponse: rep, choix: melanger([rep, ...[...new Set(pieges)].slice(0, 2)], rand), donnees: { sorte, a: f(x, d), b: f(y, d), op: plus ? "+" : "−" } };
      }
      const quarts = rand() < 0.5;
      const parts = quarts ? 4 : 10;
      const longueur = entre(rand, 1, parts - 1);
      const rep = f(longueur, parts);
      const pieges = [f(longueur + 1, parts), f(Math.max(1, longueur - 1), parts), f(longueur, parts === 4 ? 10 : 4), f(parts - longueur, parts)].filter((p) => p !== rep);
      return { phrase: PHRASES_FRACTIONS.mesure, affiche: "Quelle est la longueur du segment rouge ?", reponse: rep, choix: melanger([rep, ...[...new Set(pieges)].slice(0, 2)], rand), donnees: { sorte, quarts, longueur } };
    });
  },
  dessin: (q) => {
    const d = q.donnees;
    if (d.sorte === "egale")
      return (
        <div class="fraction-et-figure">
          <Figure k={Number(d.a!.split("/")[0])} n={Number(d.a!.split("/")[1])} forme="bande" />
          <div class="ecrit-maths">
            <Fraction f={d.a!} />
          </div>
        </div>
      );
    if (d.sorte === "numerateur") return <Comparaison a={d.b!} b={d.a!} signe="=" />;
    if (d.sorte === "comparer") return <Comparaison a={d.a!} b={d.b!} signe="?" />;
    if (d.sorte === "calcul")
      return (
        <div class="ecrit-maths formule">
          <Fraction f={d.a!} />
          <span class="signe">{d.op}</span>
          <Fraction f={d.b!} />
          <span class="signe">=</span>
          <span class="signe">?</span>
        </div>
      );
    return <BandeUnite quarts={d.quarts!} longueur={d.longueur!} />;
  },
  rendreChoix: (x) => (x.includes("/") ? <Fraction f={x} /> : <span class="mot-choix">{x}</span>),
  libelle: (x) => (x.includes("/") ? x.replace("/", " sur ") : x === "<" ? "plus petite" : x === ">" ? "plus grande" : x === "=" ? "égale" : x),
  correction: (q) => CORRECTIONS_FRACTIONS[q.donnees.sorte],
  phrases: () => [...Object.values(PHRASES_FRACTIONS), ...Object.values(CORRECTIONS_FRACTIONS)],
};

/* =====================================================================
 * Les quatre opérations : le vocabulaire, la division, la multiplication posée
 * ===================================================================== */

type SorteOperations = "vocabulaire" | "multiple" | "division" | "posee" | "probleme";
type DonneesOperations = { sorte: SorteOperations; texte?: string; a?: number; b?: number; i?: number };
export const PHRASES_OPERATIONS: Record<Exclude<SorteOperations, "probleme">, string> = {
  vocabulaire: "Lis bien la phrase. Quel nombre la complète ?",
  multiple: "Lequel de ces nombres répond à la question ?",
  division: "La multiplication t'aide. Quel est le résultat de la division ?",
  posee: "Quel est le résultat de la multiplication posée ?",
};
export const CORRECTIONS_OPERATIONS: Record<Exclude<SorteOperations, "probleme">, string> = {
  vocabulaire: "La somme est le résultat d'une addition, la différence celui d'une soustraction, le produit celui d'une multiplication.",
  multiple: "Un multiple de 2 est pair : il se termine par 0, 2, 4, 6 ou 8. Un multiple de 5 se termine par 0 ou 5.",
  division: "La division est l'opération inverse de la multiplication : si 7 fois 13 font 91, alors 91 divisé par 7 fait 13.",
  posee: "Multiplie d'abord par les unités, puis par les dizaines en décalant d'un rang, et ajoute les deux lignes.",
};
/** Des problèmes du programme : les quatre opérations, en une ou deux étapes. */
export const PROBLEMES_CE2: Array<[string, number, number[], string]> = [
  ["La maîtresse partage 48 billes entre 6 enfants. Combien de billes chaque enfant reçoit-il ?", 8, [42, 54], "48 divisé par 6, cela fait 8 : chaque enfant reçoit 8 billes."],
  ["On range 72 œufs dans des boîtes de 6. Combien de boîtes faut-il ?", 12, [66, 78], "72 divisé par 6, cela fait 12 boîtes."],
  ["Un livre coûte 7 euros. Combien coûtent 9 livres ?", 63, [16, 72], "9 fois 7, cela fait 63 euros."],
  ["Une école a 245 élèves. 128 sont des filles. Combien y a-t-il de garçons ?", 117, [373, 127], "245 moins 128, cela fait 117 garçons."],
  ["Un camion transporte 1 250 kilos. On ajoute 875 kilos. Combien transporte-t-il ?", 2125, [375, 2025], "1 250 plus 875, cela fait 2 125 kilos."],
  ["La maîtresse de CE2 a acheté 6 dictionnaires à 12 euros. Combien a-t-elle payé ?", 72, [18, 66], "6 fois 12, cela fait 72 euros."],
  ["Léa a 50 euros. Elle achète 3 livres à 8 euros. Combien lui reste-t-il ?", 26, [24, 42], "3 livres coûtent 24 euros ; 50 moins 24, il reste 26 euros."],
  ["Un bus a 4 rangées de 9 places et 3 places au fond. Combien de places en tout ?", 39, [36, 16], "4 fois 9, cela fait 36, plus 3 : 39 places."],
  ["Un gâteau est coupé en 10 parts. Marc en mange 1, Ange 3 et Saïd 2. Combien de parts reste-t-il ?", 4, [6, 10], "Ils ont mangé 6 parts sur 10 : il en reste 4."],
  ["On partage 96 cartes en 4 paquets égaux. Combien de cartes dans chaque paquet ?", 24, [92, 100], "96 divisé par 4, cela fait 24 cartes par paquet."],
];

/** Une multiplication posée : le plus petit nombre sur la deuxième ligne. */
function PoseeFois({ a, b }: { a: number; b: number }) {
  const n = String(a * b).length + 1;
  const chiffres = (x: number) => String(x).padStart(n, " ").split("");
  return (
    <div class="posee" style={{ gridTemplateColumns: `repeat(${n + 1}, 44px)` }} aria-label={`${a} fois ${b}`}>
      <span />
      {chiffres(a).map((c, i) => (
        <span key={`a${i}`}>{c.trim()}</span>
      ))}
      <span>×</span>
      {chiffres(b).map((c, i) => (
        <span key={`b${i}`}>{c.trim()}</span>
      ))}
      <span class="barre-posee" style={{ gridColumn: `1 / ${n + 2}` }} />
    </div>
  );
}

export const OPERATIONS_CE2: JeuChoixDef<DonneesOperations, number> = {
  id: "operations-ce2",
  titre: "Les quatre opérations",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteOperations[] = debut(couleur) ? ["vocabulaire", "multiple", "probleme"] : couleur === "verte" ? ["vocabulaire", "division", "probleme", "multiple"] : ["division", "posee", "probleme", "posee", "vocabulaire"];
    return serie<DonneesOperations, number>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "probleme") {
        const i = Math.floor(rand() * PROBLEMES_CE2.length);
        const [phrase, rep, pieges] = PROBLEMES_CE2[i];
        return { phrase, reponse: rep, choix: melanger([rep, ...pieges], rand), donnees: { sorte, i } };
      }
      if (sorte === "vocabulaire") {
        const t = tirer(["somme", "difference", "produit"], rand);
        const a = entre(rand, 12, 60),
          b = entre(rand, 3, t === "produit" ? 9 : 40);
        const [texte, rep, pieges] =
          t === "somme" ? [`La somme de ${a} et de ${b} est…`, a + b, [a - b, a * b]] : t === "difference" ? [`La différence entre ${a + b} et ${b} est…`, a, [a + 2 * b, (a + b) * b]] : [`Le produit de ${b} et de ${a} est…`, a * b, [a + b, a * b + b]];
        const choix = trois(rep, pieges, rand);
        return choix && { phrase: PHRASES_OPERATIONS.vocabulaire, affiche: texte, reponse: rep, choix, donnees: { sorte, texte } };
      }
      if (sorte === "multiple") {
        const k = tirer([2, 5, 10, 25], rand);
        const rep = k * entre(rand, 3, 30);
        const pieges = [rep + 1, rep + (k === 2 ? 3 : 2), rep - 1].filter((x) => x % k !== 0);
        const texte = k === 2 ? "Lequel est un nombre pair, un multiple de 2 ?" : `Lequel est un multiple de ${k} ?`;
        const choix = trois(rep, pieges, rand);
        return choix && { phrase: PHRASES_OPERATIONS.multiple, affiche: texte, reponse: rep, choix, donnees: { sorte, texte } };
      }
      if (sorte === "division") {
        const a = entre(rand, 2, 9),
          b = entre(rand, fin(couleur) ? 11 : 3, fin(couleur) ? 25 : 9);
        const p = a * b;
        const texte = `${a} × ${b} = ${p}, donc ${p} ÷ ${a} = ?`;
        const choix = trois(b, [a, p - a, b + 1], rand);
        return choix && { phrase: PHRASES_OPERATIONS.division, affiche: `${p} ÷ ${a} = ?`, reponse: b, choix, donnees: { sorte, texte } };
      }
      // Multiplication posée : un nombre à deux ou trois chiffres par un nombre à un ou deux chiffres.
      const a = fin(couleur) ? entre(rand, 102, 650) : entre(rand, 12, 98);
      const b = fin(couleur) ? entre(rand, 11, 16) : entre(rand, 3, 9);
      const rep = a * b;
      if (rep > 10_000) return null;
      const u = b % 10,
        dz = Math.floor(b / 10);
      // Pièges : oublier le décalage des dizaines, oublier une retenue.
      const pieges = dz ? [a * u + a * dz, rep - 10, rep + 100] : [rep - 10, rep + 10, a * b - b];
      const choix = trois(rep, pieges, rand);
      return choix && { phrase: PHRASES_OPERATIONS.posee, reponse: rep, choix, donnees: { sorte, a, b } };
    });
  },
  dessin: (q) => {
    const d = q.donnees;
    if (d.sorte === "posee") return <PoseeFois a={d.a!} b={d.b!} />;
    if (d.sorte === "probleme") return <div class="consigne-seule" aria-hidden="true" />;
    return <Ecrit t={d.texte!} petit />;
  },
  rendreChoix: (x) => <span class="mot-choix">{nb(x)}</span>,
  libelle: (x) => enLettres(x),
  correction: (q) => (q.donnees.sorte === "probleme" ? PROBLEMES_CE2[q.donnees.i!][3] : CORRECTIONS_OPERATIONS[q.donnees.sorte]),
  phrases: () => [...Object.values(PHRASES_OPERATIONS), ...Object.values(CORRECTIONS_OPERATIONS), ...PROBLEMES_CE2.flatMap(([p, , , c]) => [p, c])],
};

/* =====================================================================
 * Longueurs et masses : unités, conversions, estimations, périmètre
 * ===================================================================== */

type SorteMesures = "conversion" | "unite" | "estimation" | "perimetre";
type DonneesMesures = { sorte: SorteMesures; texte?: string; i?: number; cotes?: number[] };
export const CONVERSIONS: Array<[string, string, number, (r: Rand) => [number, number]]> = [
  ["cm", "mm", 10, (r) => [entre(r, 2, 15), 0]],
  ["m", "cm", 100, (r) => [entre(r, 2, 30), 0]],
  ["m", "dm", 10, (r) => [entre(r, 2, 40), 0]],
  ["km", "m", 1000, (r) => [entre(r, 2, 9), 0]],
  ["kg", "g", 1000, (r) => [entre(r, 2, 9), 0]],
  ["t", "kg", 1000, (r) => [entre(r, 2, 9), 0]],
];
export const PHRASE_CONVERSION = "Complète l'égalité. Quel nombre manque ?";
export const CORRECTION_CONVERSION = "Rappelle-toi : 1 cm = 10 mm, 1 m = 100 cm, 1 km = 1 000 m, 1 kg = 1 000 g, 1 t = 1 000 kg.";
export const UNITES_QR: Array<[string, string, string[]]> = [
  ["La longueur d'une piscine : 25…", "m", ["cm", "km"]],
  ["La distance entre deux villes : 40…", "km", ["m", "cm"]],
  ["La longueur d'un crayon : 15…", "cm", ["m", "mm"]],
  ["L'épaisseur d'une pièce de monnaie : 2…", "mm", ["cm", "m"]],
  ["La masse d'une pomme : 150…", "g", ["kg", "t"]],
  ["La masse d'un éléphant : 5…", "t", ["kg", "g"]],
  ["La masse d'un enfant de CE2 : 28…", "kg", ["g", "t"]],
  ["La hauteur d'une porte : 2…", "m", ["cm", "km"]],
];
export const PHRASE_UNITE = "Quelle est l'unité qui convient ?";
export const CORRECTION_UNITE = "Pense à des objets que tu connais : un mètre, c'est un grand pas ; un kilogramme, c'est un paquet de sucre.";
export const PHRASE_PERIMETRE = "Quel est le périmètre de la figure ? Ajoute la longueur de tous les côtés.";
export const CORRECTION_PERIMETRE = "Le périmètre est la longueur du tour de la figure : on ajoute tous les côtés.";

function Polygone({ cotes }: { cotes: number[] }) {
  // Un triangle, un rectangle ou un pentagone dessiné, chaque côté avec sa longueur en cm.
  const formes: Record<number, Array<[number, number]>> = {
    3: [[60, 150], [280, 150], [170, 30]],
    4: [[50, 40], [290, 40], [290, 150], [50, 150]],
    5: [[170, 20], [290, 80], [250, 160], [90, 160], [50, 80]],
  };
  const p = formes[cotes.length];
  return (
    <svg class="polygone" viewBox="0 0 340 190" aria-hidden="true">
      <polygon points={p.map((x) => x.join(",")).join(" ")} fill="#dff2fb" stroke="#1f2a3c" stroke-width="2.4" stroke-linejoin="round" />
      {p.map(([x1, y1], i) => {
        const [x2, y2] = p[(i + 1) % p.length];
        const mx = (x1 + x2) / 2,
          my = (y1 + y2) / 2;
        const dx = mx - 170,
          dy = my - 95,
          l = Math.hypot(dx, dy) || 1;
        return (
          <text key={i} x={mx + (dx / l) * 18} y={my + (dy / l) * 18 + 5} text-anchor="middle" font-size="15" font-weight="800" fill="#c4442f">
            {cotes[i]} cm
          </text>
        );
      })}
    </svg>
  );
}

export const MESURES_CE2: JeuChoixDef<DonneesMesures, string> = {
  id: "mesures-ce2",
  titre: "Longueurs et masses",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteMesures[] = debut(couleur) ? ["unite", "conversion"] : couleur === "verte" ? ["unite", "conversion", "estimation"] : ["conversion", "perimetre", "estimation", "conversion"];
    return serie<DonneesMesures, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "unite" || sorte === "estimation") {
        const i = Math.floor(rand() * UNITES_QR.length);
        const [texte, rep, pieges] = UNITES_QR[i];
        return { phrase: PHRASE_UNITE, affiche: texte, reponse: rep, choix: melanger([rep, ...pieges], rand), donnees: { sorte: "unite", texte, i } };
      }
      if (sorte === "perimetre") {
        const k = tirer([3, 4, 5], rand);
        const cotes = k === 4 ? (([l, h]) => [l, h, l, h])([entre(rand, 5, 12), entre(rand, 2, 6)]) : Array.from({ length: k }, () => entre(rand, 3, 9));
        const rep = cotes.reduce((a, b) => a + b, 0);
        const pieges = [k === 4 ? cotes[0] + cotes[1] : rep - cotes[0], rep + 2, k === 4 ? cotes[0] * cotes[1] : rep + cotes[0]];
        const choix = trois(rep, pieges, rand, 200);
        return choix && { phrase: PHRASE_PERIMETRE, affiche: "Quel est le périmètre ?", reponse: `${rep} cm`, choix: choix.map((x) => `${x} cm`), donnees: { sorte, cotes } };
      }
      const [de, vers, facteur, valeurs] = tirer(CONVERSIONS, rand);
      const [v] = valeurs(rand);
      // Parfois une unité composée : 2 m 15 cm, 5 km 750 m.
      const compose = !debut(couleur) && facteur >= 100 && rand() < 0.5;
      const reste = compose ? entre(rand, 1, facteur - 1) : 0;
      const rep = v * facteur + reste;
      const texte = compose ? `${v} ${de} ${nb(reste)} ${vers} = ? ${vers}` : `${v} ${de} = ? ${vers}`;
      const pieges = [v * facteur / 10 + reste, v * facteur * 10 + reste, v + reste, v * facteur + reste * 10].map((x) => Math.round(x));
      const choix = trois(rep, pieges, rand, 100_000);
      return choix && { phrase: PHRASE_CONVERSION, affiche: texte, reponse: `${nb(rep)} ${vers}`, choix: choix.map((x) => `${nb(x)} ${vers}`), donnees: { sorte, texte } };
    });
  },
  dessin: (q) => (q.donnees.sorte === "perimetre" ? <Polygone cotes={q.donnees.cotes!} /> : <Ecrit t={q.donnees.texte!} petit={q.donnees.texte!.length > 20} />),
  rendreChoix: (x) => <span class="mot-choix">{x}</span>,
  libelle: (x) => x,
  correction: (q) => (q.donnees.sorte === "perimetre" ? CORRECTION_PERIMETRE : q.donnees.sorte === "conversion" ? CORRECTION_CONVERSION : CORRECTION_UNITE),
  phrases: () => [PHRASE_CONVERSION, CORRECTION_CONVERSION, PHRASE_UNITE, CORRECTION_UNITE, PHRASE_PERIMETRE, CORRECTION_PERIMETRE],
};

/* =====================================================================
 * Les figures planes
 * ===================================================================== */

type Forme = "carre" | "rectangle" | "losange" | "triangleRectangle" | "triangle" | "cercle";
const NOM_FORME: Record<Forme, string> = { carre: "un carré", rectangle: "un rectangle", losange: "un losange", triangleRectangle: "un triangle rectangle", triangle: "un triangle", cercle: "un cercle" };
/** Les formes qui se ressemblent : on les propose ensemble, pour apprendre à les distinguer. */
const VOISINES: Record<Forme, Forme[]> = { carre: ["losange", "rectangle"], rectangle: ["carre", "losange"], losange: ["carre", "rectangle"], triangleRectangle: ["triangle", "carre"], triangle: ["triangleRectangle", "losange"], cercle: ["carre", "triangle"] };

function DessinForme({ f: forme, codes }: { f: Forme; codes?: boolean }) {
  const angle = (x: number, y: number, sx: number, sy: number) => <path d={`M${x + sx * 10} ${y}v${sy * 10}h${-sx * 10}`} fill="none" stroke="#c4442f" stroke-width="2" />;
  const style = { fill: "#fde3c4", stroke: "#1f2a3c", "stroke-width": 2.4, "stroke-linejoin": "round" as const };
  return (
    <svg class="forme" viewBox="0 0 100 100" aria-hidden="true">
      {forme === "carre" && (
        <>
          <rect x="20" y="20" width="60" height="60" {...style} />
          {codes && [angle(20, 20, 1, 1), angle(80, 20, -1, 1), angle(80, 80, -1, -1), angle(20, 80, 1, -1)]}
        </>
      )}
      {forme === "rectangle" && (
        <>
          <rect x="10" y="30" width="80" height="44" {...style} />
          {codes && [angle(10, 30, 1, 1), angle(90, 30, -1, 1), angle(90, 74, -1, -1), angle(10, 74, 1, -1)]}
        </>
      )}
      {forme === "losange" && <polygon points="50,8 82,50 50,92 18,50" {...style} />}
      {forme === "triangleRectangle" && (
        <>
          <polygon points="20,85 85,85 20,20" {...style} />
          {angle(20, 85, 1, -1)}
        </>
      )}
      {forme === "triangle" && <polygon points="12,82 88,82 60,16" {...style} />}
      {forme === "cercle" && <circle cx="50" cy="50" r="36" {...style} />}
    </svg>
  );
}

type Angle = "droit" | "aigu" | "obtus";
function DessinAngle({ degres }: { degres: number }) {
  const r = (degres * Math.PI) / 180;
  return (
    <svg class="forme" viewBox="0 0 120 100" aria-hidden="true">
      <path d={`M100 80H20L${20 + 80 * Math.cos(r)} ${80 - 80 * Math.sin(r)}`} fill="none" stroke="#1f2a3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path d={`M40 80A20 20 0 0 0 ${20 + 20 * Math.cos(r)} ${80 - 20 * Math.sin(r)}`} fill="none" stroke="#c4442f" stroke-width="2.4" />
    </svg>
  );
}
function RayonDiametre({ rayon }: { rayon: boolean }) {
  return (
    <svg class="forme" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="38" fill="#fde3c4" stroke="#1f2a3c" stroke-width="2.4" />
      <circle cx="50" cy="50" r="2.6" fill="#1f2a3c" />
      <path d={rayon ? "M50 50L77 23" : "M23 77L77 23"} stroke="#e0453a" stroke-width="3.4" stroke-linecap="round" />
    </svg>
  );
}

export const PROPRIETES: Array<[string, string, string[], string]> = [
  ["Combien d'angles droits a un rectangle ?", "4", ["2", "0"], "Un rectangle a quatre angles droits."],
  ["Un carré a quatre côtés… ", "de même longueur", ["de longueurs différentes", "courbes"], "Un carré a quatre côtés de même longueur et quatre angles droits."],
  ["Un losange a quatre côtés… ", "de même longueur", ["et quatre angles droits", "de longueurs différentes"], "Un losange a quatre côtés de même longueur, mais pas forcément d'angle droit."],
  ["Les faces d'une pyramide, sauf la base, sont des…", "triangles", ["carrés", "cercles"], "Les faces d'une pyramide sont des triangles qui ont un sommet commun, sauf la base."],
  ["Combien de faces a un cube ?", "6", ["4", "8"], "Un cube a six faces, toutes des carrés."],
  ["Un triangle rectangle a…", "un angle droit", ["quatre côtés", "trois angles droits"], "Un triangle rectangle a un angle droit."],
  ["Le diamètre d'un cercle est… que le rayon.", "deux fois plus long", ["aussi long", "deux fois plus court"], "Le diamètre est deux fois plus long que le rayon : il passe par le centre."],
];
type SorteFigures = "forme" | "angle" | "cercle" | "propriete";
type DonneesFigures = { sorte: SorteFigures; forme?: Forme; degres?: number; rayon?: boolean; i?: number };
export const phraseForme = (x: Forme) => `Quel dessin montre ${NOM_FORME[x]} ?`;
export const correctionForme = (x: Forme) =>
  ({
    carre: "Le carré : quatre côtés de même longueur et quatre angles droits.",
    rectangle: "Le rectangle : quatre angles droits, et les côtés opposés de même longueur.",
    losange: "Le losange : quatre côtés de même longueur, sans angle droit.",
    triangleRectangle: "Le triangle rectangle : trois côtés, dont deux forment un angle droit.",
    triangle: "Le triangle : trois côtés.",
    cercle: "Le cercle : tous ses points sont à la même distance du centre.",
  })[x];
export const PHRASE_ANGLE = "Cet angle est-il droit, aigu, ou obtus ?";
export const CORRECTION_ANGLE = "Compare avec le coin d'une équerre : plus fermé, l'angle est aigu ; plus ouvert, il est obtus.";
export const PHRASE_CERCLE = "Le segment rouge est-il un rayon ou un diamètre du cercle ?";
export const CORRECTION_CERCLE = "Le rayon va du centre au cercle ; le diamètre traverse le cercle en passant par le centre.";

export const FIGURES_CE2: JeuChoixDef<DonneesFigures, string> = {
  id: "figures-ce2",
  titre: "Les figures",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: SorteFigures[] = debut(couleur) ? ["forme", "angle"] : ["forme", "angle", "cercle", "propriete"];
    return serie<DonneesFigures, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "forme") {
        const forme = tirer(Object.keys(NOM_FORME) as Forme[], rand);
        return { phrase: phraseForme(forme), reponse: forme, choix: melanger([forme, ...VOISINES[forme]], rand), donnees: { sorte, forme } };
      }
      if (sorte === "angle") {
        const type = tirer<Angle>(["droit", "aigu", "obtus"], rand);
        const degres = type === "droit" ? 90 : type === "aigu" ? entre(rand, 25, 65) : entre(rand, 115, 155);
        return { phrase: PHRASE_ANGLE, reponse: type, choix: ["aigu", "droit", "obtus"], donnees: { sorte, degres } };
      }
      if (sorte === "cercle") {
        const rayon = rand() < 0.5;
        return { phrase: PHRASE_CERCLE, reponse: rayon ? "un rayon" : "un diamètre", choix: ["un rayon", "un diamètre"], donnees: { sorte, rayon } };
      }
      const i = Math.floor(rand() * PROPRIETES.length);
      return { phrase: PROPRIETES[i][0], reponse: PROPRIETES[i][1], choix: melanger([PROPRIETES[i][1], ...PROPRIETES[i][2]], rand), donnees: { sorte, i } };
    });
  },
  dessin: (q) => {
    const d = q.donnees;
    if (d.sorte === "angle") return <DessinAngle degres={d.degres!} />;
    if (d.sorte === "cercle") return <RayonDiametre rayon={d.rayon!} />;
    return <div class="consigne-seule" aria-hidden="true" />;
  },
  rendreChoix: (x, q) => (q.donnees.sorte === "forme" ? <DessinForme f={x as Forme} /> : <span class="mot-choix">{x}</span>),
  libelle: (x) => (x in NOM_FORME ? NOM_FORME[x as Forme] : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "forme") return correctionForme(d.forme!);
    if (d.sorte === "angle") return CORRECTION_ANGLE;
    if (d.sorte === "cercle") return CORRECTION_CERCLE;
    return PROPRIETES[d.i!][3];
  },
  phrases: () => [...(Object.keys(NOM_FORME) as Forme[]).flatMap((x) => [phraseForme(x), correctionForme(x)]), PHRASE_ANGLE, CORRECTION_ANGLE, PHRASE_CERCLE, CORRECTION_CERCLE, ...PROPRIETES.flatMap(([p, , , c]) => [p, c])],
};
