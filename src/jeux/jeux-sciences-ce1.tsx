import { contenuSciences, type DessinSciences } from "../ui/dessins-sciences";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Sciences et technologie au CE1 (programme du cycle 2 publié en juin 2026).
// La matière : peser avec une balance et des masses marquées, les changements
// d'état de l'eau, l'air, le circuit électrique. Les êtres vivants : les besoins
// et les parties d'une plante, le régime alimentaire des animaux, les sens, les
// relations entre êtres vivants. Le corps : les apports des aliments, le repas
// équilibré, les dents, l'attention. Les objets : leurs parties, l'énergie
// électrique, commander un robot.

const tirer = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fin = (c: CouleurVisee) => c === "noire" || c === "rouge";
const T = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

function serie<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R>) {
  const res: QuestionChoix<D, R>[] = [];
  let garde = 0;
  while (res.length < n && garde++ < n * 50) {
    const q = faire();
    // Une question vide : le tirage n'a pas abouti, on recommence.
    if (!q.phrase) continue;
    if (res.length && res[res.length - 1].phrase === q.phrase && res[res.length - 1].reponse === q.reponse) continue;
    res.push(q);
  }
  return res;
}

const Dessin = ({ id, classe = "objet" }: { id: DessinSciences; classe?: string }) => (
  <svg class={classe} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(id) }} />
);
const Carte = ({ ids, nom }: { ids: DessinSciences[]; nom: string }) => (
  <span class="categorie">
    <svg class={ids.length > 1 ? "groupe" : ""} viewBox={`0 0 ${64 * ids.length} 64`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ids.map((d, i) => `<g transform="translate(${64 * i} 0)">${contenuSciences(d)}</g>`).join("") }} />
    <span class="categorie-nom">{nom}</span>
  </span>
);
const Mot = ({ m }: { m: string }) => <span class="mot-choix">{m}</span>;
const consigneSeule = () => <div class="consigne-seule" aria-hidden="true" />;
/** Une question à réponses écrites : la phrase, la bonne réponse, les leurres, la correction. */
type QR = [string, string, string[], string];
const questionQR = <S extends string>(qr: QR, i: number, sorte: S, rand: Rand) => ({ phrase: qr[0], reponse: qr[1], choix: melanger([qr[1], ...qr[2]], rand), donnees: { sorte, i } });

/* =====================================================================
 * La balance et les masses marquées
 * ===================================================================== */

interface APeser {
  id: DessinSciences;
  nom: string;
  min: number;
  max: number;
}
export const OBJETS_A_PESER: APeser[] = [
  { id: "pomme", nom: "la pomme", min: 120, max: 220 },
  { id: "poire", nom: "la poire", min: 130, max: 230 },
  { id: "banane", nom: "la banane", min: 110, max: 190 },
  { id: "tasse", nom: "la tasse", min: 200, max: 340 },
  { id: "nounours", nom: "le nounours", min: 150, max: 400 },
  { id: "livre", nom: "le livre", min: 250, max: 650 },
  { id: "caillou", nom: "le caillou", min: 300, max: 900 },
];
/** La boîte de masses marquées de la classe. */
export const BOITE = [500, 200, 200, 100, 50, 20, 20, 10, 5];
/** Les masses de la boîte qui font exactement m grammes (en prenant les plus grosses d'abord). */
export function decomposer(m: number): number[] {
  const res: number[] = [];
  let reste = m;
  for (const x of BOITE)
    if (x <= reste) {
      res.push(x);
      reste -= x;
    }
  return reste === 0 ? res : [];
}
export const phrasePesee = (o: APeser) => `La balance est en équilibre. Combien pèse ${o.nom} ?`;
export const CORRECTION_PESEE = "La balance est en équilibre : l'objet pèse autant que toutes les masses marquées ensemble. Ajoute-les.";
export const PHRASE_PLUS_LOURD = "Voici ce que la balance a mesuré. Quel objet est le plus lourd ?";
export const PHRASE_PLUS_LEGER = "Voici ce que la balance a mesuré. Quel objet est le plus léger ?";
export const CORRECTION_COMPARER = "Compare les nombres de grammes : plus il y a de grammes, plus l'objet est lourd.";

function BalanceEquilibre({ objet, masses }: { objet: DessinSciences; masses: number[] }) {
  const largeur = (m: number) => 14 + Math.sqrt(m) * 1.3;
  let x = 196 - masses.reduce((s, m) => s + largeur(m) + 3, 0) / 2;
  return (
    <svg class="balance" viewBox="0 0 260 180" aria-hidden="true">
      <path d="M92 174l10-14h56l10 14z" fill="#8a5a34" {...T} />
      <rect x="124" y="128" width="12" height="34" fill="#b5794a" {...T} />
      {[64, 196].map((cx) => (
        <g key={cx}>
          <rect x={cx - 4} y="112" width="8" height="16" fill="#8794a8" {...T} />
          <path d={`M${cx - 46} 106h92c-3 7-12 10-46 10s-43-3-46-10z`} fill="#c9d6e2" {...T} />
        </g>
      ))}
      <path d="M44 128h172" stroke="#1f2a3c" stroke-width="10" stroke-linecap="round" />
      <path d="M44 128h172" stroke="#9a6238" stroke-width="7" stroke-linecap="round" />
      <circle cx="130" cy="128" r="6" fill="#f6c343" {...T} />
      <svg x="28" y="34" width="72" height="72" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(objet) }} />
      {masses.map((m, i) => {
        const w = largeur(m),
          h = 14 + Math.sqrt(m) * 1.6;
        const g = (
          <g key={i}>
            <rect x={x} y={106 - h} width={w} height={h} rx="3" fill="#d9b25a" {...T} />
            <rect x={x + w / 2 - 3} y={106 - h - 5} width="6" height="5" rx="1.5" fill="#d9b25a" {...T} />
            <text x={x + w / 2} y={106 - h / 2 + 4} text-anchor="middle" font-size={m >= 100 ? 11 : 9} font-weight="800" fill="#1f2a3c">
              {m}
            </text>
          </g>
        );
        x += w + 3;
        return g;
      })}
      <text x="196" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#5a6577">en grammes</text>
    </svg>
  );
}

function Mesures({ objets }: { objets: Array<{ id: DessinSciences; g: number }> }) {
  return (
    <svg class="mesures" viewBox="0 0 270 120" aria-hidden="true">
      {objets.map((o, i) => (
        <g key={o.id}>
          <svg x={14 + i * 86} y="4" width="70" height="70" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(o.id) }} />
          <rect x={10 + i * 86} y="80" width="78" height="32" rx="10" fill="#fff" {...T} />
          <text x={49 + i * 86} y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#1f2a3c">
            {o.g} g
          </text>
        </g>
      ))}
    </svg>
  );
}

