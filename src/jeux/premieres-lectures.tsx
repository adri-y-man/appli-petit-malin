import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { useEtape } from "../ui/correction";
import { melanger, type Apres, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Mes premières lectures (CP, ceinture jaune de lecture, période 1).
// L'enfant lit SEUL un mot entièrement déchiffrable avec les sons de la période 1
// (l r m s f ch n p t, a i o u é) : le renard ne le lit jamais avant la réponse.
// Deux sortes de questions, en alternance :
// - « lis et montre » : le mot est écrit, l'enfant touche le bon dessin ;
// - « regarde et lis » : le dessin est montré, l'enfant touche le bon mot parmi
//   des mots qui se ressemblent (une lettre changée ou deux lettres inversées).
// Les syllabes sont écrites en deux couleurs, comme dans les manuels de CP.
// Après une erreur, le renard relit le mot syllabe par syllabe.

export interface MotIllustre {
  mot: string;
  syllabes: string[];
  objet: ObjetDessin;
}

/** Mots de la période 1 qui ont un dessin validé. */
export const PREMIERS_MOTS: MotIllustre[] = [
  { mot: "chat", syllabes: ["chat"], objet: "chat" },
  { mot: "moto", syllabes: ["mo", "to"], objet: "moto" },
  { mot: "lune", syllabes: ["lu", "ne"], objet: "lune" },
  { mot: "pomme", syllabes: ["pom", "me"], objet: "pomme" },
  { mot: "tomate", syllabes: ["to", "ma", "te"], objet: "tomate" },
  // Dessinés pour ce jeu (planche « Dessins pour lire », 11 décembre 2026).
  { mot: "tortue", syllabes: ["tor", "tue"], objet: "tortue" },
  { mot: "ruche", syllabes: ["ru", "che"], objet: "ruche" },
  { mot: "tulipe", syllabes: ["tu", "li", "pe"], objet: "tulipe" },
  { mot: "ananas", syllabes: ["a", "na", "nas"], objet: "ananas" },
  { mot: "piano", syllabes: ["pia", "no"], objet: "piano" },
  { mot: "lama", syllabes: ["la", "ma"], objet: "lama" },
  { mot: "niche", syllabes: ["ni", "che"], objet: "niche" },
  { mot: "pirate", syllabes: ["pi", "ra", "te"], objet: "pirate" },
  { mot: "mur", syllabes: ["mur"], objet: "mur" },
  { mot: "tipi", syllabes: ["ti", "pi"], objet: "tipi" },
  { mot: "fée", syllabes: ["fée"], objet: "fee" },
  { mot: "tasse", syllabes: ["tas", "se"], objet: "tasse" },
  { mot: "pile", syllabes: ["pi", "le"], objet: "pile" },
  { mot: "pull", syllabes: ["pull"], objet: "pull" },
  { mot: "momie", syllabes: ["mo", "mie"], objet: "momie" },
  { mot: "mamie", syllabes: ["ma", "mie"], objet: "mamie" },
  { mot: "papi", syllabes: ["pa", "pi"], objet: "papi" },
  { mot: "marmite", syllabes: ["mar", "mi", "te"], objet: "marmite" },
  { mot: "épi", syllabes: ["é", "pi"], objet: "epi" },
  { mot: "râpe", syllabes: ["râ", "pe"], objet: "rape" },
  { mot: "tutu", syllabes: ["tu", "tu"], objet: "tutu" },
  { mot: "lasso", syllabes: ["las", "so"], objet: "lasso" },
  { mot: "tapis", syllabes: ["ta", "pis"], objet: "tapis" },
  { mot: "rat", syllabes: ["rat"], objet: "rat" },
  { mot: "mule", syllabes: ["mu", "le"], objet: "mule" },
];

export const PHRASE_LIS = "Lis le mot, puis touche le bon dessin.";
export const PHRASE_REGARDE = "Regarde le dessin, puis touche le bon mot.";
/** Après une erreur : le renard relit le mot en détachant les syllabes. */
export const correctionLecture = (m: MotIllustre) => (m.syllabes.length > 1 ? `On lit : ${m.syllabes.join("… ")}… ${m.mot} !` : `On lit : ${m.mot} !`);

type Sens = "lis" | "regarde";
interface Donnees {
  sens: Sens;
  mot: MotIllustre;
}

const parMot = (mot: string) => PREMIERS_MOTS.find((m) => m.mot === mot);

/** Les graphèmes de la période 1 qui se confondent à l'œil (« ch » compte pour une seule unité). */
const CONFUSIONS_P1: Record<string, string[]> = {
  m: ["n"], n: ["m", "u"], u: ["n", "o"], l: ["t", "i"], t: ["l", "f"], f: ["t"], r: ["n"], p: ["n"], s: ["ch"], ch: ["s"],
  a: ["o"], o: ["a", "u"], i: ["l", "u"], é: ["a"],
};
const graphemes = (mot: string) => mot.match(/ch|./g) ?? [];

/**
 * Deux mots presque identiques, faits uniquement de lettres de la période 1 : un
 * graphème remplacé par un autre qui lui ressemble, ou deux graphèmes inversés. Le
 * « ch » n'est jamais coupé en deux. Ce ne sont pas de vrais mots dessinés.
 */
export function leurresP1(mot: string, rand: Rand): string[] {
  const g = graphemes(mot);
  const candidats = new Set<string>();
  g.forEach((x, i) => (CONFUSIONS_P1[x] ?? []).forEach((y) => candidats.add([...g.slice(0, i), y, ...g.slice(i + 1)].join(""))));
  for (let i = 0; i + 1 < g.length; i++) if (g[i] !== g[i + 1]) candidats.add([...g.slice(0, i), g[i + 1], g[i], ...g.slice(i + 2)].join(""));
  candidats.delete(mot);
  PREMIERS_MOTS.forEach((m) => candidats.delete(m.mot));
  return melanger([...candidats], rand).slice(0, 2);
}

export const PREMIERES_LECTURES: JeuChoixDef<Donnees, string> = {
  id: "premieres-lectures",
  titre: "Mes premières lectures",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<Donnees, string>[] = [];
    let tirage: MotIllustre[] = [];
    for (let k = 0; res.length < n; k++) {
      if (!tirage.length) tirage = melanger(PREMIERS_MOTS, rand);
      const m = tirage.pop()!;
      if (res.length && res[res.length - 1].reponse === m.mot) continue;
      const sens: Sens = k % 2 ? "regarde" : "lis";
      const autres = sens === "lis" ? melanger(PREMIERS_MOTS.filter((x) => x !== m), rand).slice(0, 2).map((x) => x.mot) : leurresP1(m.mot, rand);
      if (autres.length < 2) continue;
      res.push({ phrase: sens === "lis" ? PHRASE_LIS : PHRASE_REGARDE, reponse: m.mot, choix: melanger([m.mot, ...autres], rand), donnees: { sens, mot: m } });
    }
    return res;
  },
  dessin: (q, _cache, apres) => (q.donnees.sens === "lis" ? <MotAlire m={q.donnees.mot} apres={apres ?? null} /> : (
          <div class="objet-a-lire-bloc">
            <div class="objet-a-lire"><Dessin objet={q.donnees.mot.objet} /></div>
            {/* Après une erreur, le mot apparaît sous le dessin et le renard le relit. */}
            {apres === "faux" && <MotAlire m={q.donnees.mot} apres="faux" petit />}
          </div>
        )),
  rendreChoix: (x, q) => (q.donnees.sens === "lis" ? <Dessin objet={parMot(x)!.objet} /> : <span class="mot-choix">{x}</span>),
  libelle: (x) => x,
  correction: (q) => correctionLecture(q.donnees.mot),
  dureeCorrection: (q) => 350 + (q.donnees.mot.syllabes.length + 1) * 650,
  phrases: () => [PHRASE_LIS, PHRASE_REGARDE, ...PREMIERS_MOTS.map(correctionLecture)],
};

function Dessin({ objet, taille }: { objet: ObjetDessin; taille?: number }) {
  return <svg viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(objet) }} />;
}

/** Le mot, en syllabes de deux couleurs. Après une erreur, chaque syllabe s'allume à son tour. */
function MotAlire({ m, apres, petit = false }: { m: MotIllustre; apres: Apres; petit?: boolean }) {
  // Une syllabe allumée à la fois, puis le mot entier (étape finale).
  const n = m.syllabes.length;
  const etape = useEtape(apres === "faux", n + 1, 650);
  const entier = apres === "faux" && etape > n;
  return (
    <p class={`mot-a-lire ${petit ? "petit" : ""} ${entier ? "entier" : ""}`} aria-label={m.mot}>
      {m.syllabes.map((s, k) => (
        <span key={k} class={`syllabe s${k % 2} ${apres === "faux" && !entier && k === etape - 1 ? "allumee" : ""}`}>
          {s}
        </span>
      ))}
    </p>
  );
}
