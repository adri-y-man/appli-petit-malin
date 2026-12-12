import { useEtape, dureeEtapes } from "../ui/correction";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { phraseCompte } from "./compte-les-objets";
import { correctionDefaut, entre, melanger, troisChoix, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

/* ---------- Trouve le bon son (CP, lecture) ---------- */
// « Dans quel mot entends-tu on, comme dans bonbon ? » : trois mots écrits,
// dont deux pièges qui se ressemblent mais n'ont pas le son.

const SONS: Array<{ son: string; modele: string; avec: string[]; sans: string[]; niveau: "orange" | "bleue" }> = [
  { son: "ou", modele: "loup", avec: ["poule", "moulin", "bouton"], sans: ["pile", "mule", "lune"], niveau: "orange" },
  { son: "on", modele: "bonbon", avec: ["mouton", "ballon", "savon"], sans: ["moto", "robot", "domino"], niveau: "orange" },
  { son: "an", modele: "maman", avec: ["lampe", "pantalon", "banc"], sans: ["lama", "tapis", "salade"], niveau: "orange" },
  { son: "oi", modele: "roi", avec: ["poisson", "voiture", "étoile"], sans: ["poli", "pomme", "robe"], niveau: "orange" },
  { son: "in", modele: "lapin", avec: ["sapin", "matin", "jardin"], sans: ["lime", "pile", "mine"], niveau: "orange" },
  { son: "gn", modele: "montagne", avec: ["champignon", "peigne", "ligne"], sans: ["montre", "nage", "mine"], niveau: "bleue" },
  { son: "ill", modele: "papillon", avec: ["fille", "grenouille", "chenille"], sans: ["pile", "île", "ballon"], niveau: "bleue" },
  { son: "oin", modele: "coin", avec: ["point", "loin", "foin"], sans: ["roi", "pain", "coq"], niveau: "bleue" },
  { son: "eu", modele: "feu", avec: ["jeudi", "cheveu", "bleu"], sans: ["fou", "nez", "lune"], niveau: "bleue" },
  { son: "eau", modele: "bateau", avec: ["chapeau", "gâteau", "cadeau"], sans: ["bonbon", "salade", "tapis"], niveau: "bleue" },
];
export const phraseSon = (son: string, modele: string) => `Dans quel mot entends-tu ${son}, comme dans ${modele} ?`;

export const TROUVE_LE_BON_SON: JeuChoixDef<{ son: string }, string> = {
  id: "trouve-le-bon-son",
  titre: "Trouve le bon son",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = SONS.filter((s) => (couleur === "orange" || couleur === "jaune" ? s.niveau === "orange" : true));
    return Array.from({ length: n }, () => {
      const s = liste[Math.floor(rand() * liste.length)];
      const reponse = s.avec[Math.floor(rand() * s.avec.length)];
      return { phrase: phraseSon(s.son, s.modele), affiche: `Dans quel mot entends-tu « ${s.son} », comme dans ${s.modele} ?`, reponse, choix: melanger([reponse, ...melanger(s.sans, rand).slice(0, 2)], rand), donnees: { son: s.son } };
    });
  },
  dessin: (q) => <div class="mot-flash grande-lettre">{q.donnees.son}</div>,
  correction: (q) => `Presque ! On entend ${q.donnees.son} dans ${q.reponse}.`,
  phrases: () => SONS.flatMap((s) => [phraseSon(s.son, s.modele), ...s.avec.map((m) => `Presque ! On entend ${s.son} dans ${m}.`)]),
};

/* ---------- La dictée de nombres (CP, nombres) ---------- */
// Le renard dit un nombre ; l'enfant touche son écriture en chiffres.

export const phraseNombreDit = (n: number) => `Touche le nombre ${n}.`;

