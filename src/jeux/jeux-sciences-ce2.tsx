import type { JSX } from "preact";
import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Sciences et technologie au CE2 (programme du cycle 2 publié en juin 2026).
// La matière : convertir les masses, comparer des contenances, mesurer une durée avec
// un sablier, solide ou liquide. Le vivant : le cycle de vie d'une plante à fleurs,
// les formes larvaire et adulte, la croissance avec mues, la locomotion, la chaîne
// alimentaire, le sol milieu vivant. Le corps : les muscles et les articulations,
// l'effort, apprendre. Les objets : l'ordinateur, la recherche, les pièces d'un objet.
// L'enfant de CE2 lit : les réponses sont souvent écrites, toujours dites par la consigne.

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const debut = (c: CouleurVisee) => c === "jaune" || c === "orange";
const T = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

/** Une question écrite : la phrase, la bonne réponse, deux pièges, la correction, et un dessin éventuel. */
type QR = [string, string, string[], string, DessinSciences?];
type Donnees = { sorte: string; i: number };

/** Un jeu fait de plusieurs listes de questions écrites, débloquées au fil des ceintures. */
function jeuQR(id: string, titre: string, listes: Record<string, QR[]>, sortesDe: (c: CouleurVisee) => string[], dessinsChoix?: (x: string, sorte: string) => DessinSciences | undefined, dessinQuestion?: (sorte: string, i: number) => JSX.Element | null): JeuChoixDef<Donnees, string> {
  return {
    id,
    titre,
    generer: (_classe, couleur, n, rand: Rand = Math.random) => {
      const sortes = sortesDe(couleur);
      const res: QuestionChoix<Donnees, string>[] = [];
      while (res.length < n) {
        const sorte = tirer(sortes, rand);
        const i = Math.floor(rand() * listes[sorte].length);
        const [phrase, rep, pieges] = listes[sorte][i];
        if (res.length && res[res.length - 1].phrase === phrase) continue;
        res.push({ phrase, reponse: rep, choix: melanger([rep, ...pieges], rand), donnees: { sorte, i } });
      }
      return res;
    },
    dessin: (q) => {
      const propre = dessinQuestion?.(q.donnees.sorte, q.donnees.i);
      if (propre) return propre;
      const d = listes[q.donnees.sorte][q.donnees.i][4];
      return d ? <svg class="dessin-sciences" viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(d) }} /> : <div class="consigne-seule" aria-hidden="true" />;
    },
    rendreChoix: (x, q) => {
      const d = dessinsChoix?.(x, q.donnees.sorte);
      if (!d) return <span class="mot-choix">{x}</span>;
      return (
        <span class="categorie">
          <svg viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(d) }} />
          <span class="categorie-nom">{x}</span>
        </span>
      );
    },
    libelle: (x) => x,
    correction: (q) => listes[q.donnees.sorte][q.donnees.i][3],
    phrases: () => Object.values(listes).flatMap((l) => l.flatMap(([p, , , c]) => [p, c])),
  };
}

/* =====================================================================
 * La matière au CE2 : masses, contenances, durées, solide ou liquide
 * ===================================================================== */

