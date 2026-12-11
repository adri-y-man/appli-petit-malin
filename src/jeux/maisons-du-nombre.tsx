import { useEtape, dureeEtapes } from "../ui/correction";
import type { Classe } from "../domain/types";
import { entre, troisChoix, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Les maisons du nombre : composer et décomposer les nombres.
// Programme de maternelle : décompositions de 2, 3, 4 (avant 4 ans), jusqu'à 6
// (4 ans), jusqu'à 10 (5 ans). CP : compléments à 10.

interface Maison {
  total: number;
  bas: number;
}

/** Les maisons possibles selon la classe et la ceinture visée. */
export function totaux(classe: Classe, couleur: CouleurVisee): number[] {
  if (classe === "PS") return [2, 3, 4];
  if (classe === "MS") return [3, 4, 5, 6];
  if (classe === "GS") return couleur === "jaune" || couleur === "orange" ? [3, 4, 5, 6] : couleur === "rouge" ? [8, 9, 10] : [5, 6, 7, 8, 9, 10];
  if (classe === "CP" && couleur === "jaune") return [10];
  return [6, 7, 8, 9, 10];
}

export function phraseMaison(total: number, bas: number): string {
  return `Dans la maison du ${total}, il y a ${bas} renardeau${bas > 1 ? "x" : ""} en bas. Combien en haut ?`;
}

function genererUne(classe: Classe, couleur: CouleurVisee, rand: Rand): QuestionChoix<Maison, number> {
  const ts = totaux(classe, couleur);
  const total = ts[Math.floor(rand() * ts.length)];
  const bas = entre(rand, 1, total - 1);
  const reponse = total - bas;
  // Un seul piège typique (répondre le nombre du bas, ou le total), plus un voisin de
  // la bonne réponse : avec les deux pièges ensemble, on trouvait la réponse sans calculer
  // en éliminant les deux nombres entendus.
  const piege = rand() < 0.5 ? bas : total;
  const voisin = reponse + (rand() < 0.5 ? 1 : -1);
  return { phrase: phraseMaison(total, bas), reponse, choix: troisChoix(reponse, 0, total, rand, [piege, voisin]), donnees: { total, bas } };
}

export const MAISONS_DU_NOMBRE: JeuChoixDef<Maison, number> = {
  id: "maisons-du-nombre",
  titre: "Les maisons du nombre",
  generer: (classe, couleur, n, rand = Math.random) => {
    const res: QuestionChoix<Maison, number>[] = [];
    while (res.length < n) {
      const q = genererUne(classe, couleur, rand);
      if (res.length && res[res.length - 1].phrase === q.phrase) continue;
      res.push(q);
    }
    return res;
  },
  dessin: (q, _cache, apres) => <DessinMaison total={q.donnees.total} bas={q.donnees.bas} corrige={apres === "faux"} />,
  // Après une erreur, les renardeaux du haut arrivent un par un.
  dureeCorrection: (q) => dureeEtapes(q.donnees.total - q.donnees.bas),
  phrases: () => {
    const p: string[] = [];
    for (let total = 2; total <= 10; total++) for (let bas = 1; bas < total; bas++) p.push(phraseMaison(total, bas));
    return p;
  },
};

function TeteRenard({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r / 50;
  return (
    <g transform={`translate(${x - r} ${y - r}) scale(${k})`}>
      <path d="M14 14 L42 34 L20 50 Z M86 14 L58 34 L80 50 Z" fill="#E8743B" />
      <path d="M50 30 C24 30 14 48 14 60 C14 76 32 88 50 88 C68 88 86 76 86 60 C86 48 76 30 50 30 Z" fill="#E8743B" />
      <path d="M14 60 C22 74 36 80 50 88 C64 80 78 74 86 60 C76 66 62 66 50 76 C38 66 24 66 14 60 Z" fill="#FDFBF6" />
      <circle cx="38" cy="56" r="5" fill="#2C2C2A" />
      <circle cx="62" cy="56" r="5" fill="#2C2C2A" />
    </g>
  );
}

function DessinMaison({ total, bas, corrige = false }: { total: number; bas: number; corrige?: boolean }) {
  const W = 320;
  const haut = total - bas;
  const etape = useEtape(corrige, haut);
  const rh = haut > 5 ? 15 : 19;
  const pasH = Math.min(2.3 * rh, (W - 40) / Math.max(haut, 1));
  const xh = W / 2 - ((haut - 1) * pasH) / 2;
  const r = bas > 5 ? 15 : 19;
  const pas = Math.min(2.3 * r, (W - 40) / Math.max(bas, 1));
  const x0 = W / 2 - ((bas - 1) * pas) / 2;
  return (
    <svg viewBox="0 0 320 250" width="100%" style={{ maxWidth: "340px" }} role="img" aria-label={`Maison du ${total}, ${bas} renardeaux en bas`}>
      <path d="M20 86 L160 12 L300 86 Z" fill="#e8743b" stroke="#1f2a3c" stroke-width="4" stroke-linejoin="round" />
      <text x="160" y="74" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="36" fill="#fff">
        {total}
      </text>
      <rect x="36" y="86" width="248" height="76" fill="#fff8ee" stroke="#1f2a3c" stroke-width="4" />
      {etape === 0 ? (
        <text x="160" y="140" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="44" fill="#c4561f">
          ?
        </text>
      ) : (
        Array.from({ length: etape }, (_, i) => (
          <g key={`h${i}`} class="arrive">
            <TeteRenard x={xh + i * pasH} y={124} r={rh} />
          </g>
        ))
      )}
      <rect x="36" y="162" width="248" height="80" fill="#fff8ee" stroke="#1f2a3c" stroke-width="4" />
      <line x1="36" y1="162" x2="284" y2="162" stroke="#c9d6e2" stroke-width="3" stroke-dasharray="8 6" />
      {Array.from({ length: bas }, (_, i) => (
        <TeteRenard key={i} x={x0 + i * pas} y={204} r={r} />
      ))}
    </svg>
  );
}
