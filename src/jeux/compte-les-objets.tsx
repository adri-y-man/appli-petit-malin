import type { Classe } from "../domain/types";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { useEtape, dureeEtapes } from "../ui/correction";
import { entre, melanger, troisChoix, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Compte les objets : dénombrer une collection.
// Plafonds du programme de maternelle : 3 ou 4 (PS), 6 (MS), 10 et au-delà (GS).
// Le programme demande de varier la taille et la disposition des objets.

const OBJETS: Array<{ id: ObjetDessin; pluriel: string }> = [
  { id: "pomme", pluriel: "pommes" },
  { id: "ballon", pluriel: "ballons" },
  { id: "poisson", pluriel: "poissons" },
  { id: "etoile", pluriel: "étoiles" },
  { id: "fraise", pluriel: "fraises" },
  { id: "carotte", pluriel: "carottes" },
  { id: "coccinelle", pluriel: "coccinelles" },
  { id: "papillon", pluriel: "papillons" },
  { id: "champignon", pluriel: "champignons" },
  { id: "nounours", pluriel: "nounours" },
  // Nouveaux dessins (11 décembre 2026). Pas le soleil ni la lune (on n'en compte
  // pas plusieurs), ni les cerises (dessinées par paires : on ne sait plus quoi compter).
  { id: "chat", pluriel: "chats" },
  { id: "chien", pluriel: "chiens" },
  { id: "lapin", pluriel: "lapins" },
  { id: "mouton", pluriel: "moutons" },
  { id: "vache", pluriel: "vaches" },
  { id: "poule", pluriel: "poules" },
  { id: "canard", pluriel: "canards" },
  { id: "souris", pluriel: "souris" },
  { id: "escargot", pluriel: "escargots" },
  { id: "oiseau", pluriel: "oiseaux" },
  { id: "banane", pluriel: "bananes" },
  { id: "poire", pluriel: "poires" },
  { id: "tomate", pluriel: "tomates" },
  { id: "citron", pluriel: "citrons" },
  { id: "voiture", pluriel: "voitures" },
  { id: "velo", pluriel: "vélos" },
  { id: "moto", pluriel: "motos" },
  { id: "bateau", pluriel: "bateaux" },
  { id: "avion", pluriel: "avions" },
  { id: "maison", pluriel: "maisons" },
  { id: "livre", pluriel: "livres" },
  { id: "crayon", pluriel: "crayons" },
  { id: "chapeau", pluriel: "chapeaux" },
  { id: "sac", pluriel: "sacs" },
  { id: "cle", pluriel: "clés" },
  { id: "cadeau", pluriel: "cadeaux" },
  { id: "fleur", pluriel: "fleurs" },
  { id: "arbre", pluriel: "arbres" },
  { id: "feuille", pluriel: "feuilles" },
  { id: "nuage", pluriel: "nuages" },
];

interface Collection {
  objet: ObjetDessin;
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
  dessin: (q, _cache, apres) => <DessinCollection c={q.donnees} corrige={apres === "faux"} />,
  // Après une erreur, le renard compte les objets un par un.
  dureeCorrection: (q) => dureeEtapes(q.reponse),
  phrases: () => OBJETS.map((o) => phraseCompte(o.pluriel)),
};

function DessinCollection({ c, corrige = false }: { c: Collection; corrige?: boolean }) {
  // Ordre de lecture : ligne par ligne, de gauche à droite.
  const ordre = c.places.map((p, i) => ({ p, i })).sort((a, b) => a.p.l - b.p.l || a.p.c - b.p.c);
  const etape = useEtape(corrige, c.places.length);
  const W = 320,
    H = 220,
    cw = W / 4,
    ch = H / 3;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: "360px" }} role="img" aria-label="Des objets à compter">
      <rect width={W} height={H} rx="18" fill="#f2f7fb" />
      {c.places.map((p, i) => {
        const taille = 56 * p.t;
        return (
          <svg
            key={`${c.objet}-${i}`}
            class="objet"
            x={(p.c + 0.5 + p.dx) * cw - taille / 2}
            y={(p.l + 0.5 + p.dy) * ch - taille / 2}
            width={taille}
            height={taille}
            viewBox="0 0 64 64"
            dangerouslySetInnerHTML={{ __html: contenuObjet(c.objet) }}
          />
        );
      })}
      {ordre.slice(0, etape).map(({ p }, k) => {
        const x = (p.c + 0.5 + p.dx) * cw;
        const y = (p.l + 0.5 + p.dy) * ch;
        return (
          <g key={`n${k}`} class="pastille-compte" style={{ transformOrigin: `${x}px ${y - 16}px` }}>
            <circle cx={x} cy={y - 16} r="12" fill="#2f9e6e" stroke="#fff" stroke-width="2.5" />
            <text x={x} y={y - 10.5} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="15" fill="#fff">
              {k + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