type DonneesPesee = { sorte: "pesee" | "comparer"; objet?: APeser; masses?: number[]; mesures?: Array<{ id: DessinSciences; g: number }>; lourd?: boolean };
export const SCIENCES_PESER: JeuChoixDef<DonneesPesee, string> = {
  id: "sciences-peser",
  titre: "La balance et les masses",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    serie<DonneesPesee, string>(n, () => {
      if (fin(couleur) && rand() < 0.4) {
        const trois = melanger(OBJETS_A_PESER, rand).slice(0, 3);
        const mesures = trois.map((o) => ({ id: o.id, g: o.min + 10 * Math.floor(rand() * ((o.max - o.min) / 10 + 1)) }));
        if (new Set(mesures.map((m) => m.g)).size < 3) return { phrase: "", reponse: "", choix: [], donnees: { sorte: "comparer" } };
        const lourd = rand() < 0.5;
        const rep = [...mesures].sort((a, b) => (lourd ? b.g - a.g : a.g - b.g))[0].id;
        return { phrase: lourd ? PHRASE_PLUS_LOURD : PHRASE_PLUS_LEGER, affiche: lourd ? "Quel objet est le plus lourd ?" : "Quel objet est le plus léger ?", reponse: rep, choix: melanger(trois.map((o) => o.id), rand), donnees: { sorte: "comparer", mesures, lourd } };
      }
      // Avant la ceinture noire, des objets légers et des masses de 100 g au plus.
      const objets = fin(couleur) ? OBJETS_A_PESER : OBJETS_A_PESER.filter((o) => o.max <= 400);
      const objet = tirer(objets, rand);
      const max = fin(couleur) ? objet.max : Math.min(objet.max, 290);
      const pas = fin(couleur) ? 5 : 10;
      const m = objet.min + pas * Math.floor(rand() * ((max - objet.min) / pas + 1));
      const masses = decomposer(m);
      // Les leurres : oublier une masse, ou en compter une de trop.
      const oubli = m - masses[masses.length - 1];
      const enTrop = m + masses[0];
      const voisin = m + (rand() < 0.5 ? 10 : -10);
      const leurres = [...new Set([oubli, enTrop, voisin].filter((x) => x > 0 && x !== m))].slice(0, 2);
      return { phrase: phrasePesee(objet), affiche: `Combien pèse ${objet.nom} ?`, reponse: `${m} g`, choix: melanger([m, ...leurres].map((x) => `${x} g`), rand), donnees: { sorte: "pesee", objet, masses } };
    }),
  dessin: (q) => (q.donnees.sorte === "pesee" ? <BalanceEquilibre objet={q.donnees.objet!.id} masses={q.donnees.masses!} /> : <Mesures objets={q.donnees.mesures!} />),
  rendreChoix: (x, q) => (q.donnees.sorte === "pesee" ? <Mot m={x} /> : <Dessin id={x as DessinSciences} />),
  libelle: (x) => OBJETS_A_PESER.find((o) => o.id === x)?.nom ?? x.replace(" g", " grammes"),
  correction: (q) => (q.donnees.sorte === "pesee" ? CORRECTION_PESEE : CORRECTION_COMPARER),
  phrases: () => [CORRECTION_PESEE, PHRASE_PLUS_LOURD, PHRASE_PLUS_LEGER, CORRECTION_COMPARER, ...OBJETS_A_PESER.map(phrasePesee)],
};

/* =====================================================================
 * L'eau change d'état ; l'air est une matière
 * ===================================================================== */

export const TRANSFORMATIONS: Array<[string, "liquide" | "solide", string]> = [
  ["On met un verre d'eau au congélateur toute la nuit. Le matin, l'eau est-elle liquide ou solide ?", "solide", "Au froid, l'eau gèle : elle devient solide, c'est de la glace."],
  ["On laisse un glaçon au soleil. Une heure après, l'eau est-elle liquide ou solide ?", "liquide", "Au chaud, la glace fond : elle redevient liquide."],
  ["En hiver, il gèle dehors. L'eau de la flaque devient-elle liquide ou solide ?", "solide", "Quand il gèle, l'eau de la flaque devient de la glace : elle est solide."],
  ["Au printemps, la neige fond dans la montagne. Elle devient liquide ou solide ?", "liquide", "La neige fond : elle devient de l'eau liquide, qui coule dans les rivières."],
];
export const CHANGEMENTS: QR[] = [
  ["L'eau liquide devient de la glace. Comment s'appelle ce changement d'état ?", "la solidification", ["la fusion", "la pluie"], "Quand l'eau devient solide, c'est la solidification."],
  ["La glace devient de l'eau liquide. Comment s'appelle ce changement d'état ?", "la fusion", ["la solidification", "la neige"], "Quand la glace devient liquide, c'est la fusion."],
  ["On peut faire geler de l'eau, puis la faire fondre, puis la faire geler encore. Est-ce possible ?", "oui, autant de fois qu'on veut", ["non, une seule fois", "non, jamais"], "Oui : l'eau peut geler et fondre autant de fois qu'on veut. Le changement d'état est réversible."],
  ["Une bouteille d'eau pèse 500 grammes. On la met au congélateur. Combien pèse-t-elle quand l'eau a gelé ?", "500 g", ["400 g", "600 g"], "Elle pèse toujours 500 grammes : la masse ne change pas quand l'eau gèle."],
  ["Un glaçon pèse 20 grammes. Il fond dans un verre. Combien pèse l'eau du verre ?", "20 g", ["10 g", "30 g"], "L'eau pèse 20 grammes, comme le glaçon : la masse ne change pas quand la glace fond."],
  ["Quand l'eau gèle dans une bouteille, la glace prend-elle plus de place, moins de place, ou autant ?", "plus de place", ["moins de place", "autant de place"], "La glace prend plus de place que l'eau liquide : c'est pour cela qu'une bouteille pleine peut éclater au congélateur."],
];
export const AIR: QR[] = [
  ["On enfonce un verre retourné dans l'eau. L'eau n'entre pas dans le verre. Qu'est-ce qui l'en empêche ?", "l'air qui est dans le verre", ["rien du tout", "le froid"], "Le verre n'est pas vide : il est plein d'air, et l'air prend de la place."],
  ["Un ballon de baudruche gonflé est rempli de…", "d'air", ["de rien du tout", "d'eau"], "Le ballon est rempli d'air : l'air est une matière, même si on ne la voit pas."],
  ["Le vent, qu'est-ce que c'est ?", "de l'air qui bouge", ["de la fumée", "du froid"], "Le vent, c'est de l'air qui se déplace."],
];

type DonneesEtats = { sorte: "transformation" | "changement" | "air"; i: number };
export const SCIENCES_ETATS: JeuChoixDef<DonneesEtats, string> = {
  id: "sciences-etats",
  titre: "L'eau et l'air",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesEtats["sorte"][] = couleur === "jaune" ? ["transformation"] : fin(couleur) ? ["transformation", "changement", "changement", "air"] : ["transformation", "changement", "air"];
    // Les questions de masse et de volume arrivent à la ceinture noire.
    const changements = fin(couleur) ? CHANGEMENTS : CHANGEMENTS.slice(0, 3);
    return serie<DonneesEtats, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "transformation") {
        const i = Math.floor(rand() * TRANSFORMATIONS.length);
        return { phrase: TRANSFORMATIONS[i][0], reponse: TRANSFORMATIONS[i][1], choix: ["liquide", "solide"], donnees: { sorte, i } };
      }
      if (sorte === "air") {
        const i = Math.floor(rand() * AIR.length);
        return questionQR(AIR[i], i, sorte, rand);
      }
      const i = Math.floor(rand() * changements.length);
      return questionQR(changements[i], i, sorte, rand);
    });
  },
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => (q.donnees.sorte === "transformation" ? <Carte ids={[x as "liquide" | "solide"]} nom={x} /> : <Mot m={x} />),
  libelle: (x) => x,
  correction: (q) => (q.donnees.sorte === "transformation" ? TRANSFORMATIONS[q.donnees.i][2] : q.donnees.sorte === "air" ? AIR[q.donnees.i][3] : CHANGEMENTS[q.donnees.i][3]),
  phrases: () => [...TRANSFORMATIONS.flatMap(([p, , c]) => [p, c]), ...[...CHANGEMENTS, ...AIR].flatMap(([p, , , c]) => [p, c])],
};

