import type { Classe } from "../domain/types";
import { entre, melanger, troisChoix, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Compte les objets : dénombrer une collection.
// Plafonds du programme de maternelle : 3 ou 4 (PS), 6 (MS), 10 et au-delà (GS).
// Le programme demande de varier la taille et la disposition des objets.

const OBJETS = [
  { id: "pomme", pluriel: "pommes" },
  { id: "ballon", pluriel: "ballons" },
  { id: "poisson", pluriel: "poissons" },
  { id: "etoile", pluriel: "étoiles" },
] as const;
type ObjetId = (typeof OBJETS)[number]["id"];

interface Collection {
  objet: ObjetId;
  /** Positions (colonne, ligne) dans une grille 4 × 3, et taille relative. */
  places: Array<{ c: number; l: number; t: number; dx: number; dy: number }>;
}

export function maximum(classe: Classe): number {
  if (classe === "PS") return 4;
  if (classe === "MS") return 6;
  return 10;
}

export function phraseCompte(pluriel: string): string {
  const de = /^[aeiouyéèêh]/i.test(pluriel) ? "d'" : "de ";
  return `Combien y a-t-il ${de}${pluriel} ?`;
}

function genererUne(classe: Classe, rand: Rand): QuestionChoix<Collection, number> {
  const max = maximum(classe);
  const n = entre(rand, classe === "GS" ? 4 : 1, max);
  const o = OBJETS[Math.floor(rand() * OBJETS.length)];
  const cases = melanger(
    Array.from({ length: 12 }, (_, k) => ({ c: k % 4, l: Math.floor(k / 4) })),
    rand,
  ).slice(0, n);
  const places = cases.map((p) => ({ ...p, t: 0.7 + rand() * 0.5, dx: rand() * 0.3 - 0.15, dy: rand() * 0.3 - 0.15 }));
  return { phrase: phraseCompte(o.pluriel), reponse: n, choix: troisChoix(n, 1, Math.max(max, n + 2), rand), donnees: { objet: o.id, places } };
}

export const COMPTE_LES_OBJETS: JeuChoixDef<Collection, number> = {
  id: "compte-les-objets",
  titre: "Compte les objets",
  generer: (classe, _couleur, n, rand = Math.random) => {
    const res: QuestionChoix<Collection, number>[] = [];
    while (res.length < n) {
      const q = genererUne(classe, rand);
      if (res.length && res[res.length - 1].reponse === q.reponse) continue;
      res.push(q);
    }
    return res;
  },
  dessin: (q) => <DessinCollection c={q.donnees} />,
  phrases: () => OBJETS.map((o) => phraseCompte(o.pluriel)),
};

function Objet({ id, x, y, r }: { id: ObjetId; x: number; y: number; r: number }) {
  switch (id) {
    case "pomme":
      return (
        <g>
          <circle cx={x} cy={y} r={r} fill="#d0413a" stroke="#1f2a3c" stroke-width="2" />
          <path d={`M${x} ${y - r} q${r * 0.3} ${-r * 0.6} ${r * 0.7} ${-r * 0.4}`} fill="none" stroke="#2f7a3c" stroke-width="3" />
        </g>
      );
    case "ballon":
      return (
        <g>
          <ellipse cx={x} cy={y - r * 0.2} rx={r * 0.85} ry={r} fill="#3f6fd1" stroke="#1f2a3c" stroke-width="2" />
          <path d={`M${x} ${y + r * 0.8} q${-r * 0.3} ${r * 0.5} 0 ${r}`} fill="none" stroke="#1f2a3c" stroke-width="1.5" />
        </g>
      );
    case "poisson":
      return (
        <g>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#f2994a" stroke="#1f2a3c" stroke-width="2" />
          <path d={`M${x + r * 0.8} ${y} l${r * 0.6} ${-r * 0.5} v${r} z`} fill="#f2994a" stroke="#1f2a3c" stroke-width="2" />
          <circle cx={x - r * 0.45} cy={y - r * 0.15} r={r * 0.12} fill="#1f2a3c" />
        </g>
      );
    default: {
      const pts = Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 ? r * 0.45 : r;
        return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
      }).join(" ");
      return <polygon points={pts} fill="#f2c94c" stroke="#1f2a3c" stroke-width="2" />;
    }
  }
}

function DessinCollection({ c }: { c: Collection }) {
  const W = 320,
    H = 220,
    cw = W / 4,
    ch = H / 3;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: "360px" }} role="img" aria-label="Des objets à compter">
      <rect width={W} height={H} rx="18" fill="#f2f7fb" />
      {c.places.map((p, i) => (
        <Objet key={i} id={c.objet} x={(p.c + 0.5 + p.dx) * cw} y={(p.l + 0.5 + p.dy) * ch} r={22 * p.t} />
      ))}
    </svg>
  );
}
