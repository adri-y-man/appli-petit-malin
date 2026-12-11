import type { Classe } from "../domain/types";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { OBJETS } from "./compte-les-objets";
import { entre, melanger, type CouleurVisee, type JeuChoixDef, type Rand } from "./types";

/* ---------- Autant que (PS, MS, GS) ---------- */
// Une rangée de dessins ; trois groupes de points : lequel en a autant ?
// C'est la correspondance un pour un, avant de savoir compter loin (programme de
// maternelle). Les points sont éparpillés : on ne reconnaît pas une constellation de dé.

export const plafondAutant = (classe: Classe, couleur: CouleurVisee) => (classe === "PS" ? 4 : classe === "MS" ? 6 : couleur === "jaune" ? 6 : 10);
const de = (p: string) => (/^[aeiouyéèh]/i.test(p) ? `d'${p}` : `de ${p}`);
export const phraseAutant = (pluriel: string) => `Touche le groupe où il y a autant de points que ${de(pluriel)}.`;
export const CORRECTION_AUTANT = "Presque ! Compte bien : un point pour chaque dessin.";

export const AUTANT_QUE: JeuChoixDef<{ objet: ObjetDessin; n: number }, number> = {
  id: "autant-que",
  titre: "Autant que",
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const max = plafondAutant(classe, couleur);
    const res = [];
    let avant = 0;
    while (res.length < n) {
      const k = entre(rand, 2, max);
      if (k === avant) continue;
      avant = k;
      const o = OBJETS[Math.floor(rand() * OBJETS.length)];
      // Leurres : un de plus et un de moins (ou deux de plus si l'on est tout en bas).
      const voisins = [k - 1, k + 1, k + 2, k - 2].filter((x) => x >= 1 && x <= max + 1 && x !== k);
      res.push({ phrase: phraseAutant(o.pluriel), reponse: k, choix: melanger([k, ...voisins.slice(0, 2)], rand), donnees: { objet: o.id, n: k } });
    }
    return res;
  },
  dessin: (q) => <Rangee objet={q.donnees.objet} n={q.donnees.n} />,
  rendreChoix: (x) => <Points n={x} />,
  libelle: (x) => `${x} point${x > 1 ? "s" : ""}`,
  correction: () => CORRECTION_AUTANT,
  phrases: () => [...OBJETS.map((o) => phraseAutant(o.pluriel)), CORRECTION_AUTANT],
};

function Rangee({ objet, n }: { objet: ObjetDessin; n: number }) {
  // Au-delà de 5, deux rangées : les dessins restent assez grands pour être comptés du doigt.
  const l = 52;
  const parRang = n > 5 ? Math.ceil(n / 2) : n;
  const rangs = Math.ceil(n / parRang);
  const W = parRang * l + 8;
  return (
    <svg viewBox={`0 0 ${W} ${rangs * l + 8}`} class="illustration" role="img" aria-label={`${n} dessins`}>
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} x={4 + (i % parRang) * l} y={4 + Math.floor(i / parRang) * l} width={l - 4} height={l - 4} viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuObjet(objet) }} />
      ))}
    </svg>
  );
}

/** Des points éparpillés de façon fixe pour chaque nombre (pas comme sur un dé). */
const PLACES = [[1, 1], [3, 2], [2, 4], [0, 3], [4, 0], [4, 4], [2, 2], [0, 0], [1, 3], [3, 4], [2, 0]];
function Points({ n }: { n: number }) {
  const debut = (n * 3) % PLACES.length;
  const pts = Array.from({ length: n }, (_, k) => PLACES[(debut + k * 4) % PLACES.length]);
  const uniques = [...new Map(pts.map((p) => [p.join(","), p])).values()];
  const liste = uniques.length === n ? uniques : PLACES.slice(0, n);
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      {liste.map(([x, y], k) => (
        <circle key={k} cx={8 + x * 11} cy={8 + y * 11} r="4.6" fill="#1f2a3c" />
      ))}
    </svg>
  );
}