export const DICTEE_DE_NOMBRES: JeuChoixDef<null, number> = {
  id: "dictee-de-nombres",
  ecoute: true,
  titre: "La dictée de nombres",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<null, number>[] = [];
    const max = couleur === "rouge" ? 100 : couleur === "noire" ? 99 : 59;
    while (res.length < n) {
      const v = entre(rand, 11, max);
      const d = Math.floor(v / 10),
        u = v % 10;
      // Pièges : chiffres inversés (72 / 27) et, pour 70 à 99, l'erreur « soixante-douze » → 62.
      const pieges = [u * 10 + d, v >= 70 && v < 80 ? v - 10 : v >= 90 ? v - 10 : v + 10].filter((x) => x !== v && x > 0 && x <= 100);
      res.push({ phrase: phraseNombreDit(v), affiche: "Écoute le nombre et touche-le.", reponse: v, choix: troisChoix(v, 1, 100, rand, pieges), donnees: null });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  phrases: () => Array.from({ length: 90 }, (_, k) => phraseNombreDit(k + 11)),
};

/* ---------- La droite graduée (CP, nombres) ---------- */

export const PHRASE_DROITE = "Quel nombre montre la flèche ?";

export const DROITE_GRADUEE: JeuChoixDef<{ valeur: number; pas: number; max: number }, number> = {
  id: "droite-graduee",
  titre: "La droite graduée",
  generer: (classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      // CP : de 0 à 100, graduée de 10 en 10. CE1 : de 0 à 1 000, graduée de 100 en 100.
      // La flèche tombe sur une graduation (ou à mi-chemin en ceinture rouge).
      // CE2 : de 0 à 10 000, graduée de 1 000 en 1 000.
      const max = classe === "CE2" ? 10000 : classe === "CE1" ? 1000 : 100;
      const grand = max / 10;
      const pas = couleur === "rouge" ? grand / 2 : grand;
      const valeur = entre(rand, 1, max / pas - 1) * pas;
      return { phrase: PHRASE_DROITE, reponse: valeur, choix: troisChoix(valeur, 0, max, rand, [valeur + grand, valeur - grand, valeur + pas, valeur / 10].filter((x) => x !== valeur && x > 0 && x < max)), donnees: { valeur, pas, max } };
    }),
  dessin: (q, _cache, apres) => <Droite valeur={q.donnees.valeur} max={q.donnees.max} corrige={apres === "faux"} />,
  // Après une erreur, des bonds de graduation en graduation depuis 0 jusqu'à la flèche.
  dureeCorrection: (q) => dureeEtapes(bondsDroite(q.donnees.valeur, q.donnees.max / 10).length, 320),
  phrases: () => [PHRASE_DROITE],
};

/** Les bonds de la correction : d'une grande graduation à l'autre, puis un demi-bond s'il le faut. */
const bondsDroite = (v: number, grand = 10) => [...Array.from({ length: Math.floor(v / grand) }, (_, k) => (k + 1) * grand), ...(v % grand ? [v] : [])];

function Droite({ valeur, max = 100, corrige = false }: { valeur: number; max?: number; corrige?: boolean }) {
  const marge = max > 100 ? 24 : 14; // « 1000 » est plus large que « 100 »
  const x = (v: number) => marge + (v / max) * (340 - 2 * marge);
  const grand = max / 10;
  const bonds = bondsDroite(valeur, grand);
  const etape = useEtape(corrige, bonds.length, 320);
  return (
    <svg viewBox="0 0 340 86" width="100%" class="illustration" role="img" aria-label={`Une droite graduée de 0 à ${max}`}>
      <line x1={x(0)} y1="50" x2={x(100)} y2="50" stroke="#1f2a3c" stroke-width="2.5" />
      {Array.from({ length: 21 }, (_, k) => (
        <line key={k} x1={x((k * max) / 20)} x2={x((k * max) / 20)} y1={k % 2 ? 45 : 40} y2={k % 2 ? 55 : 60} stroke="#1f2a3c" stroke-width={k % 2 ? 1.2 : 2} />
      ))}
      {[0, max / 2, max].map((v) => (
        <text key={v} x={x(v)} y="80" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="18" fill="#1f2a3c">
          {v}
        </text>
      ))}
      {bonds.slice(0, etape).map((b, k) => {
        const a = k ? bonds[k - 1] : 0;
        return (
          <g key={b} class="bond">
            <path d={`M${x(a)} 48 Q${(x(a) + x(b)) / 2} ${b - a < grand ? 34 : 26} ${x(b)} 48`} fill="none" stroke="#21805a" stroke-width="2.6" stroke-linecap="round" />
            {b !== valeur && b !== max / 2 && (
              <text x={x(b)} y="72" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size={max > 100 ? 12 : 16} fill="#1d7350">
                {b}
              </text>
            )}
          </g>
        );
      })}
      <path d={`M${x(valeur)} 38 l-7 -14 h14 z`} fill="#e8743b" stroke="#1f2a3c" stroke-width="1.4" stroke-linejoin="round" />
      <rect x={x(valeur) - 3} y="4" width="6" height="22" rx="2" fill="#e8743b" />
    </svg>
  );
}