export const MASSES_CE2: QR[] = [
  ["Un kilogramme, c'est combien de grammes ?", "1 000 grammes", ["100 grammes", "10 grammes"], "Un kilogramme, c'est mille grammes."],
  ["Un sac de pommes de terre pèse 3 kilogrammes. Combien de grammes ?", "3 000 grammes", ["300 grammes", "30 grammes"], "3 kilogrammes, c'est 3 000 grammes."],
  ["Un paquet pèse 2 000 grammes. Combien de kilogrammes ?", "2 kilogrammes", ["20 kilogrammes", "200 kilogrammes"], "2 000 grammes, c'est 2 kilogrammes."],
  ["Lequel est le plus lourd : 1 kilogramme de plumes, ou 1 kilogramme de cailloux ?", "ils pèsent pareil", ["les cailloux", "les plumes"], "Un kilogramme, c'est un kilogramme : ils pèsent pareil, même si les plumes prennent plus de place."],
  ["Un melon pèse 1 kilogramme et 200 grammes. Combien de grammes en tout ?", "1 200 grammes", ["1 002 grammes", "120 grammes"], "1 kilogramme, c'est 1 000 grammes ; plus 200, cela fait 1 200 grammes."],
];
export const CONTENANCES: QR[] = [
  ["Un litre, c'est combien de demi-litres ?", "2 demi-litres", ["4 demi-litres", "10 demi-litres"], "Deux demi-litres font un litre."],
  ["Quelle bouteille contient le plus : un litre, un demi-litre, ou un quart de litre ?", "un litre", ["un demi-litre", "un quart de litre"], "Un litre, c'est deux demi-litres, ou quatre quarts de litre : c'est le plus grand."],
  ["On verse une bouteille d'un litre dans des verres d'un quart de litre. Combien de verres remplit-on ?", "4 verres", ["2 verres", "10 verres"], "Quatre quarts de litre font un litre : on remplit 4 verres."],
  ["Pour comparer deux liquides, on les verse l'un après l'autre dans…", "un verre gradué", ["une balance", "un thermomètre"], "Le verre gradué permet de lire combien de liquide il y a."],
];
export const ETATS_CE2: QR[] = [
  ["Le lait versé dans un bol prend la forme du bol. Il est…", "liquide", ["solide", "gazeux"], "Un liquide n'a pas de forme propre : il prend la forme du récipient."],
  ["Une bille garde sa forme, dans un bol comme dans une boîte. Elle est…", "solide", ["liquide", "gazeuse"], "Un solide a une forme propre : il la garde partout."],
  ["Quand on penche un verre d'eau, la surface de l'eau reste…", "horizontale", ["penchée", "ronde"], "La surface d'un liquide au repos reste toujours horizontale, plate comme une table."],
  ["Le miel coule lentement et prend la forme du pot. Il est…", "liquide", ["solide", "gazeux"], "Même s'il coule lentement, le miel prend la forme du pot : c'est un liquide."],
  ["Un glaçon posé dans une assiette garde sa forme. Il est…", "solide", ["liquide", "gazeux"], "La glace garde sa forme : c'est un solide."],
];
/** Deux ou trois sabliers identiques, avec plus ou moins de sable. */
export const SABLIERS: QR[] = [
  ["Trois sabliers identiques, avec plus ou moins de sable. Lequel s'écoule le plus longtemps ?", "celui qui a le plus de sable", ["celui qui a le moins de sable", "ils durent pareil"], "Plus il y a de sable, plus le sablier met de temps à s'écouler."],
  ["Deux sabliers identiques ont la même quantité de sable. Que remarques-tu ?", "ils durent pareil", ["le premier dure plus", "le second dure plus"], "Même forme, même trou, même sable : ils mesurent la même durée."],
];

function Sabliers() {
  return (
    <svg class="sabliers" viewBox="0 0 240 110" aria-hidden="true">
      {[0.3, 0.6, 0.9].map((k, i) => {
        const x = 20 + i * 76;
        return (
          <g key={k}>
            <rect x={x} y="4" width="44" height="7" rx="2" fill="#9a6238" {...T} />
            <rect x={x} y="98" width="44" height="7" rx="2" fill="#9a6238" {...T} />
            <path d={`M${x + 4} 11h36c0 22-12 28-12 42s12 20 12 45H${x + 4}c0-25 12-31 12-45S${x + 4} 33 ${x + 4} 11z`} fill="#e6f4fd" {...T} />
            <polygon points={`${x + 22 - (16 * k + 2)},${52 - 36 * k} ${x + 22 + 16 * k + 2},${52 - 36 * k} ${x + 22},52`} fill="#f6c343" />
            <path d={`M${x + 22} 52v44`} stroke="#f6c343" stroke-width="1.4" />
          </g>
        );
      })}
    </svg>
  );
}