/* =====================================================================
 * Objets et électricité : le circuit, conducteurs et isolants, les parties d'un objet
 * ===================================================================== */

export type EtatCircuit = "ferme" | "interrupteur-ouvert" | "fil-debranche";
export const PHRASE_CIRCUIT = "Regarde bien le circuit. L'ampoule va-t-elle s'allumer ?";
export const CORRECTIONS_CIRCUIT: Record<EtatCircuit, string> = {
  ferme: "Le circuit est fermé : le courant fait le tour, de la pile à l'ampoule. L'ampoule s'allume.",
  "interrupteur-ouvert": "L'interrupteur est ouvert : le circuit est coupé, le courant ne passe pas. L'ampoule reste éteinte.",
  "fil-debranche": "Un fil est débranché : le circuit est ouvert, le courant ne passe pas. L'ampoule reste éteinte.",
};

/** Une pile, un interrupteur et une ampoule reliés par des fils. */
export function Circuit({ etat }: { etat: EtatCircuit }) {
  const ouvert = etat === "interrupteur-ouvert",
    debranche = etat === "fil-debranche";
  const fil = { fill: "none", stroke: "#e0453a", "stroke-width": 4, "stroke-linecap": "round" as const, "stroke-linejoin": "round" as const };
  return (
    <svg class="circuit" viewBox="0 0 260 180" aria-hidden="true">
      <rect x="0" y="0" width="260" height="180" rx="14" fill="#f3f6fa" />
      {/* La pile, en bas à gauche */}
      <rect x="30" y="116" width="76" height="40" rx="6" fill="#3f7fe0" {...T} />
      <rect x="30" y="116" width="26" height="40" rx="6" fill="#f6c343" {...T} />
      <text x="44" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f2a3c">+</text>
      <text x="92" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">−</text>
      <rect x="22" y="130" width="8" height="12" rx="2" fill="#8794a8" {...T} />
      <rect x="106" y="130" width="8" height="12" rx="2" fill="#8794a8" {...T} />
      {/* L'ampoule, en haut au milieu */}
      <svg x="102" y="6" width="56" height="56" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences("ampouleEteinte") }} />
      {/* Les fils */}
      <path d="M22 136H12V58h106" {...fil} />
      {debranche ? <path d="M142 58h62" {...fil} /> : <path d="M142 58h106v78h-46" {...fil} />}
      {debranche && (
        <>
          <path d="M248 74v62h-46" {...fil} />
          <circle cx="204" cy="58" r="4" fill="#8794a8" {...T} />
          <circle cx="248" cy="74" r="4" fill="#8794a8" {...T} />
        </>
      )}
      <path d="M160 136h-46" {...fil} />
      {/* L'interrupteur, en bas à droite */}
      <circle cx="166" cy="136" r="5" fill="#8794a8" {...T} />
      <circle cx="198" cy="136" r="5" fill="#8794a8" {...T} />
      <path d={ouvert ? "M166 136l28-20" : "M166 136h32"} stroke="#1f2a3c" stroke-width="5" stroke-linecap="round" />
      <path d="M160 136h1M203 136h-1" stroke="#e0453a" stroke-width="4" />
    </svg>
  );
}

export const CONDUCTEURS: Array<[DessinSciences, string, boolean]> = [
  ["cle", "la clé en métal", true],
  ["trombone", "le trombone en métal", true],
  ["piece", "la pièce de monnaie", true],
  ["regle", "la règle en plastique", false],
  ["gomme", "la gomme", false],
  ["verre", "le verre", false],
  ["papier", "la feuille de papier", false],
  ["cuillere", "la cuillère en bois", false],
];
export const phraseConducteur = (nom: string) => `On met ${nom} dans le circuit, à la place d'un fil. Le courant passe-t-il ? Conducteur ou isolant ?`;
export const correctionConducteur = (nom: string, c: boolean) => (c ? `${maj(nom)} laisse passer le courant : c'est un conducteur. L'ampoule reste allumée.` : `${maj(nom)} ne laisse pas passer le courant : c'est un isolant. L'ampoule s'éteint.`);

export const ELECTRIQUES: DessinSciences[] = ["lampe", "ordinateur"];
const NON_ELECTRIQUES: DessinSciences[] = ["fouet", "lunettes", "velo", "parapluie", "ciseaux"];
export const PHRASE_ELECTRIQUE = "Lequel de ces objets a besoin d'électricité pour fonctionner ?";
export const CORRECTION_ELECTRIQUE: Record<string, string> = {
  lampe: "La lampe torche a besoin d'une pile : elle fonctionne avec l'électricité.",
  ordinateur: "L'ordinateur a besoin d'électricité : il se branche ou il a une batterie.",
};

export const PARTIES_OBJETS: QR[] = [
  ["À quoi sert la coque dure du casque de vélo ?", "à protéger la tête", ["à tenir le casque", "à faire joli"], "La coque dure protège la tête si on tombe."],
  ["À quoi sert la sangle du casque de vélo ?", "à tenir le casque sur la tête", ["à protéger la tête", "à éclairer la route"], "La sangle tient le casque bien attaché sur la tête."],
  ["À quoi sert la doublure du manteau ?", "à tenir chaud", ["à ranger des objets", "à fermer le manteau"], "La doublure, à l'intérieur, tient chaud."],
  ["À quoi servent les poches du manteau ?", "à ranger des objets", ["à tenir chaud", "à fermer le manteau"], "Les poches servent à ranger des objets."],
  ["À quoi sert la fermeture éclair du manteau ?", "à fermer le manteau", ["à ranger des objets", "à tenir le casque"], "La fermeture éclair sert à fermer le manteau."],
];