/* ---------- La boutique du renard (CP, monnaie) ---------- */
// Des pièces et des billets : combien d'euros en tout ?

export const PHRASE_BOUTIQUE = "Combien d'euros y a-t-il ?";
const VALEURS = [1, 2, 5, 10, 20];

/* CE1 (programme) : les centimes au plus tard en période 2, l'écriture à virgule
   à partir de la période 3, avec une attention particulière à 2,05 € / 2,50 €. */
export const PHRASE_BOUTIQUE_CE1 = "Combien d'argent y a-t-il ?";
export const CORRECTION_BOUTIQUE_CE1 = "Presque ! Compte d'abord les euros, puis les centimes.";
/** Montant écrit : « 85 c » (ceinture orange, comme sur les pièces) ou « 2,05 € ». */
export const ecrirePrix = (centimes: number, virgule: boolean) => (virgule ? `${Math.floor(centimes / 100)},${String(centimes % 100).padStart(2, "0")}\u00a0€` : `${centimes}\u00a0c`);

function boutiqueCE1(couleur: string, rand: Rand): QuestionChoix<{ argent: number[]; centimes?: boolean }, number | string> {
  // Valeurs en centimes : pièces de 5, 10, 20, 50 c, de 1 et 2 €, billets de 5 et 10 €.
  const virgule = couleur !== "jaune" && couleur !== "orange";
  for (;;) {
    const sous = [5, 10, 20, 50];
    const nbCentimes = entre(rand, 2, 4);
    const argent = Array.from({ length: nbCentimes }, () => sous[Math.floor(rand() * sous.length)]);
    if (virgule) argent.push(...Array.from({ length: entre(rand, 1, 3) }, () => [100, 200, 500, 1000][Math.floor(rand() * (couleur === "verte" ? 2 : 4))]));
    const total = argent.reduce((x, y) => x + y, 0);
    if (!virgule && total >= 100) continue;
    argent.sort((a, b) => b - a);
    const euros = Math.floor(total / 100),
      c = total % 100;
    // Pièges : compter les pièces, confondre 2,05 € et 2,50 €, oublier une pièce de 10 c.
    const pieges = virgule
      ? [c % 10 === 0 && c < 100 ? euros * 100 + c / 10 : euros * 100 + (c % 10) * 10 + Math.floor(c / 10), total + 10, total - 10, total + 100].filter((x) => x !== total && x > 0)
      : [total + 10, total - 10, total + 5, argent.length].filter((x) => x !== total && x > 0);
    const choix = [total, ...[...new Set(pieges)].slice(0, 2)];
    if (choix.length < 3) continue;
    const ecrire = (x: number) => ecrirePrix(x, virgule);
    return { phrase: PHRASE_BOUTIQUE_CE1, reponse: ecrire(total), choix: melanger(choix.map(ecrire), rand), donnees: { argent, centimes: true } };
  }
}