export const SCIENCES_MATIERE_CE2 = jeuQR(
  "sciences-matiere-ce2",
  "Masses, contenances, durées",
  { masse: MASSES_CE2, contenance: CONTENANCES, etat: ETATS_CE2, duree: SABLIERS },
  (c) => (debut(c) ? ["etat", "masse"] : fin(c) ? ["masse", "contenance", "duree", "etat"] : ["masse", "contenance", "duree"]),
  (x, sorte) => (sorte === "etat" && (x === "liquide" || x === "solide") ? (x as DessinSciences) : undefined),
  (sorte, i) => (sorte === "duree" && i === 0 ? <Sabliers /> : null),
);

/* =====================================================================
 * Grandir et se transformer : cycle de vie, métamorphoses, mues
 * ===================================================================== */

export const CYCLE_PLANTE: QR[] = [
  ["Dans la vie d'une plante à fleurs, qu'est-ce qui vient en premier ?", "la graine", ["la fleur", "le fruit"], "Tout commence par une graine, qui germe.", "graine"],
  ["La graine germe et devient une jeune plante. Que pousse-t-il ensuite sur la plante ?", "des fleurs", ["des graines", "des racines seulement"], "La jeune plante grandit, puis elle fait des fleurs.", "pousse"],
  ["Après la fleur, que se forme-t-il ?", "le fruit", ["la graine seule", "la racine"], "La fleur se transforme en fruit, qui contient des graines.", "fleur"],
  ["Où se trouvent les graines d'une pomme ?", "dans le fruit", ["dans la racine", "dans la feuille"], "Les graines sont dans le fruit : les pépins de la pomme.", "pomme"],
  ["Comment les graines arrivent-elles loin de la plante ?", "le vent ou les animaux les emportent", ["elles marchent", "elles restent toujours au pied"], "Le vent, l'eau ou les animaux dispersent les graines, qui pousseront ailleurs."],
];
export const METAMORPHOSES: QR[] = [
  ["Qui deviendra un papillon ?", "la chenille", ["le têtard", "le ver de terre"], "La chenille se transforme en chrysalide, puis en papillon : c'est une métamorphose.", "chenille"],
  ["Ce petit animal vit dans l'eau. Qui deviendra-t-il ?", "une grenouille", ["un poisson", "un canard"], "Le têtard est la larve de la grenouille : il perd sa queue et gagne des pattes.", "tetard"],
  ["Entre la chenille et le papillon, l'insecte est…", "une chrysalide", ["un œuf", "un têtard"], "Dans la chrysalide, la chenille se transforme en papillon.", "chrysalide"],
  ["Un chaton ressemble déjà à un chat adulte. Sa croissance est…", "continue, sans mue", ["avec des mues", "avec une métamorphose"], "Les mammifères grandissent petit à petit, sans changer d'enveloppe."],
  ["Le criquet change plusieurs fois d'enveloppe pour grandir. Ce sont des…", "mues", ["métamorphoses", "graines"], "Les insectes comme le criquet grandissent par mues : ils changent d'enveloppe."],
];
export const SCIENCES_GRANDIR = jeuQR("sciences-grandir", "Grandir et se transformer", { cycle: CYCLE_PLANTE, metamorphose: METAMORPHOSES }, (c) => (debut(c) ? ["cycle"] : ["cycle", "metamorphose"]));

/* =====================================================================
 * Les animaux dans leur milieu : se déplacer, se nourrir, le sol
 * ===================================================================== */