type DonneesElec = { sorte: "circuit" | "conducteur" | "electrique" | "parties"; etat?: EtatCircuit; i?: number };
export const SCIENCES_ELECTRICITE: JeuChoixDef<DonneesElec, string> = {
  id: "sciences-electricite",
  titre: "Objets et électricité",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesElec["sorte"][] = couleur === "jaune" || couleur === "orange" || couleur === "verte" ? ["circuit", "electrique"] : ["circuit", "conducteur", "electrique", "parties"];
    return serie<DonneesElec, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "circuit") {
        const etat = tirer<EtatCircuit>(["ferme", "ferme", "interrupteur-ouvert", "fil-debranche"], rand);
        return { phrase: PHRASE_CIRCUIT, affiche: "L'ampoule va-t-elle s'allumer ?", reponse: etat === "ferme" ? "oui" : "non", choix: ["oui", "non"], donnees: { sorte, etat } };
      }
      if (sorte === "conducteur") {
        const i = Math.floor(rand() * CONDUCTEURS.length);
        return { phrase: phraseConducteur(CONDUCTEURS[i][1]), affiche: `${maj(CONDUCTEURS[i][1])} : conducteur ou isolant ?`, reponse: CONDUCTEURS[i][2] ? "conducteur" : "isolant", choix: ["conducteur", "isolant"], donnees: { sorte, i } };
      }
      if (sorte === "parties") {
        const i = Math.floor(rand() * PARTIES_OBJETS.length);
        return questionQR(PARTIES_OBJETS[i], i, sorte, rand);
      }
      const rep = tirer(ELECTRIQUES, rand);
      return { phrase: PHRASE_ELECTRIQUE, reponse: rep, choix: melanger([rep, ...melanger(NON_ELECTRIQUES, rand).slice(0, 2)], rand), donnees: { sorte } };
    });
  },
  dessin: (q) =>
    q.donnees.sorte === "circuit" ? <Circuit etat={q.donnees.etat!} /> : q.donnees.sorte === "conducteur" ? <Dessin id={CONDUCTEURS[q.donnees.i!][0]} classe="dessin-sciences" /> : consigneSeule(),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "circuit") return <Carte ids={[x === "oui" ? "ampouleAllumee" : "ampouleEteinte"]} nom={x === "oui" ? "oui, elle s'allume" : "non, elle reste éteinte"} />;
    if (s === "conducteur") return <Carte ids={[x === "conducteur" ? "ampouleAllumee" : "ampouleEteinte"]} nom={x} />;
    if (s === "electrique") return <Dessin id={x as DessinSciences} />;
    return <Mot m={x} />;
  },
  libelle: (x) => x,
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "circuit") return CORRECTIONS_CIRCUIT[d.etat!];
    if (d.sorte === "conducteur") return correctionConducteur(CONDUCTEURS[d.i!][1], CONDUCTEURS[d.i!][2]);
    if (d.sorte === "electrique") return CORRECTION_ELECTRIQUE[q.reponse];
    return PARTIES_OBJETS[d.i!][3];
  },
  phrases: () => [
    PHRASE_CIRCUIT,
    ...Object.values(CORRECTIONS_CIRCUIT),
    ...CONDUCTEURS.flatMap(([, nom, c]) => [phraseConducteur(nom), correctionConducteur(nom, c)]),
    PHRASE_ELECTRIQUE,
    ...Object.values(CORRECTION_ELECTRIQUE),
    ...PARTIES_OBJETS.flatMap(([p, , , c]) => [p, c]),
  ],
};

/* =====================================================================
 * Plantes et animaux : se nourrir, les parties d'une plante, vivre ensemble
 * ===================================================================== */

export type PartiePlante = "fleur" | "feuille" | "tige" | "racine";
export const PARTIES_PLANTE: Record<PartiePlante, { nom: string; x: number; y: number }> = {
  fleur: { nom: "la fleur", x: 50, y: 20 },
  feuille: { nom: "la feuille", x: 72, y: 56 },
  tige: { nom: "la tige", x: 50, y: 84 },
  racine: { nom: "la racine", x: 50, y: 118 },
};

/** Une plante dans la terre, vue en coupe : la fleur, les feuilles, la tige, les racines. */
export function Plante({ point, petit }: { point?: PartiePlante; petit?: boolean }) {
  const p = point && PARTIES_PLANTE[point];
  return (
    <svg class={`plante ${petit ? "petit" : ""}`} viewBox="0 0 100 140" aria-hidden="true">
      <rect x="0" y="0" width="100" height="92" rx="8" fill="#dff2fb" />
      <path d="M0 92h100v40c0 4-4 8-8 8H8c-4 0-8-4-8-8z" fill="#9a6a3e" />
      <path d="M50 92c0 10-2 18-8 24M50 92c0 10 2 20 10 26M50 96c-4 6-12 8-18 8M50 100c6 4 14 6 20 4M42 116c-2 6-6 10-10 12M60 118c2 6 6 8 10 10" fill="none" stroke="#f2e3c4" stroke-width="2.4" stroke-linecap="round" />
      <path d="M50 92V30" stroke="#1f2a3c" stroke-width="5.6" stroke-linecap="round" />
      <path d="M50 92V30" stroke="#3a9a46" stroke-width="3" stroke-linecap="round" />
      <path d="M50 62c8-10 20-12 30-8-6 10-18 12-30 8z" fill="#5cbf60" {...T} />
      <path d="M50 70c-8-10-20-12-30-8 6 10 18 12 30 8z" fill="#5cbf60" {...T} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="50" cy="12" rx="6" ry="9" transform={`rotate(${a} 50 20)`} fill="#f2a6c8" {...T} />
      ))}
      <circle cx="50" cy="20" r="6" fill="#f6c343" {...T} />
      {p && (
        <>
          <circle cx={p.x} cy={p.y} r={petit ? 11 : 9} fill="#e0453a" fill-opacity=".3" stroke="#fff" stroke-width={petit ? 8 : 7} />
          <circle class="point-corps" cx={p.x} cy={p.y} r={petit ? 11 : 9} fill="none" stroke="#e0453a" stroke-width={petit ? 5 : 4} />
        </>
      )}
    </svg>
  );
}
export const phrasePartiePlante = (p: PartiePlante) => `Où est ${PARTIES_PLANTE[p].nom} de la plante ? Touche le bon dessin.`;
export const correctionPartiePlante = (p: PartiePlante) =>
  ({ fleur: "La fleur est en haut de la tige.", feuille: "Les feuilles poussent sur la tige.", tige: "La tige porte les feuilles et la fleur.", racine: "Les racines sont cachées dans la terre : elles puisent l'eau." })[p];

export const BESOINS_PLANTE: Array<[string, "eau" | "lumiere", string]> = [
  ["On a oublié d'arroser la plante pendant deux semaines. Elle est toute fanée. Qu'est-ce qui lui a manqué ?", "eau", "Il lui a manqué de l'eau : une plante a besoin d'eau pour grandir."],
  ["On a rangé la plante dans un placard tout noir. Elle jaunit. Qu'est-ce qui lui manque ?", "lumiere", "Il lui manque de la lumière : une plante a besoin de lumière pour grandir."],
  ["Deux plantes sont au soleil. On arrose seulement la première, et la deuxième fane. De quoi la deuxième a-t-elle manqué ?", "eau", "La deuxième a manqué d'eau : une plante a besoin d'eau et de lumière."],
  ["Deux plantes sont arrosées. L'une est près de la fenêtre, l'autre dans le noir. De quoi celle du noir a-t-elle manqué ?", "lumiere", "Elle a manqué de lumière : une plante a besoin d'eau et de lumière."],
];