export const BOUTIQUE_DU_RENARD: JeuChoixDef<{ argent: number[]; centimes?: boolean }, number | string> = {
  id: "boutique-du-renard",
  titre: "La boutique du renard",
  generer: (classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      if (classe === "CE1" || classe === "CE2") return boutiqueCE1(couleur, rand);
      const nb = couleur === "rouge" ? entre(rand, 5, 7) : entre(rand, 3, 5);
      const argent = Array.from({ length: nb }, () => VALEURS[Math.floor(rand() * (couleur === "verte" ? 4 : 5))]).sort((a, b) => b - a);
      const reponse = argent.reduce((s, x) => s + x, 0);
      // Piège : compter les pièces au lieu de leur valeur.
      return { phrase: PHRASE_BOUTIQUE, reponse, choix: troisChoix(reponse, 1, 100, rand, [nb, reponse + 1, reponse - 1]), donnees: { argent } };
    }),
  dessin: (q) =>
    q.donnees.centimes ? (
      <div class="porte-monnaie" aria-label="Des pièces et des billets">
        {q.donnees.argent.map((v, i) => (v >= 500 ? <Billet key={i} v={v / 100} /> : v >= 100 ? <Piece key={i} v={v / 100} /> : <Centimes key={i} v={v} />))}
      </div>
    ) : (
      <div class="porte-monnaie" aria-label={`Pièces et billets : ${q.donnees.argent.join(", ")} euros`}>
        {q.donnees.argent.map((v, i) => (v >= 5 ? <Billet key={i} v={v} /> : <Piece key={i} v={v} />))}
      </div>
    ),
  correction: (q) => (q.donnees.centimes ? CORRECTION_BOUTIQUE_CE1 : correctionDefaut(q.reponse)),
  phrases: () => [PHRASE_BOUTIQUE, PHRASE_BOUTIQUE_CE1, CORRECTION_BOUTIQUE_CE1],
};

/** Pièces de centimes : cuivre pour 5 c, or nordique pour 10, 20 et 50 c. */
const Centimes = ({ v }: { v: number }) => {
  const r = v === 5 ? 15 : v === 10 ? 16 : v === 20 ? 18 : 19;
  return (
    <svg viewBox="0 0 44 44" width={r * 2.9} height={r * 2.9} aria-hidden="true">
      <circle cx="22" cy="22" r={r} fill={v === 5 ? "#d9895a" : "#e8c35a"} stroke="#1f2a3c" stroke-width="1.6" />
      <text x="22" y="27" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size={v === 5 ? 12 : 13} fill="#1f2a3c">
        {v}c
      </text>
    </svg>
  );
};

const Piece = ({ v }: { v: number }) => (
  <svg viewBox="0 0 44 44" width="58" height="58" aria-hidden="true">
    <circle cx="22" cy="22" r="20" fill={v === 2 ? "#d9dde3" : "#f6c343"} stroke="#1f2a3c" stroke-width="1.6" />
    <circle cx="22" cy="22" r="13" fill={v === 2 ? "#f6c343" : "#d9dde3"} />
    <text x="22" y="28" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="15" fill="#1f2a3c">
      {v}€
    </text>
  </svg>
);
const Billet = ({ v }: { v: number }) => (
  <svg viewBox="0 0 76 40" width="112" height="59" aria-hidden="true">
    <rect x="1" y="1" width="74" height="38" rx="5" fill={v === 5 ? "#c9d6e2" : v === 10 ? "#f2a6a0" : "#a8c8f0"} stroke="#1f2a3c" stroke-width="1.6" />
    <text x="38" y="27" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="18" fill="#1f2a3c">
      {v} €
    </text>
  </svg>
);

/* ---------- La règle du renard (CP, mesures) ---------- */

export const PHRASE_REGLE = "Combien mesure le crayon, en centimètres ?";

export const REGLE_DU_RENARD: JeuChoixDef<{ debut: number; longueur: number }, number> = {
  id: "regle-du-renard",
  titre: "La règle du renard",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const longueur = entre(rand, 3, 11);
      // Le crayon part de 0 ; à partir de la noire, il part parfois d'une autre graduation.
      const debut = couleur === "bleue" ? 0 : rand() < 0.5 ? entre(rand, 1, 14 - longueur) : 0;
      // Piège : lire la graduation du bout du crayon sans retirer le début.
      return { phrase: PHRASE_REGLE, reponse: longueur, choix: troisChoix(longueur, 1, 15, rand, debut ? [debut + longueur, longueur + 1] : [longueur + 1, longueur - 1]), donnees: { debut, longueur } };
    }),
  dessin: (q) => <Regle debut={q.donnees.debut} longueur={q.donnees.longueur} />,
  phrases: () => [PHRASE_REGLE],
};