export const LOCOMOTION: QR[] = [
  ["Avec quoi le poisson se déplace-t-il dans l'eau ?", "ses nageoires", ["ses pattes", "ses ailes"], "Le poisson nage avec ses nageoires.", "poisson"],
  ["Avec quoi l'oiseau vole-t-il ?", "ses ailes", ["ses nageoires", "sa queue seule"], "L'oiseau vole grâce à ses ailes couvertes de plumes.", "oiseau"],
  ["Avec quoi le papillon vole-t-il ?", "ses ailes", ["ses pattes", "ses antennes"], "Le papillon vole avec ses quatre ailes.", "papillon"],
  ["Le cheval court vite. Avec quoi se déplace-t-il ?", "ses pattes", ["ses ailes", "ses nageoires"], "Le cheval marche, trotte et galope sur ses quatre pattes."],
  ["L'escargot n'a pas de pattes. Comment se déplace-t-il ?", "il rampe", ["il vole", "il nage"], "L'escargot rampe sur son pied, en glissant sur sa bave.", "escargot"],
  ["La chauve-souris n'est pas un oiseau, mais elle vole avec…", "des ailes", ["des nageoires", "des plumes"], "La chauve-souris est un mammifère qui vole avec des ailes de peau."],
];
export const CHAINES: QR[] = [
  ["Dans cette chaîne alimentaire : l'herbe est mangée par le lapin, qui est mangé par…", "le renard", ["la carotte", "le ver de terre"], "L'herbe → le lapin → le renard : chacun mange celui d'avant."],
  ["La salade est mangée par l'escargot, qui est mangé par…", "le hérisson", ["la feuille", "le caillou"], "La salade → l'escargot → le hérisson."],
  ["Les pucerons sont mangés par la coccinelle, qui est mangée par…", "l'oiseau", ["la rose", "le puceron"], "La rose → les pucerons → la coccinelle → l'oiseau."],
  ["Au début d'une chaîne alimentaire, il y a toujours…", "une plante", ["un renard", "un loup"], "Une chaîne alimentaire commence par une plante, qui fabrique sa nourriture avec la lumière."],
];
export const SOL_VIVANT: QR[] = [
  ["Lequel vit dans le sol et l'aère en creusant ?", "le ver de terre", ["le papillon", "le poisson"], "Le ver de terre creuse des galeries : il aère le sol.", "ver"],
  ["Sous une pierre, dans le sol, on peut trouver…", "des cloportes et des mille-pattes", ["des poissons", "des oiseaux"], "Le sol est un milieu vivant : cloportes, mille-pattes, vers et champignons."],
  ["Les champignons qui poussent sur le sol de la forêt sont…", "des êtres vivants", ["des cailloux", "des objets fabriqués"], "Les champignons sont vivants : ils naissent, grandissent et se nourrissent.", "champignon"],
];
export const SCIENCES_ANIMAUX_CE2 = jeuQR(
  "sciences-animaux-ce2",
  "Se déplacer, se nourrir",
  { locomotion: LOCOMOTION, chaine: CHAINES, sol: SOL_VIVANT },
  (c) => (debut(c) ? ["locomotion"] : c === "verte" ? ["locomotion", "chaine"] : ["locomotion", "chaine", "sol"]),
);

/* =====================================================================
 * Le corps en mouvement : muscles, effort, apprendre
 * ===================================================================== */