type Regime = "herbivore" | "carnivore" | "omnivore";
export const REGIMES: Array<[DessinSciences, string, Regime]> = [
  ["lapin", "Le lapin mange de l'herbe, des feuilles et des carottes.", "herbivore"],
  ["vache", "La vache mange de l'herbe et du foin.", "herbivore"],
  ["mouton", "Le mouton broute l'herbe des prés.", "herbivore"],
  ["escargot", "L'escargot mange des feuilles et des fruits tombés.", "herbivore"],
  ["chat", "Le chat chasse les souris et les petits oiseaux.", "carnivore"],
  ["coccinelle", "La coccinelle mange des pucerons, de tout petits insectes.", "carnivore"],
  ["grenouille", "La grenouille attrape des mouches et des vers.", "carnivore"],
  ["poule", "La poule picore des graines, des vers et des insectes.", "omnivore"],
  ["canard", "Le canard mange des plantes, des graines et de petits escargots.", "omnivore"],
  ["ecureuil", "L'écureuil mange des noisettes, des glands, et parfois des œufs.", "omnivore"],
];
export const phraseRegime = (p: string) => `${p} Est-il herbivore, carnivore, ou omnivore ?`;
const CORRECTION_REGIME: Record<Regime, string> = {
  herbivore: "Il mange seulement des plantes : il est herbivore.",
  carnivore: "Il mange d'autres animaux : il est carnivore.",
  omnivore: "Il mange des plantes et des animaux : il est omnivore.",
};
const ICONE_REGIME: Record<Regime, DessinSciences[]> = { herbivore: ["feuille"], carnivore: ["viande"], omnivore: ["feuille", "viande"] };

export const RELATIONS: QR[] = [
  ["L'oiseau fait son nid dans l'arbre. Pour l'oiseau, l'arbre est…", "un abri", ["de la nourriture", "un moyen de transport"], "L'arbre sert d'abri à l'oiseau : il y fait son nid."],
  ["Le lapin mange l'herbe du pré. Pour le lapin, l'herbe est…", "de la nourriture", ["un abri", "un moyen de transport"], "L'herbe est la nourriture du lapin."],
  ["Une graine de bardane s'accroche aux poils du chien et voyage avec lui. Pour la graine, le chien est…", "un moyen de transport", ["de la nourriture", "un abri"], "Le chien transporte la graine plus loin : elle pourra pousser ailleurs."],
  ["L'abeille boit le nectar des fleurs. Pour l'abeille, la fleur est…", "de la nourriture", ["un abri", "un moyen de transport"], "Le nectar des fleurs est la nourriture de l'abeille."],
  ["En hiver, le hérisson dort caché sous un tas de feuilles mortes. Pour le hérisson, les feuilles sont…", "un abri", ["de la nourriture", "un moyen de transport"], "Les feuilles mortes abritent le hérisson pendant l'hiver."],
  ["La coccinelle mange les pucerons du rosier. Pour la coccinelle, les pucerons sont…", "de la nourriture", ["un abri", "un moyen de transport"], "Les pucerons sont la nourriture de la coccinelle."],
];

type DonneesPlantes = { sorte: "besoin" | "partie" | "regime" | "relation"; i?: number };
export const SCIENCES_PLANTES: JeuChoixDef<DonneesPlantes, string> = {
  id: "sciences-plantes",
  titre: "Se nourrir, vivre ensemble",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesPlantes["sorte"][] = couleur === "jaune" ? ["besoin", "partie"] : couleur === "orange" || couleur === "verte" ? ["besoin", "partie", "regime", "regime"] : ["partie", "regime", "relation", "relation"];
    return serie<DonneesPlantes, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "besoin") {
        const i = Math.floor(rand() * BESOINS_PLANTE.length);
        return { phrase: BESOINS_PLANTE[i][0], reponse: BESOINS_PLANTE[i][1], choix: ["eau", "lumiere"], donnees: { sorte, i } };
      }
      if (sorte === "partie") {
        const p = tirer(Object.keys(PARTIES_PLANTE) as PartiePlante[], rand);
        const autres = melanger((Object.keys(PARTIES_PLANTE) as PartiePlante[]).filter((x) => x !== p), rand).slice(0, 2);
        return { phrase: phrasePartiePlante(p), affiche: `Où est ${PARTIES_PLANTE[p].nom} ?`, reponse: p, choix: melanger([p, ...autres], rand), donnees: { sorte } };
      }
      if (sorte === "regime") {
        const i = Math.floor(rand() * REGIMES.length);
        return { phrase: phraseRegime(REGIMES[i][1]), affiche: REGIMES[i][1], reponse: REGIMES[i][2], choix: ["herbivore", "carnivore", "omnivore"], donnees: { sorte, i } };
      }
      const i = Math.floor(rand() * RELATIONS.length);
      return questionQR(RELATIONS[i], i, sorte, rand);
    });
  },
  dessin: (q) => (q.donnees.sorte === "regime" ? <Dessin id={REGIMES[q.donnees.i!][0]} classe="dessin-sciences" /> : consigneSeule()),
  rendreChoix: (x, q) => {
    const s = q.donnees.sorte;
    if (s === "besoin") return <Carte ids={[x === "eau" ? "eau" : "soleil"]} nom={x === "eau" ? "l'eau" : "la lumière"} />;
    if (s === "partie") return <Plante point={x as PartiePlante} petit />;
    if (s === "regime") return <Carte ids={ICONE_REGIME[x as Regime]} nom={x} />;
    return <Mot m={x} />;
  },
  libelle: (x) => (x in PARTIES_PLANTE ? PARTIES_PLANTE[x as PartiePlante].nom : x === "lumiere" ? "la lumière" : x === "eau" ? "l'eau" : x),
  correction: (q) => {
    const d = q.donnees;
    if (d.sorte === "besoin") return BESOINS_PLANTE[d.i!][2];
    if (d.sorte === "partie") return correctionPartiePlante(q.reponse as PartiePlante);
    if (d.sorte === "regime") return CORRECTION_REGIME[q.reponse as Regime];
    return RELATIONS[d.i!][3];
  },
  phrases: () => [
    ...BESOINS_PLANTE.flatMap(([p, , c]) => [p, c]),
    ...(Object.keys(PARTIES_PLANTE) as PartiePlante[]).flatMap((p) => [phrasePartiePlante(p), correctionPartiePlante(p)]),
    ...REGIMES.map(([, p]) => phraseRegime(p)),
    ...Object.values(CORRECTION_REGIME),
    ...RELATIONS.flatMap(([p, , , c]) => [p, c]),
  ],
};

/* =====================================================================
 * Les cinq sens
 * ===================================================================== */

