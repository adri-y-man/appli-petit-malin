import { useEtape, dureeEtapes } from "../ui/correction";
import { entre, melanger, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

/* ---------- Dizaines et unités (CP, nombres) ---------- */
// Des barres de 10 cubes et des cubes seuls : quel nombre ?
// Programme : grouper par dizaines dès la période 1, nombres jusqu'à 59 au plus
// tard en période 2, jusqu'à 100 au plus tard en période 3.

export const PHRASE_DIZAINES = "Combien y a-t-il de cubes ?";

export function plafondDizaines(couleur: string): number {
  if (couleur === "jaune") return 30;
  if (couleur === "orange") return 59;
  return 99;
}

/** Leurres typiques : chiffres inversés (23 / 32), une dizaine de plus ou de moins, une unité d'écart. */
export function leurresDizaines(n: number, max: number, rand: Rand): number[] {
  const d = Math.floor(n / 10),
    u = n % 10;
  const candidats = [u * 10 + d, n + 10, n - 10, n + 1, n - 1, d + u].filter((x, i, a) => x !== n && x >= 1 && x <= Math.max(max, 30) && a.indexOf(x) === i && !(u === 0 && x === d));
  const pieges = melanger(candidats.slice(0, 3), rand);
  const reste = melanger(candidats.slice(3), rand);
  return [...pieges, ...reste].slice(0, 2);
}

export const DIZAINES_ET_UNITES: JeuChoixDef<{ dizaines: number; unites: number }, number> = {
  id: "dizaines-et-unites",
  titre: "Dizaines et unités",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const max = plafondDizaines(couleur);
    const res: QuestionChoix<{ dizaines: number; unites: number }, number>[] = [];
    while (res.length < n) {
      const v = entre(rand, 11, max);
      if (res.length && res[res.length - 1].reponse === v) continue;
      // Ceinture rouge : plus de 9 cubes seuls (3 dizaines et 14 unités = 44),
      // il faut regrouper soi-même une dizaine.
      const casse = couleur === "rouge" && v >= 20;
      const dizaines = Math.floor(v / 10) - (casse ? 1 : 0);
      const unites = v - dizaines * 10;
      const pieges = casse ? [dizaines * 10 + (unites % 10), dizaines * 10 + unites + 10 === v ? dizaines + unites : dizaines * 10 + unites + 10] : [];
      const l = [...pieges, ...leurresDizaines(v, max, rand)].filter((x, i, a) => x !== v && x >= 1 && x <= 100 && a.indexOf(x) === i).slice(0, 2);
      if (l.length < 2) continue;
      res.push({ phrase: PHRASE_DIZAINES, reponse: v, choix: melanger([v, ...l], rand), donnees: { dizaines, unites } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => <Cubes dizaines={q.donnees.dizaines} unites={q.donnees.unites} corrige={apres === "faux"} />,
  // Après une erreur, le renard compte : 10, 20, 30… puis 31, 32…
  dureeCorrection: (q) => dureeEtapes(q.donnees.dizaines + q.donnees.unites, 260),
  phrases: () => [PHRASE_DIZAINES],
};

/** Barres de dix à gauche, cubes seuls à droite, l'ensemble centré. */
function Cubes({ dizaines, unites, corrige = false }: { dizaines: number; unites: number; corrige?: boolean }) {
  const etape = useEtape(corrige, dizaines + unites, 260);
  const c = 18; // côté d'un cube
  const pasBarre = c + 8;
  const colonnes = Math.min(4, Math.max(1, Math.ceil(unites / 5)));
  const largeurUnites = unites ? colonnes * (c + 5) : 0;
  const W = 8 + dizaines * pasBarre + (unites ? 18 + largeurUnites : 0);
  const H = 10 * c + 16;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: `${Math.min(400, W * 1.7)}px` }} role="img" aria-label={`${dizaines} barres de dix et ${unites} cubes`}>
      {Array.from({ length: dizaines }, (_, i) => (
        <g key={i} transform={`translate(${6 + i * pasBarre} 8)`}>
          <rect width={c} height={10 * c} rx="3" fill="#4a8be8" stroke="#1f2a3c" stroke-width="1.6" />
          {Array.from({ length: 9 }, (_, k) => (
            <line key={k} x1="0" x2={c} y1={(k + 1) * c} y2={(k + 1) * c} stroke="#1f2a3c" stroke-width="1.2" opacity=".7" />
          ))}
          {i < etape && (
            <g class="pastille-compte" style={{ transformOrigin: `${c / 2}px ${5 * c}px` }}>
              <circle cx={c / 2} cy={5 * c} r="13" fill="#2f9e6e" stroke="#fff" stroke-width="2" />
              <text x={c / 2} y={5 * c + 4.5} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="12" fill="#fff">
                {(i + 1) * 10}
              </text>
            </g>
          )}
        </g>
      ))}
      {Array.from({ length: unites }, (_, k) => {
        const x = 6 + dizaines * pasBarre + 18 + (k % colonnes) * (c + 5);
        const y = 8 + 10 * c - c - Math.floor(k / colonnes) * (c + 5);
        const compte = dizaines + k < etape;
        return (
          <g key={k}>
            <rect x={x} y={y} width={c} height={c} rx="3" fill={compte ? "#2f9e6e" : "#f6c343"} stroke="#1f2a3c" stroke-width="1.6" />
            {compte && (
              <text x={x + c / 2} y={y + c / 2 + 3.5} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size={dizaines * 10 + k + 1 >= 100 ? 7 : 9.5} fill="#fff">
                {dizaines * 10 + k + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Quelle forme ? (GS, formes) ---------- */
// Le renard nomme une forme ; l'enfant la touche parmi trois, dessinées dans
// des tailles, couleurs et orientations variées (le programme demande de
// reconnaître les formes « tournées »).

export const FORMES = ["carre", "rectangle", "triangle", "disque"] as const;
export type Forme = (typeof FORMES)[number];
const NOMS: Record<Forme, string> = { carre: "le carré", rectangle: "le rectangle", triangle: "le triangle", disque: "le disque" };
const COULEURS = ["#e0453a", "#4a8be8", "#f6c343", "#5cbf60", "#9b6fe0", "#e8743b"];

export const phraseForme = (f: Forme) => `Touche ${NOMS[f]}.`;

export interface Aspect {
  rot: number;
  couleur: string;
  /** Allongement : rectangle plus ou moins long, triangle plus ou moins pointu. */
  forme: number;
}

export const QUELLE_FORME: JeuChoixDef<Record<string, Aspect>, Forme> = {
  id: "quelle-forme",
  titre: "Quelle forme ?",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const tourne = couleur !== "jaune";
    const res: QuestionChoix<Record<string, Aspect>, Forme>[] = [];
    while (res.length < n) {
      const f = FORMES[Math.floor(rand() * FORMES.length)];
      if (res.length && res[res.length - 1].reponse === f) continue;
      // Carré et rectangle se confondent : ils se servent souvent de leurre l'un à l'autre.
      const proches: Forme[] = f === "carre" ? ["rectangle"] : f === "rectangle" ? ["carre"] : [];
      const autres = melanger(FORMES.filter((x) => x !== f && !proches.includes(x)), rand);
      const choix = melanger([f, ...[...proches, ...autres].slice(0, 2)], rand);
      const teintes = melanger(COULEURS, rand);
      const rouge = couleur === "rouge";
      const donnees = Object.fromEntries(choix.map((x, i) => [x, { rot: tourne ? Math.round(rand() * 90 - 45) : Math.round(rand() * 10 - 5), couleur: teintes[i], forme: rouge ? 1 + rand() : rand() }]));
      res.push({ phrase: phraseForme(f), reponse: f, choix, donnees });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x, q) => <DessinForme forme={x} aspect={q.donnees[x]} />,
  libelle: (x) => NOMS[x],
  correction: (q) => `Presque ! ${NOMS[q.reponse].replace(/^le/, "Le")} était ici.`,
  phrases: () => [...FORMES.map(phraseForme), ...FORMES.map((f) => `Presque ! ${NOMS[f].replace(/^le/, "Le")} était ici.`)],
};

export function DessinForme({ forme, aspect }: { forme: Forme; aspect: Aspect }) {
  const t = `rotate(${aspect.rot} 50 50)`;
  const trait = { fill: aspect.couleur, stroke: "#1f2a3c", "stroke-width": 2.5, "stroke-linejoin": "round" as const };
  let el;
  if (forme === "carre") el = <rect x="22" y="22" width="56" height="56" rx="3" transform={t} {...trait} />;
  else if (forme === "rectangle") {
    // Rectangle nettement plus long que haut ; presque carré en ceinture rouge (aspect.forme > 1).
    const h = aspect.forme > 1 ? 48 + (aspect.forme - 1) * 10 : 26 + aspect.forme * 10;
    el = <rect x="10" y={50 - h / 2} width="80" height={h} rx="3" transform={t} {...trait} />;
  } else if (forme === "triangle") {
    const sommet = 20 + Math.min(aspect.forme, 1) * 60; // la ceinture rouge allonge le rectangle, pas le triangle
    el = <polygon points={`${sommet},16 88,80 12,80`} transform={t} {...trait} />;
  } else el = <circle cx="50" cy="50" r="32" {...trait} />;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {el}
    </svg>
  );
}
