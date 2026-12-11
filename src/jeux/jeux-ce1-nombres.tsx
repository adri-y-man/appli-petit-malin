import { useEtape, dureeEtapes } from "../ui/correction";
import { PHRASE_DIZAINES, leurresDizaines } from "./jeux-nombres";
import { entre, melanger, troisChoix, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Jeux de nombres du CE1 : centaines, tables de multiplication en images,
// fractions et symétrie.

const CHIFFRES = { fontFamily: "Grandstander, sans-serif", fontWeight: 900 } as const;

/* ---------- Centaines, dizaines, unités (CE1, nombres) ---------- */
// Des plaques de cent, des barres de dix et des cubes : quel nombre ? Pièges :
// oublier le zéro (305 lu 35), inverser les chiffres, une centaine d'écart.

export function plafondCentaines(couleur: CouleurVisee): number {
  if (couleur === "jaune") return 99;
  if (couleur === "orange") return 500;
  return 999;
}

/** Leurres typiques d'un nombre à trois chiffres. */
export function leurresCentaines(v: number, rand: Rand): number[] {
  const c = Math.floor(v / 100),
    d = Math.floor(v / 10) % 10,
    u = v % 10;
  const sansZero = Number(`${c || ""}${d || ""}${u}`); // 305 → 35, 340 → 340 (inchangé si pas de zéro)
  const candidats = [
    sansZero,
    c * 100 + u * 10 + d, // dizaines et unités inversées
    d * 100 + c * 10 + u, // centaines et dizaines inversées
    v + 100,
    v - 100,
    v + 10,
    v - 10,
    c + d + u,
  ].filter((x, i, a) => x !== v && x >= 1 && x <= 999 && a.indexOf(x) === i);
  return [...melanger(candidats.slice(0, 3), rand), ...melanger(candidats.slice(3), rand)].slice(0, 2);
}

export const CENTAINES_DIZAINES_UNITES: JeuChoixDef<{ centaines: number; dizaines: number; unites: number }, number> = {
  id: "centaines-dizaines-unites",
  titre: "Centaines, dizaines, unités",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const max = plafondCentaines(couleur);
    const res: QuestionChoix<{ centaines: number; dizaines: number; unites: number }, number>[] = [];
    while (res.length < n) {
      let v = entre(rand, max < 100 ? 21 : 101, max);
      // À partir de la verte, un nombre sur trois a un zéro (305, 470) : c'est là que l'on se trompe.
      if (max === 999 && rand() < 0.35) v = rand() < 0.5 ? v - (Math.floor(v / 10) % 10) * 10 : v - (v % 10);
      if (v < 21 || (res.length && res[res.length - 1].reponse === v)) continue;
      const l = v < 100 ? leurresDizaines(v, 99, rand) : leurresCentaines(v, rand);
      if (l.length < 2) continue;
      res.push({ phrase: PHRASE_DIZAINES, reponse: v, choix: melanger([v, ...l], rand), donnees: { centaines: Math.floor(v / 100), dizaines: Math.floor(v / 10) % 10, unites: v % 10 } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => <Base10 {...q.donnees} corrige={apres === "faux"} />,
  // Après une erreur, le renard compte : 100, 200… puis 210, 220… puis 221, 222…
  dureeCorrection: (q) => dureeEtapes(q.donnees.centaines + q.donnees.dizaines + q.donnees.unites, 240),
  phrases: () => [PHRASE_DIZAINES],
};

function Base10({ centaines, dizaines, unites, corrige = false }: { centaines: number; dizaines: number; unites: number; corrige?: boolean }) {
  const etape = useEtape(corrige, centaines + dizaines + unites, 240);
  const p = 7; // côté d'un petit cube dans une plaque ou une barre
  const P = 10 * p; // côté d'une plaque
  const gap = 8;
  const xPlaques = 6;
  const parLigne = 3;
  const lignes = Math.max(1, Math.ceil(centaines / parLigne));
  const largeurPlaques = centaines ? Math.min(centaines, parLigne) * (P + gap) : 0;
  const xBarres = xPlaques + largeurPlaques + (centaines ? 6 : 0);
  const pasBarre = p + 5;
  const xCubes = xBarres + dizaines * pasBarre + (dizaines ? 10 : 0);
  const colCubes = Math.min(3, Math.max(1, Math.ceil(unites / 4)));
  const W = xCubes + (unites ? colCubes * (p + 5) + 6 : 6);
  const H = Math.max(lignes * (P + gap), P) + 12;
  let compte = 0;
  const pastille = (k: number, valeur: number, cx: number, cy: number) =>
    k < etape && (
      <g class="pastille-compte" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle cx={cx} cy={cy} r="13" fill="#2f9e6e" stroke="#fff" stroke-width="2" />
        <text x={cx} y={cy + 4} text-anchor="middle" style={CHIFFRES} font-size={valeur >= 100 ? 9.5 : 11} fill="#fff">
          {valeur}
        </text>
      </g>
    );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" class="illustration" role="img" aria-label={`${centaines} plaques de cent, ${dizaines} barres de dix et ${unites} cubes`}>
      {Array.from({ length: centaines }, (_, i) => {
        const x = xPlaques + (i % parLigne) * (P + gap);
        const y = 6 + Math.floor(i / parLigne) * (P + gap);
        const k = compte++;
        return (
          <g key={`c${i}`}>
            <rect x={x} y={y} width={P} height={P} rx="3" fill="#e8743b" stroke="#1f2a3c" stroke-width="1.6" />
            {Array.from({ length: 9 }, (_, j) => (
              <g key={j} stroke="#1f2a3c" stroke-width="0.8" opacity=".55">
                <line x1={x + (j + 1) * p} x2={x + (j + 1) * p} y1={y} y2={y + P} />
                <line x1={x} x2={x + P} y1={y + (j + 1) * p} y2={y + (j + 1) * p} />
              </g>
            ))}
            {pastille(k, (i + 1) * 100, x + P / 2, y + P / 2)}
          </g>
        );
      })}
      {Array.from({ length: dizaines }, (_, i) => {
        const x = xBarres + i * pasBarre;
        const k = compte++;
        return (
          <g key={`d${i}`}>
            <rect x={x} y={6} width={p} height={P} rx="2" fill="#4a8be8" stroke="#1f2a3c" stroke-width="1.4" />
            {Array.from({ length: 9 }, (_, j) => (
              <line key={j} x1={x} x2={x + p} y1={6 + (j + 1) * p} y2={6 + (j + 1) * p} stroke="#1f2a3c" stroke-width="0.8" opacity=".6" />
            ))}
            {pastille(k, centaines * 100 + (i + 1) * 10, x + p / 2, 6 + P / 2)}
          </g>
        );
      })}
      {Array.from({ length: unites }, (_, i) => {
        const x = xCubes + (i % colCubes) * (p + 5);
        const y = 6 + P - p - Math.floor(i / colCubes) * (p + 5);
        const k = compte++;
        const ok = k < etape;
        return <rect key={`u${i}`} x={x} y={y} width={p} height={p} rx="1.5" fill={ok ? "#2f9e6e" : "#f6c343"} stroke="#1f2a3c" stroke-width="1.2" />;
      })}
    </svg>
  );
}

/* ---------- Les tables du renard (CE1, calcul) ---------- */
// Des jetons rangés en lignes : 4 rangées de 5, c'est 4 × 5. Après une erreur,
// le renard compte de rangée en rangée (5, 10, 15, 20).

export const PHRASE_TABLES = "Combien de jetons en tout ?";

export function tablesDe(couleur: CouleurVisee): number[] {
  if (couleur === "jaune" || couleur === "orange" || couleur === "verte") return [2, 5, 10];
  if (couleur === "bleue") return [3, 4];
  return [2, 3, 4, 5, 10];
}

export const TABLES_DU_RENARD: JeuChoixDef<{ rangees: number; parRangee: number }, number> = {
  id: "tables-du-renard",
  titre: "Les tables du renard",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const tables = tablesDe(couleur);
    const res: QuestionChoix<{ rangees: number; parRangee: number }, number>[] = [];
    while (res.length < n) {
      const t = tables[Math.floor(rand() * tables.length)];
      const k = entre(rand, 2, t === 10 ? 6 : 9);
      // La table de t : k rangées de t jetons (ou t rangées de k, pour voir les deux sens).
      const [rangees, parRangee] = t === 10 || rand() < 0.6 ? [k, t] : [t, k];
      const v = rangees * parRangee;
      if (res.length && res[res.length - 1].reponse === v) continue;
      // Pièges : une rangée de plus ou de moins, ou additionner au lieu de multiplier.
      res.push({ phrase: PHRASE_TABLES, reponse: v, choix: troisChoix(v, 1, 100, rand, [v + parRangee, v - parRangee, rangees + parRangee].filter((x) => x !== v)), donnees: { rangees, parRangee } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => <Jetons {...q.donnees} corrige={apres === "faux"} />,
  dureeCorrection: (q) => dureeEtapes(q.donnees.rangees, 380),
  phrases: () => [PHRASE_TABLES],
};

function Jetons({ rangees, parRangee, corrige = false }: { rangees: number; parRangee: number; corrige?: boolean }) {
  const etape = useEtape(corrige, rangees, 380);
  const r = parRangee > 6 ? 9 : 12;
  const pas = 2 * r + 6;
  const W = parRangee * pas + 64;
  const H = rangees * pas + 8;
  return (
    <div class="tables-renard">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" class="illustration" role="img" aria-label={`${rangees} rangées de ${parRangee} jetons`}>
        {Array.from({ length: rangees }, (_, l) => (
          <g key={l}>
            {Array.from({ length: parRangee }, (_, c) => (
              <circle key={c} cx={6 + r + c * pas} cy={4 + r + l * pas} r={r} fill={l < etape ? "#2f9e6e" : "#e8743b"} stroke="#1f2a3c" stroke-width="1.6" />
            ))}
            {l < etape && (
              <text x={parRangee * pas + 14} y={4 + r + l * pas + 6} style={CHIFFRES} font-size="17" fill="#1d7350">
                {(l + 1) * parRangee}
              </text>
            )}
          </g>
        ))}
      </svg>
      <p class="legende-tables">
        {rangees} rangées de {parRangee}, c'est {rangees} × {parRangee}
      </p>
    </div>
  );
}

/* ---------- Les fractions en parts (CE1, nombres) ---------- */
// Une figure partagée en parts égales, quelques parts coloriées : quelle fraction ?
// Piège : compter les parts coloriées et les parts blanches (1/3 lu « 1/2 »).

type FormeFraction = "disque" | "rectangle" | "bande";
export const PHRASE_FRACTION = "Quelle fraction de la figure est coloriée ?";
export const CORRECTION_FRACTION = "Presque ! Compte toutes les parts égales, puis les parts coloriées.";
const NOMS_FRACTIONS: Record<string, string> = { "1/2": "un demi", "1/3": "un tiers", "1/4": "un quart", "1/5": "un cinquième", "1/6": "un sixième", "1/8": "un huitième", "2/3": "deux tiers", "3/4": "trois quarts", "2/4": "deux quarts", "2/5": "deux cinquièmes", "3/5": "trois cinquièmes", "5/6": "cinq sixièmes", "3/8": "trois huitièmes" };

export function fractionsDe(couleur: CouleurVisee): Array<[number, number]> {
  if (couleur === "rouge") return [[2, 3], [3, 4], [2, 4], [2, 5], [3, 5], [5, 6], [3, 8]];
  if (couleur === "noire") return [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [2, 3], [3, 4]];
  return [[1, 2], [1, 3], [1, 4]];
}

export const FRACTIONS_EN_PARTS: JeuChoixDef<{ k: number; n: number; forme: FormeFraction }, string> = {
  id: "fractions-en-parts",
  titre: "Les fractions en parts",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = fractionsDe(couleur);
    const res: QuestionChoix<{ k: number; n: number; forme: FormeFraction }, string>[] = [];
    while (res.length < n) {
      const [k, d] = liste[Math.floor(rand() * liste.length)];
      const reponse = `${k}/${d}`;
      // Pièges : parts coloriées sur parts blanches, parts blanches, une part de plus ou de moins.
      const pieges = [`${k}/${d - k}`, `${d - k}/${d}`, `${k}/${d + 1}`, `1/${d === 2 ? 3 : d - 1}`, `${k}/${d + 2}`].filter((x, i, a) => {
        const [h, b] = x.split("/").map(Number);
        return x !== reponse && h > 0 && h < b && a.indexOf(x) === i;
      });
      const choix = [reponse, ...pieges.slice(0, 2)];
      if (choix.length < 3 || (res.length && res[res.length - 1].reponse === reponse)) continue;
      const forme: FormeFraction = (["disque", "rectangle", "bande"] as const)[entre(rand, 0, 2)];
      res.push({ phrase: PHRASE_FRACTION, reponse, choix: melanger(choix, rand), donnees: { k, n: d, forme } });
    }
    return res;
  },
  dessin: (q) => <Figure {...q.donnees} />,
  rendreChoix: (x) => <Fraction f={x} />,
  libelle: (x) => NOMS_FRACTIONS[x] ?? x.replace("/", " sur "),
  correction: () => CORRECTION_FRACTION,
  phrases: () => [PHRASE_FRACTION, CORRECTION_FRACTION],
};

function Fraction({ f }: { f: string }) {
  const [a, b] = f.split("/");
  return (
    <span class="fraction" aria-hidden="true">
      <span>{a}</span>
      <span class="trait-fraction" />
      <span>{b}</span>
    </span>
  );
}

function Figure({ k, n, forme }: { k: number; n: number; forme: FormeFraction }) {
  const plein = "#e8743b";
  const vide = "#fff";
  if (forme === "disque") {
    const R = 62;
    const part = (i: number) => {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      return `M70 70 L${70 + R * Math.cos(a0)} ${70 + R * Math.sin(a0)} A${R} ${R} 0 ${n === 1 ? 1 : 0} 1 ${70 + R * Math.cos(a1)} ${70 + R * Math.sin(a1)} Z`;
    };
    return (
      <svg viewBox="0 0 140 140" width="170" height="170" class="illustration" role="img" aria-label={`Un disque partagé en ${n} parts égales, ${k} coloriée${k > 1 ? "s" : ""}`}>
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={part(i)} fill={i < k ? plein : vide} stroke="#1f2a3c" stroke-width="2.4" stroke-linejoin="round" />
        ))}
      </svg>
    );
  }
  const [W, H] = forme === "bande" ? [300, 56] : [200, 130];
  const vertical = forme === "bande" || n <= 4 || n % 2;
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} width="100%" class="illustration figure-fraction" role="img" aria-label={`Un ${forme === "bande" ? "bande" : "rectangle"} partagé en ${n} parts égales, ${k} coloriée${k > 1 ? "s" : ""}`}>
      {vertical
        ? Array.from({ length: n }, (_, i) => <rect key={i} x={(i * W) / n} y={0} width={W / n} height={H} fill={i < k ? plein : vide} stroke="#1f2a3c" stroke-width="2.4" />)
        : Array.from({ length: n }, (_, i) => {
            // 6 ou 8 parts : deux rangées de parts égales.
            const c = n / 2;
            return <rect key={i} x={((i % c) * W) / c} y={i < c ? 0 : H / 2} width={W / c} height={H / 2} fill={i < k ? plein : vide} stroke="#1f2a3c" stroke-width="2.4" />;
          })}
    </svg>
  );
}