type Sens = "vue" | "ouie" | "odorat" | "gout" | "toucher";
export const SENS: Record<Sens, { nom: string; organe: DessinSciences; nomOrgane: string }> = {
  vue: { nom: "la vue", organe: "oeil", nomOrgane: "les yeux" },
  ouie: { nom: "l'ouïe", organe: "oreille", nomOrgane: "les oreilles" },
  odorat: { nom: "l'odorat", organe: "nez", nomOrgane: "le nez" },
  gout: { nom: "le goût", organe: "langue", nomOrgane: "la langue" },
  toucher: { nom: "le toucher", organe: "main", nomOrgane: "la peau" },
};
export const SITUATIONS_SENS: Array<[string, Sens]> = [
  ["Tu regardes les couleurs de l'arc-en-ciel. Quel sens utilises-tu ?", "vue"],
  ["Tu écoutes une chanson. Quel sens utilises-tu ?", "ouie"],
  ["Tu sens l'odeur du pain chaud. Quel sens utilises-tu ?", "odorat"],
  ["Tu sais que la soupe est trop salée. Quel sens utilises-tu ?", "gout"],
  ["Tu sais que la peluche est toute douce. Quel sens utilises-tu ?", "toucher"],
  ["Le chien suit la piste du lapin, le nez au sol. Quel sens utilise-t-il ?", "odorat"],
  ["Le lapin dresse ses grandes oreilles quand le renard approche. Quel sens utilise-t-il ?", "ouie"],
  ["L'aigle repère une souris tout en bas, depuis le ciel. Quel sens utilise-t-il ?", "vue"],
  ["Le papillon goûte les fleurs avec ses pattes. Quel sens utilise-t-il ?", "gout"],
  ["Dans le noir, le chat frôle les objets avec ses moustaches. Quel sens utilise-t-il ?", "toucher"],
];
export const phraseOrgane = (s: Sens) => `Quel organe sert à ${SENS[s].nom} ?`;
export const correctionSens = (s: Sens) => `C'est ${SENS[s].nom} : on l'utilise avec ${SENS[s].nomOrgane}.`;

type DonneesSens = { sorte: "situation" | "organe"; i?: number; sens?: Sens };
export const SCIENCES_SENS: JeuChoixDef<DonneesSens, string> = {
  id: "sciences-sens",
  titre: "Les cinq sens",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    serie<DonneesSens, string>(n, () => {
      const tous = Object.keys(SENS) as Sens[];
      if (rand() < 0.35) {
        const s = tirer(tous, rand);
        return { phrase: phraseOrgane(s), reponse: s, choix: melanger([s, ...melanger(tous.filter((x) => x !== s), rand).slice(0, 2)], rand), donnees: { sorte: "organe", sens: s } };
      }
      const i = Math.floor(rand() * SITUATIONS_SENS.length);
      const s = SITUATIONS_SENS[i][1];
      return { phrase: SITUATIONS_SENS[i][0], reponse: s, choix: melanger([s, ...melanger(tous.filter((x) => x !== s), rand).slice(0, 2)], rand), donnees: { sorte: "situation", i } };
    }),
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => (q.donnees.sorte === "organe" ? <Dessin id={SENS[x as Sens].organe} /> : <Carte ids={[SENS[x as Sens].organe]} nom={SENS[x as Sens].nom} />),
  libelle: (x) => SENS[x as Sens].nom,
  correction: (q) => correctionSens(q.reponse as Sens),
  phrases: () => [...SITUATIONS_SENS.map(([p]) => p), ...(Object.keys(SENS) as Sens[]).flatMap((s) => [phraseOrgane(s), correctionSens(s)])],
};

/* =====================================================================
 * Le repas équilibré
 * ===================================================================== */

type FamilleRepas = "fruits-legumes" | "feculents" | "viande-poisson-oeufs" | "laitiers";
export const POUR_LE_REPAS: Record<FamilleRepas, DessinSciences[]> = {
  "fruits-legumes": ["carotte", "tomate", "pomme", "poire", "banane"],
  feculents: ["pain", "pates", "pommeDeTerre"],
  "viande-poisson-oeufs": ["viande", "poisson", "oeuf"],
  laitiers: ["fromage", "yaourt", "lait"],
};
const MANQUE: Record<FamilleRepas, string> = {
  "fruits-legumes": "Il manquait un fruit ou un légume.",
  feculents: "Il manquait un féculent, comme le pain ou les pâtes.",
  "viande-poisson-oeufs": "Il manquait de la viande, du poisson ou un œuf.",
  laitiers: "Il manquait un produit laitier.",
};
export const PHRASE_REPAS = "Pour que ce repas soit équilibré, que faut-il ajouter au plateau ?";
export const APPORTS: QR[] = [
  ["Le pain, les pâtes et les pommes de terre donnent surtout…", "de l'énergie pour bouger", ["du calcium pour les os", "de quoi fabriquer les muscles"], "Les féculents donnent de l'énergie pour bouger et réfléchir."],
  ["Le lait, le fromage et le yaourt donnent surtout…", "du calcium pour les os", ["de l'énergie pour bouger", "de quoi fabriquer les muscles"], "Les produits laitiers donnent du calcium, pour des os et des dents solides."],
  ["La viande, le poisson et les œufs donnent surtout…", "de quoi fabriquer les muscles", ["du calcium pour les os", "de l'eau"], "La viande, le poisson et les œufs aident le corps à fabriquer ses muscles : ce sont des aliments bâtisseurs."],
  ["Quelle boisson faut-il boire tout au long de la journée ?", "de l'eau", ["du soda", "du sirop"], "L'eau est la seule boisson indispensable : le corps en a besoin tous les jours."],
];

function Plateau({ aliments }: { aliments: DessinSciences[] }) {
  return (
    <svg class="plateau" viewBox="0 0 260 150" aria-hidden="true">
      <rect x="6" y="10" width="248" height="134" rx="18" fill="#c98a1e" {...T} />
      <rect x="16" y="20" width="228" height="114" rx="12" fill="#f3c56b" />
      {aliments.map((a, i) => (
        <g key={a}>
          <ellipse cx={52 + i * 78} cy={78} rx="34" ry="30" fill="#fff" {...T} />
          <svg x={52 + i * 78 - 28} y="50" width="56" height="56" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuSciences(a) }} />
        </g>
      ))}
    </svg>
  );
}

type DonneesRepas = { sorte: "plateau" | "apport"; plateau?: DessinSciences[]; manque?: FamilleRepas; i?: number };
export const SCIENCES_REPAS: JeuChoixDef<DonneesRepas, string> = {
  id: "sciences-repas",
  titre: "Le repas équilibré",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    serie<DonneesRepas, string>(n, () => {
      if (couleur === "jaune" || couleur === "orange" || rand() < 0.4) {
        const i = Math.floor(rand() * APPORTS.length);
        return questionQR(APPORTS[i], i, "apport", rand);
      }
      const familles = Object.keys(POUR_LE_REPAS) as FamilleRepas[];
      const manque = tirer(familles, rand);
      const presentes = familles.filter((x) => x !== manque);
      const plateau = presentes.map((fa) => tirer(POUR_LE_REPAS[fa], rand));
      const rep = tirer(POUR_LE_REPAS[manque], rand);
      // Les leurres : un autre aliment d'une famille déjà sur le plateau.
      const leurres = melanger(presentes, rand)
        .slice(0, 2)
        .map((fa) => tirer(POUR_LE_REPAS[fa].filter((a) => !plateau.includes(a)), rand));
      return { phrase: PHRASE_REPAS, affiche: "Que faut-il ajouter pour un repas équilibré ?", reponse: rep, choix: melanger([rep, ...leurres], rand), donnees: { sorte: "plateau", plateau, manque } };
    }),
  dessin: (q) => (q.donnees.sorte === "plateau" ? <Plateau aliments={q.donnees.plateau!} /> : consigneSeule()),
  rendreChoix: (x, q) => (q.donnees.sorte === "plateau" ? <Dessin id={x as DessinSciences} /> : <Mot m={x} />),
  libelle: (x) => x,
  correction: (q) => (q.donnees.sorte === "plateau" ? MANQUE[q.donnees.manque!] : APPORTS[q.donnees.i!][3]),
  phrases: () => [PHRASE_REPAS, ...Object.values(MANQUE), ...APPORTS.flatMap(([p, , , c]) => [p, c])],
};

