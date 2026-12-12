import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { entre, melanger, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

/* ---------- Le crocodile < > = (CP, nombres) ---------- */
// Deux nombres, l'enfant choisit le signe. Pièges : mêmes chiffres inversés
// (34 / 43), même dizaine, nombres égaux de temps en temps.

export const PHRASE_CROCODILE = "Quel signe mettre entre les deux nombres ?";
export const CORRECTION_CROCODILE = "Presque ! Compare les dizaines, puis les unités.";
export type Signe = "<" | "=" | ">";

export function plafondCrocodile(couleur: string): number {
  return couleur === "jaune" ? 30 : couleur === "orange" ? 59 : 100;
}

export const CORRECTION_CROCODILE_CE1 = "Presque ! Compare les centaines, puis les dizaines, puis les unités.";
/** CE1 : les centaines dès la période 1, jusqu'à 1 000 au plus tard en période 2 (programme). */
export const plafondCrocodileCE1 = (couleur: string) => (couleur === "jaune" ? 500 : 999);

/** Deux nombres à trois chiffres qui se ressemblent : mêmes chiffres dans un autre ordre, même centaine, très proches. */
function pairesCE1(couleur: string, rand: Rand): [number, number] {
  const max = plafondCrocodileCE1(couleur);
  const a = entre(rand, 100, max);
  const t = rand();
  const [c, d, u] = [Math.floor(a / 100), Math.floor(a / 10) % 10, a % 10];
  if (t < 0.12) return [a, a];
  if (couleur === "rouge" || t < 0.3) return [a, a + (rand() < 0.5 ? -1 : 1) * entre(rand, 1, 9)];
  if (t < 0.55) return [a, rand() < 0.5 ? c * 100 + u * 10 + d : d * 100 + c * 10 + u];
  if (t < 0.8) return [a, c * 100 + entre(rand, 0, 99)];
  return [a, entre(rand, 100, max)];
}

export const CORRECTION_CROCODILE_CE2 = "Presque ! Compare les milliers, puis les centaines, puis les dizaines, puis les unités.";
/** CE2 : deux nombres à quatre chiffres qui se ressemblent (6 234 et 6 243, 6 239 et 6 300…). */
function pairesCE2(couleur: string, rand: Rand): [number, number] {
  const a = entre(rand, 1000, couleur === "jaune" ? 2999 : 9999);
  const t = rand();
  const ch = String(a).split("");
  if (t < 0.12) return [a, a];
  if (couleur === "rouge" || t < 0.35) return [a, a + (rand() < 0.5 ? -1 : 1) * entre(rand, 1, 9) * (rand() < 0.5 ? 1 : 10)];
  if (t < 0.6) {
    const i = entre(rand, 1, 2);
    [ch[i], ch[i + 1]] = [ch[i + 1], ch[i]];
    return [a, Number(ch.join(""))];
  }
  if (t < 0.85) return [a, Math.floor(a / 1000) * 1000 + entre(rand, 0, 999)];
  return [a, entre(rand, 1000, 9999)];
}
const ecrireCE2 = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)}\u202f${String(n % 1000).padStart(3, "0")}` : String(n));

export const CROCODILE: JeuChoixDef<{ a: number; b: number; ce1?: boolean; ce2?: boolean }, Signe> = {
  id: "crocodile",
  titre: "Le crocodile",
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    if (classe === "CE2") {
      const res: QuestionChoix<{ a: number; b: number; ce1?: boolean; ce2?: boolean }, Signe>[] = [];
      while (res.length < n) {
        const [a, b] = pairesCE2(couleur, rand);
        if (b < 1000 || b > 9999) continue;
        res.push({ phrase: PHRASE_CROCODILE, reponse: a < b ? "<" : a > b ? ">" : "=", choix: ["<", "=", ">"], donnees: { a, b, ce2: true } });
      }
      return res;
    }
    if (classe === "CE1") {
      const res: QuestionChoix<{ a: number; b: number; ce1?: boolean }, Signe>[] = [];
      while (res.length < n) {
        const [a, b] = pairesCE1(couleur, rand);
        if (b < 100 || b > 999) continue;
        res.push({ phrase: PHRASE_CROCODILE, reponse: a < b ? "<" : a > b ? ">" : "=", choix: ["<", "=", ">"], donnees: { a, b, ce1: true } });
      }
      return res;
    }
    const max = plafondCrocodile(couleur);
    const res: QuestionChoix<{ a: number; b: number }, Signe>[] = [];
    while (res.length < n) {
      const a = entre(rand, 10, max);
      const t = rand();
      let b: number;
      if (couleur === "rouge" && t >= 0.15) b = a + (rand() < 0.5 ? -1 : 1) * entre(rand, 1, 3); // très proches
      else if (t < 0.15) b = a; // égaux
      else if (t < 0.45 && a % 10 !== Math.floor(a / 10) && a % 10 !== 0) b = (a % 10) * 10 + Math.floor(a / 10); // chiffres inversés
      else if (t < 0.75) b = Math.floor(a / 10) * 10 + entre(rand, 0, 9); // même dizaine
      else b = entre(rand, 10, max);
      if (b > max || b < 1) continue;
      const reponse: Signe = a < b ? "<" : a > b ? ">" : "=";
      res.push({ phrase: PHRASE_CROCODILE, reponse, choix: ["<", "=", ">"], donnees: { a, b } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="comparaison" aria-label={`${q.donnees.a} et ${q.donnees.b}`}>
      <span>{ecrireCE2(q.donnees.a)}</span>
      <span class="case-signe">?</span>
      <span>{ecrireCE2(q.donnees.b)}</span>
    </div>
  ),
  libelle: (x) => (x === "<" ? "plus petit que" : x === ">" ? "plus grand que" : "égal à"),
  correction: (q) => (q.donnees.ce2 ? CORRECTION_CROCODILE_CE2 : q.donnees.ce1 ? CORRECTION_CROCODILE_CE1 : CORRECTION_CROCODILE),
  phrases: () => [PHRASE_CROCODILE, CORRECTION_CROCODILE, CORRECTION_CROCODILE_CE1, CORRECTION_CROCODILE_CE2],
};

/* ---------- Qui en a le plus ? (GS, nombres) ---------- */
// Deux groupes du même objet : l'enfant touche celui qui en a le plus. Les
// objets sont de tailles différentes, pour que le plus grand groupe ne soit
// pas forcément celui qui prend le plus de place.

type Place = { c: number; l: number; t: number };
interface Deux {
  objet: ObjetDessin;
  pluriel: string;
  gauche: Place[];
  droite: Place[];
}
const OBJETS: Array<[ObjetDessin, string]> = [
  ["pomme", "pommes"], ["ballon", "ballons"], ["poisson", "poissons"], ["etoile", "étoiles"], ["fraise", "fraises"],
  ["carotte", "carottes"], ["coccinelle", "coccinelles"], ["papillon", "papillons"], ["champignon", "champignons"], ["nounours", "nounours"],
];
const elision = (p: string) => (/^[aeiouyéèh]/i.test(p) ? "d'" : "de ") + p;
export const phrasePlus = (pluriel: string) => `Touche le groupe où il y a le plus ${elision(pluriel)}.`;
export const correctionPlus = (pluriel: string) => `Presque ! Il y avait plus ${elision(pluriel)} ici.`;

function disposer(n: number, rand: Rand, grand: boolean): Place[] {
  return melanger(Array.from({ length: 12 }, (_, k) => ({ c: k % 3, l: Math.floor(k / 3) })), rand)
    .slice(0, n)
    .map((p) => ({ ...p, t: grand ? 1 : 0.62 }));
}

export const QUI_EN_A_LE_PLUS: JeuChoixDef<Deux, "gauche" | "droite"> = {
  id: "qui-en-a-le-plus",
  titre: "Qui en a le plus ?",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    // Jaune : écarts nets ; ensuite, écart d'un seul objet possible.
    const ecartMin = couleur === "jaune" ? 2 : 1;
    // Rouge : de grands groupes très proches (7 contre 8).
    const min = couleur === "rouge" ? 6 : 1;
    const res: QuestionChoix<Deux, "gauche" | "droite">[] = [];
    while (res.length < n) {
      const a = entre(rand, min, 10),
        b = entre(rand, min, 10);
      if (couleur === "rouge" && Math.abs(a - b) > 1) continue;
      if (Math.abs(a - b) < ecartMin) continue;
      const [objet, pluriel] = OBJETS[Math.floor(rand() * OBJETS.length)];
      // Piège : le plus petit groupe a souvent les plus gros objets.
      const piege = rand() < 0.5;
      const gauche = disposer(a, rand, piege ? a < b : true);
      const droite = disposer(b, rand, piege ? b < a : true);
      res.push({ phrase: phrasePlus(pluriel), reponse: a > b ? "gauche" : "droite", choix: ["gauche", "droite"], donnees: { objet, pluriel, gauche, droite } });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x, q) => <Groupe objet={q.donnees.objet} places={x === "gauche" ? q.donnees.gauche : q.donnees.droite} />,
  libelle: (x) => (x === "gauche" ? "le groupe de gauche" : "le groupe de droite"),
  correction: (q) => correctionPlus(q.donnees.pluriel),
  phrases: () => OBJETS.flatMap(([, p]) => [phrasePlus(p), correctionPlus(p)]),
};

function Groupe({ objet, places }: { objet: ObjetDessin; places: Place[] }) {
  const cw = 40,
    ch = 40;
  return (
    <svg viewBox="0 0 120 160" class="groupe" aria-hidden="true">
      {places.map((p, i) => {
        const s = 38 * p.t;
        return <svg key={`${objet}-${i}`} x={(p.c + 0.5) * cw - s / 2} y={(p.l + 0.5) * ch - s / 2} width={s} height={s} viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuObjet(objet) }} />;
      })}
    </svg>
  );
}