export const MUSCLES: QR[] = [
  ["Quel muscle se contracte pour plier le bras ?", "le biceps", ["le triceps", "le mollet"], "Le biceps, devant le bras, se contracte pour plier le coude.", "plie"],
  ["Quel muscle se contracte pour tendre le bras ?", "le triceps", ["le biceps", "le cou"], "Le triceps, derrière le bras, se contracte pour tendre le coude."],
  ["Les muscles sont attachés…", "aux os", ["à la peau seulement", "au cœur"], "Les muscles sont attachés aux os : en se contractant, ils les font bouger autour des articulations."],
];
export const EFFORT: QR[] = [
  ["Après avoir couru, ton cœur bat…", "plus vite", ["moins vite", "pareil"], "Pendant l'effort, le cœur bat plus vite : on le sent en prenant son pouls."],
  ["Après avoir couru, tu respires…", "plus vite", ["moins vite", "pareil"], "Pendant l'effort, on respire plus vite pour apporter plus d'air aux muscles."],
  ["Faire du sport régulièrement aide à…", "se sentir bien", ["dormir moins", "grandir moins"], "Bouger régulièrement fait du bien au corps et à l'humeur."],
];
export const APPRENDRE: QR[] = [
  ["Pour bien retenir une poésie, qu'est-ce qui aide le plus ?", "la répéter plusieurs fois", ["la lire une seule fois", "regarder la télévision"], "Le cerveau retient mieux ce qu'on répète plusieurs fois, en faisant des pauses."],
  ["Pour comprendre un texte difficile, il est utile de…", "le relire", ["le sauter", "le lire très vite"], "Relire aide le cerveau à mieux comprendre."],
  ["Pour bien apprendre, le cerveau a besoin de…", "sommeil", ["bonbons", "bruit"], "En dormant, le cerveau range ce qu'on a appris dans la journée."],
];
export const SCIENCES_CORPS_CE2 = jeuQR(
  "sciences-corps-ce2",
  "Le corps en mouvement",
  { muscles: MUSCLES, effort: EFFORT, apprendre: APPRENDRE },
  (c) => (debut(c) ? ["muscles", "effort"] : ["muscles", "effort", "apprendre"]),
);

/* =====================================================================
 * L'ordinateur et les objets
 * ===================================================================== */

export const ORDINATEUR: QR[] = [
  ["À quoi sert le clavier de l'ordinateur ?", "à entrer des informations", ["à afficher des images", "à calculer"], "Le clavier sert à la saisie : on entre des lettres et des chiffres.", "ordinateur"],
  ["À quoi sert l'écran ?", "à afficher les informations", ["à taper du texte", "à enregistrer"], "L'écran affiche les informations : c'est la restitution.", "ordinateur"],
  ["Quelle pièce de l'ordinateur fait les calculs ?", "le processeur", ["l'écran", "le clavier"], "Le processeur traite les informations : il fait les calculs.", "ordinateur"],
  ["Pour trouver une information sur internet, on utilise…", "un moteur de recherche", ["un correcteur", "une imprimante"], "Le moteur de recherche trouve des pages sur le sujet demandé."],
  ["Pour ne pas perdre le texte qu'on vient de taper, il faut…", "l'enregistrer", ["éteindre l'ordinateur", "l'effacer"], "On enregistre son travail pour le retrouver plus tard."],
  ["Sur une page internet, faut-il croire tout ce qu'on lit ?", "non, il faut vérifier", ["oui, tout est vrai", "oui, si c'est écrit en gros"], "Sur internet, tout n'est pas vrai : on vérifie avec d'autres sources ou un adulte."],
];
export const PIECES: QR[] = [
  ["Quelle pièce de la pince à linge la fait se refermer ?", "le ressort", ["le bois", "la couleur"], "Le ressort de la pince à linge la fait se refermer sur le linge."],
  ["Un stylo à bille est fait de plusieurs pièces. Laquelle contient l'encre ?", "la cartouche", ["le capuchon", "le bouchon du bas"], "La cartouche, à l'intérieur du stylo, contient l'encre."],
  ["Pour sauter à la corde, il existe des cordes simples, avec poignées, réglables… Pourquoi autant ?", "pour répondre au même besoin de façons différentes", ["parce qu'elles sont cassées", "pour faire joli seulement"], "Pour un même besoin, il existe souvent plusieurs objets techniques différents."],
];
export const SCIENCES_NUMERIQUE = jeuQR("sciences-numerique", "L'ordinateur et les objets", { ordinateur: ORDINATEUR, pieces: PIECES }, (c) => (debut(c) ? ["ordinateur"] : ["ordinateur", "pieces"]));