/* =====================================================================
 * Les dents, l'hygiène, l'attention
 * ===================================================================== */

type Dent = "incisive" | "canine" | "molaire";
export const DENTS: Array<[string, Dent, string]> = [
  ["Quelle dent sert à couper les aliments, comme un ciseau ?", "incisive", "Les incisives, devant, coupent les aliments."],
  ["Quelle dent pointue sert à déchirer les aliments ?", "canine", "Les canines, pointues, déchirent les aliments."],
  ["Quelle dent, au fond de la bouche, sert à écraser les aliments ?", "molaire", "Les molaires, au fond, écrasent et broient les aliments."],
];
const NOM_DENT: Record<Dent, string> = { incisive: "l'incisive", canine: "la canine", molaire: "la molaire" };
export const SANTE: QR[] = [
  ["Vers six ans, les dents de lait tombent. Par quoi sont-elles remplacées ?", "par les dents définitives", ["par rien du tout", "par d'autres dents de lait"], "Les dents de lait sont remplacées par les dents définitives, plus grandes et plus solides."],
  ["Comment s'appelle la partie de la dent que l'on voit dans la bouche ?", "la couronne", ["la racine", "la gencive"], "La partie que l'on voit, c'est la couronne. La racine est cachée dans la gencive."],
  ["Comment s'appelle la couche blanche et très dure qui protège la dent ?", "l'émail", ["la pulpe", "la racine"], "L'émail est la couche blanche et dure qui protège la dent."],
  ["Combien de temps faut-il se brosser les dents ?", "deux minutes", ["dix secondes", "une heure"], "On se brosse les dents pendant deux minutes."],
  ["Combien de fois par jour faut-il se brosser les dents ?", "au moins deux fois, matin et soir", ["une fois par semaine", "jamais"], "On se brosse les dents au moins deux fois par jour, le matin et le soir."],
];
export const ATTENTION: QR[] = [
  ["Tu lis une histoire. Qu'est-ce qui peut te distraire ?", "la télévision allumée", ["une pièce calme", "un bureau rangé"], "La télévision allumée attire ton attention ailleurs : elle te distrait."],
  ["Pour bien te concentrer sur ton travail, où est-ce le plus facile ?", "dans un endroit calme", ["à côté de la radio", "au milieu de la cour"], "Dans un endroit calme, ton attention reste sur ton travail."],
  ["Tu fais un puzzle et tu penses à la récréation. Que se passe-t-il ?", "ton attention part ailleurs", ["tu finis plus vite", "rien du tout"], "Quand on pense à autre chose, l'attention part ailleurs : on peut la ramener doucement sur le puzzle."],
];

type DonneesDents = { sorte: "dent" | "sante" | "attention"; i: number };
export const SCIENCES_DENTS: JeuChoixDef<DonneesDents, string> = {
  id: "sciences-dents",
  titre: "Les dents et l'attention",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const sortes: DonneesDents["sorte"][] = fin(couleur) ? ["dent", "sante", "attention"] : ["dent", "sante"];
    return serie<DonneesDents, string>(n, () => {
      const sorte = tirer(sortes, rand);
      if (sorte === "dent") {
        const i = Math.floor(rand() * DENTS.length);
        return { phrase: DENTS[i][0], reponse: DENTS[i][1], choix: melanger<string>(["incisive", "canine", "molaire"], rand), donnees: { sorte, i } };
      }
      const liste = sorte === "sante" ? SANTE : ATTENTION;
      const i = Math.floor(rand() * liste.length);
      return questionQR(liste[i], i, sorte, rand);
    });
  },
  dessin: () => consigneSeule(),
  rendreChoix: (x, q) => (q.donnees.sorte === "dent" ? <Carte ids={[x as Dent]} nom={NOM_DENT[x as Dent]} /> : <Mot m={x} />),
  libelle: (x) => (x in NOM_DENT ? NOM_DENT[x as Dent] : x),
  correction: (q) => (q.donnees.sorte === "dent" ? DENTS[q.donnees.i][2] : (q.donnees.sorte === "sante" ? SANTE : ATTENTION)[q.donnees.i][3]),
  phrases: () => [...DENTS.flatMap(([p, , c]) => [p, c]), ...[...SANTE, ...ATTENTION].flatMap(([p, , , c]) => [p, c])],
};

/* =====================================================================
 * Commander un robot
 * ===================================================================== */

export type Commande = "A" | "G" | "D";
type Dir = 0 | 1 | 2 | 3; // 0 : vers le haut, 1 : vers la droite, 2 : vers le bas, 3 : vers la gauche
interface Pose {
  c: number;
  l: number;
  d: Dir;
}
export const TAILLE = 4;
/** Le robot suit le programme : il avance d'une case, ou pivote d'un quart de tour sur place. Hors de la grille : null. */
export function executer(depart: Pose, prog: Commande[]): Pose | null {
  let p = { ...depart };
  for (const x of prog) {
    if (x === "G") p = { ...p, d: ((p.d + 3) % 4) as Dir };
    else if (x === "D") p = { ...p, d: ((p.d + 1) % 4) as Dir };
    else {
      const [dc, dl] = [[0, -1], [1, 0], [0, 1], [-1, 0]][p.d];
      p = { ...p, c: p.c + dc, l: p.l + dl };
      if (p.c < 0 || p.l < 0 || p.c >= TAILLE || p.l >= TAILLE) return null;
    }
  }
  return p;
}
export const PHRASE_ROBOT = "Quel programme amène le robot jusqu'au drapeau ?";
export const PHRASE_ARRIVEE = "Le robot suit ce programme. Sur quelle lettre arrive-t-il ?";
export const CORRECTION_ROBOT = "Suis le programme pas à pas : la flèche droite fait avancer d'une case, les flèches courbes font tourner le robot sur place.";

function Fleche({ x }: { x: Commande }) {
  return (
    <svg class="commande" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="9" fill={x === "A" ? "#3f7fe0" : "#f6c343"} {...T} />
      {x === "A" ? (
        <path d="M20 31V12M12 19l8-8 8 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      ) : (
        <>
          <path d={x === "G" ? "M28 30v-8c0-6-4-9-10-9h-6" : "M12 30v-8c0-6 4-9 10-9h6"} fill="none" stroke="#1f2a3c" stroke-width="4" stroke-linecap="round" />
          <path d={x === "G" ? "M15 7l-6 6 6 6" : "M25 7l6 6-6 6"} fill="none" stroke="#1f2a3c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        </>
      )}
    </svg>
  );
}
const Programme = ({ prog }: { prog: Commande[] }) => (
  <span class="programme">
    {prog.map((x, i) => (
      <Fleche key={i} x={x} />
    ))}
  </span>
);