function Regle({ debut, longueur }: { debut: number; longueur: number }) {
  const cm = 21;
  const x = (v: number) => 14 + v * cm;
  return (
    <svg viewBox="0 0 348 96" width="100%" class="illustration" role="img" aria-label="Un crayon posé sur une règle">
      <g transform="translate(0 6)">
        <polygon points={`${x(debut)},14 ${x(debut) + 10},6 ${x(debut) + 10},22`} fill="#f2d3a8" stroke="#1f2a3c" stroke-width="1.2" />
        <rect x={x(debut) + 10} y="6" width={longueur * cm - 10} height="16" fill="#4a8be8" stroke="#1f2a3c" stroke-width="1.2" />
      </g>
      <rect x="4" y="38" width="340" height="44" rx="4" fill="#fbe9b7" stroke="#1f2a3c" stroke-width="1.6" />
      {Array.from({ length: 16 }, (_, k) => (
        <g key={k}>
          <line x1={x(k)} x2={x(k)} y1="38" y2="54" stroke="#1f2a3c" stroke-width="1.6" />
          <text x={x(k)} y="74" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="15" fill="#1f2a3c">
            {k}
          </text>
        </g>
      ))}
      <line x1={x(debut)} x2={x(debut)} y1="12" y2="38" stroke="#e8743b" stroke-width="1" stroke-dasharray="3 2" />
      <line x1={x(debut + longueur)} x2={x(debut + longueur)} y1="12" y2="38" stroke="#e8743b" stroke-width="1" stroke-dasharray="3 2" />
    </svg>
  );
}

/* ---------- Le diagramme du renard (CP, données) ---------- */
// Un diagramme en barres : combien y a-t-il de… ?

const FRUITS: Array<[ObjetDessin, string]> = [["pomme", "pommes"], ["fraise", "fraises"], ["carotte", "carottes"], ["champignon", "champignons"], ["ballon", "ballons"]];

export const DIAGRAMME_DU_RENARD: JeuChoixDef<{ barres: Array<[ObjetDessin, number]> }, number> = {
  id: "diagramme-du-renard",
  titre: "Le diagramme du renard",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const choisis = melanger(FRUITS, rand).slice(0, 4);
      const barres = choisis.map(([o]) => [o, entre(rand, 1, 10)] as [ObjetDessin, number]);
      const k = Math.floor(rand() * barres.length);
      const reponse = barres[k][1];
      const autres = barres.map((b) => b[1]).filter((v) => v !== reponse);
      return { phrase: phraseCompte(choisis[k][1]), reponse, choix: troisChoix(reponse, 0, 10, rand, autres), donnees: { barres } };
    }),
  dessin: (q) => <Diagramme barres={q.donnees.barres} />,
  phrases: () => FRUITS.map(([, p]) => phraseCompte(p)),
};

/** Chaque barre a la couleur de son objet : l'enfant associe la couleur à la chose. */
const COULEUR_OBJET: Partial<Record<ObjetDessin, string>> = { pomme: "#e0453a", fraise: "#f2a6c8", carotte: "#f29a3a", champignon: "#b5794a", ballon: "#4a8be8" };

function Diagramme({ barres }: { barres: Array<[ObjetDessin, number]> }) {
  const H = 150,
    y = (v: number) => 10 + (10 - v) * 13;
  return (
    <svg viewBox={`0 0 300 ${H + 40}`} width="100%" class="illustration" role="img" aria-label="Un diagramme en barres">
      {Array.from({ length: 11 }, (_, v) => (
        <g key={v}>
          <line x1="30" x2="296" y1={y(v)} y2={y(v)} stroke={v % 5 ? "#dfe8f0" : "#b9c6d4"} stroke-width={v % 5 ? 1 : 1.8} />
          {v % 2 === 0 && (

            <text x="24" y={y(v) + 5} text-anchor="end" font-family="Grandstander, sans-serif" font-weight="900" font-size="15" fill="#3d4b60">
              {v}
            </text>
          )}
        </g>
      ))}
      {barres.map(([o, v], i) => (
        <g key={o}>
          <rect x={46 + i * 64} y={y(v)} width="40" height={y(0) - y(v)} rx="3" fill={COULEUR_OBJET[o]} stroke="#1f2a3c" stroke-width="1.4" />
          <svg x={50 + i * 64} y={y(0) + 4} width="32" height="32" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuObjet(o) }} />
        </g>
      ))}
    </svg>
  );
}