/* ---------- La symétrie (CE1, géométrie) ---------- */
// La moitié gauche d'une figure sur quadrillage : quelle moitié droite la
// complète par symétrie ? Pièges : la même moitié recopiée sans la retourner,
// et une case mal placée.

const COLS = 3;
const LIGNES = 5;
export const PHRASE_SYMETRIE = "Quelle moitié complète la figure par symétrie ?";
export const CORRECTION_SYMETRIE = "Presque ! Chaque case a sa jumelle de l'autre côté de l'axe, à la même distance.";

/** Une moitié : une chaîne de 15 caractères « 0 » ou « 1 », ligne par ligne. */
const miroir = (m: string) => Array.from({ length: LIGNES }, (_, l) => m.slice(l * COLS, (l + 1) * COLS).split("").reverse().join("")).join("");

export const SYMETRIE: JeuChoixDef<{ gauche: string }, string> = {
  id: "symetrie",
  titre: "La symétrie",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<{ gauche: string }, string>[] = [];
    const cases = couleur === "rouge" || couleur === "noire" ? [6, 8] : [4, 6];
    while (res.length < n) {
      const nb = entre(rand, cases[0], cases[1]);
      const pleines = new Set(melanger(Array.from({ length: COLS * LIGNES }, (_, i) => i), rand).slice(0, nb));
      const gauche = Array.from({ length: COLS * LIGNES }, (_, i) => (pleines.has(i) ? "1" : "0")).join("");
      const bonne = miroir(gauche);
      const copie = gauche; // la moitié recopiée telle quelle
      // Une case déplacée d'un cran dans la bonne réponse.
      const t = bonne.split("");
      const pleine = t.findIndex((c, i) => c === "1" && t[i % COLS === COLS - 1 ? i - 1 : i + 1] === "0");
      if (pleine < 0) continue;
      const voisine = pleine % COLS === COLS - 1 ? pleine - 1 : pleine + 1;
      [t[pleine], t[voisine]] = [t[voisine], t[pleine]];
      const decalee = t.join("");
      const choix = [bonne, copie, decalee];
      if (new Set(choix).size < 3) continue;
      res.push({ phrase: PHRASE_SYMETRIE, reponse: bonne, choix: melanger(choix, rand), donnees: { gauche } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => <Quadrillage gauche={q.donnees.gauche} droite={apres === "faux" ? q.reponse : undefined} />,
  rendreChoix: (x) => <Moitie m={x} />,
  libelle: () => "une moitié de figure",
  correction: () => CORRECTION_SYMETRIE,
  phrases: () => [PHRASE_SYMETRIE, CORRECTION_SYMETRIE],
};

const C = 22; // côté d'une case

function Cases({ m, x0, couleur }: { m: string; x0: number; couleur: string }) {
  return (
    <>
      {m.split("").map((v, i) => (
        <rect key={i} x={x0 + (i % COLS) * C} y={Math.floor(i / COLS) * C} width={C} height={C} fill={v === "1" ? couleur : "#fff"} stroke="#b9c6d3" stroke-width="1" />
      ))}
    </>
  );
}

function Quadrillage({ gauche, droite }: { gauche: string; droite?: string }) {
  const W = 2 * COLS * C;
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${LIGNES * C + 8}`} width="190" class="illustration" role="img" aria-label="Une figure dont il manque la moitié droite">
      <Cases m={gauche} x0={0} couleur="#4a8be8" />
      {droite ? <Cases m={droite} x0={COLS * C} couleur="#2f9e6e" /> : <Cases m={"0".repeat(COLS * LIGNES)} x0={COLS * C} couleur="#fff" />}
      <line x1={COLS * C} x2={COLS * C} y1={-4} y2={LIGNES * C + 4} stroke="#e0453a" stroke-width="3" stroke-dasharray="6 4" />
    </svg>
  );
}

function Moitie({ m }: { m: string }) {
  return (
    <svg viewBox={`-2 -2 ${COLS * C + 4} ${LIGNES * C + 4}`} width="64" aria-hidden="true">
      <Cases m={m} x0={0} couleur="#4a8be8" />
      <line x1={0} x2={0} y1={-2} y2={LIGNES * C + 2} stroke="#e0453a" stroke-width="3" stroke-dasharray="6 4" />
    </svg>
  );
}