function Grille({ depart, drapeau, lettres }: { depart: Pose; drapeau?: { c: number; l: number }; lettres?: Array<{ c: number; l: number; t: string }> }) {
  const k = 44;
  return (
    <svg class="grille-robot" viewBox={`0 0 ${TAILLE * k + 8} ${TAILLE * k + 8}`} aria-hidden="true">
      <rect x="0" y="0" width={TAILLE * k + 8} height={TAILLE * k + 8} rx="12" fill="#dff2fb" />
      {Array.from({ length: TAILLE * TAILLE }, (_, i) => (
        <rect key={i} x={4 + (i % TAILLE) * k} y={4 + Math.floor(i / TAILLE) * k} width={k} height={k} fill={(i + Math.floor(i / TAILLE)) % 2 ? "#f7f3ec" : "#fff"} stroke="#c9d6e2" stroke-width="1.4" />
      ))}
      {drapeau && (
        <g transform={`translate(${4 + drapeau.c * k + 12} ${4 + drapeau.l * k + 8})`}>
          <path d="M4 0v28" stroke="#1f2a3c" stroke-width="2.4" stroke-linecap="round" />
          <path d="M5 1h16l-4 6 4 6H5z" fill="#e0453a" {...T} />
        </g>
      )}
      {lettres?.map((x) => (
        <text key={x.t} x={4 + x.c * k + k / 2} y={4 + x.l * k + k / 2 + 8} text-anchor="middle" font-size="24" font-weight="800" fill="#c4442f">
          {x.t}
        </text>
      ))}
      <g transform={`translate(${4 + depart.c * k + k / 2} ${4 + depart.l * k + k / 2}) rotate(${depart.d * 90})`}>
        <rect x="-15" y="-13" width="30" height="28" rx="8" fill="#8a63d2" {...T} />
        <path d="M0-24l9 10H-9z" fill="#8a63d2" {...T} />
        <circle cx="-6" cy="-3" r="3" fill="#fff" />
        <circle cx="6" cy="-3" r="3" fill="#fff" />
      </g>
    </svg>
  );
}

type DonneesRobot = { sorte: "programme" | "arrivee"; depart: Pose; arrivee: { c: number; l: number }; prog: Commande[]; lettres?: Array<{ c: number; l: number; t: string }> };
const codeProg = (p: Commande[]) => p.join("");
/** Un programme au hasard qui reste dans la grille et finit ailleurs qu'au départ. */
function programmeAuHasard(rand: Rand, longueur: number): { depart: Pose; prog: Commande[]; fin: Pose } {
  for (;;) {
    const depart: Pose = { c: Math.floor(rand() * TAILLE), l: Math.floor(rand() * TAILLE), d: Math.floor(rand() * 4) as Dir };
    const prog: Commande[] = Array.from({ length: longueur }, () => (rand() < 0.6 ? "A" : rand() < 0.5 ? "G" : "D"));
    if (prog.filter((x) => x === "A").length < 2 || prog[prog.length - 1] !== "A") continue;
    const finP = executer(depart, prog);
    if (finP && (finP.c !== depart.c || finP.l !== depart.l)) return { depart, prog, fin: finP };
  }
}
/** Une erreur typique : tourner du mauvais côté, ou avancer d'une case de trop ou de moins. */
function variante(prog: Commande[], rand: Rand): Commande[] {
  const p = [...prog];
  const i = Math.floor(rand() * p.length);
  if (p[i] === "G" || p[i] === "D") p[i] = p[i] === "G" ? "D" : "G";
  else if (rand() < 0.5 && p.filter((x) => x === "A").length > 1) p.splice(i, 1);
  else p.splice(i, 0, "A");
  return p;
}

export const SCIENCES_ROBOT: JeuChoixDef<DonneesRobot, string> = {
  id: "sciences-robot",
  titre: "Le robot",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    serie<DonneesRobot, string>(n, () => {
      const longueur = fin(couleur) ? 4 + Math.floor(rand() * 2) : 3;
      const { depart, prog, fin: arrivee } = programmeAuHasard(rand, longueur);
      const meme = (p: Pose | null) => !!p && p.c === arrivee.c && p.l === arrivee.l;
      if (rand() < 0.5) {
        // Trois programmes : un seul arrive au drapeau.
        const leurres: Commande[][] = [];
        for (let k = 0; k < 40 && leurres.length < 2; k++) {
          const v = variante(prog, rand);
          if (!meme(executer(depart, v)) && !leurres.some((l) => codeProg(l) === codeProg(v)) && codeProg(v) !== codeProg(prog)) leurres.push(v);
        }
        if (leurres.length < 2) return { phrase: "", reponse: "", choix: [], donnees: { sorte: "programme", depart, arrivee, prog } };
        return { phrase: PHRASE_ROBOT, reponse: codeProg(prog), choix: melanger([prog, ...leurres].map(codeProg), rand), donnees: { sorte: "programme", depart, arrivee, prog } };
      }
      // Trois lettres : l'arrivée, et deux cases où mènent des erreurs typiques (ou d'autres cases libres).
      const cases: Array<{ c: number; l: number }> = [{ c: arrivee.c, l: arrivee.l }];
      for (let k = 0; k < 40 && cases.length < 3; k++) {
        const v = executer(depart, variante(prog, rand));
        const autre = v ? { c: v.c, l: v.l } : { c: Math.floor(rand() * TAILLE), l: Math.floor(rand() * TAILLE) };
        if (!cases.some((x) => x.c === autre.c && x.l === autre.l) && !(autre.c === depart.c && autre.l === depart.l)) cases.push(autre);
      }
      if (cases.length < 3) return { phrase: "", reponse: "", choix: [], donnees: { sorte: "arrivee", depart, arrivee, prog } };
      const noms = melanger(["A", "B", "C"], rand);
      const lettres = cases.map((x, i) => ({ ...x, t: noms[i] }));
      return { phrase: PHRASE_ARRIVEE, reponse: noms[0], choix: ["A", "B", "C"], donnees: { sorte: "arrivee", depart, arrivee, prog, lettres } };
    }),
  dessin: (q) =>
    q.donnees.sorte === "programme" ? (
      <Grille depart={q.donnees.depart} drapeau={q.donnees.arrivee} />
    ) : (
      <div class="robot-et-programme">
        <Grille depart={q.donnees.depart} lettres={q.donnees.lettres} />
        <Programme prog={q.donnees.prog} />
      </div>
    ),
  rendreChoix: (x, q) => (q.donnees.sorte === "programme" ? <Programme prog={x.split("") as Commande[]} /> : <Mot m={x} />),
  libelle: (x) => (/^[AGD]+$/.test(x) && x.length > 1 ? x.split("").map((c) => ({ A: "avancer", G: "tourner à gauche", D: "tourner à droite" })[c]).join(", ") : x),
  correction: () => CORRECTION_ROBOT,
  phrases: () => [PHRASE_ROBOT, PHRASE_ARRIVEE, CORRECTION_ROBOT],
};
