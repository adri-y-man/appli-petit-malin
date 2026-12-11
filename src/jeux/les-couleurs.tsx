import { melanger, type JeuChoixDef, type Rand } from "./types";

/* ---------- Les couleurs (PS et MS) ---------- */
// « Touche le ballon rouge » : trois ballons de couleurs différentes.
// PS : rouge, bleu, jaune, vert. MS (réglage « orange ») : avec l'orange, le violet et le rose.

const COULEURS: Array<{ nom: string; teinte: string; ombre: string }> = [
  { nom: "rouge", teinte: "#e0453a", ombre: "#bf342b" },
  { nom: "bleu", teinte: "#4a8be8", ombre: "#2f6cc7" },
  { nom: "jaune", teinte: "#f6c343", ombre: "#e3a51f" },
  { nom: "vert", teinte: "#5cbf60", ombre: "#3a9a46" },
  { nom: "orange", teinte: "#f29a3a", ombre: "#dc7a22" },
  { nom: "violet", teinte: "#9b6fe0", ombre: "#7a4fc4" },
  { nom: "rose", teinte: "#ee7fae", ombre: "#d65d91" },
];
export const phraseCouleur = (nom: string) => `Touche le ballon ${nom}.`;
const correctionCouleur = (nom: string) => `Presque ! Voici le ballon ${nom}.`;

export const LES_COULEURS: JeuChoixDef<null, string> = {
  id: "les-couleurs",
  titre: "Les couleurs",
  ecoute: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const palette = couleur === "jaune" ? COULEURS.slice(0, 4) : COULEURS;
    const res = [];
    let avant = "";
    while (res.length < n) {
      const c = palette[Math.floor(rand() * palette.length)];
      if (c.nom === avant) continue;
      avant = c.nom;
      const autres = melanger(palette.filter((x) => x !== c), rand).slice(0, 2);
      res.push({ phrase: phraseCouleur(c.nom), reponse: c.nom, choix: melanger([c.nom, ...autres.map((x) => x.nom)], rand), donnees: null });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Ballon nom={x} />,
  libelle: (x) => `ballon ${x}`,
  correction: (q) => correctionCouleur(q.reponse),
  phrases: () => COULEURS.flatMap((c) => [phraseCouleur(c.nom), correctionCouleur(c.nom)]),
};

function Ballon({ nom }: { nom: string }) {
  const c = COULEURS.find((x) => x.nom === nom)!;
  const E = "#1f2a3c";
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 54c-3 3 3 5 0 9" fill="none" stroke={E} stroke-width="1.6" stroke-linecap="round" />
      <path d="M29 50h6l-3 4z" fill={c.ombre} stroke={E} stroke-width="1.6" stroke-linejoin="round" />
      <path d="M32 6c-11 0-19 9-19 20 0 12 9 21 19 24 10-3 19-12 19-24 0-11-8-20-19-20z" fill={c.teinte} />
      <path d="M40 10c7 4 11 10 11 16 0 12-9 21-19 24 6-6 10-14 10-22 0-7-1-13-2-18z" fill={c.ombre} opacity=".45" />
      <path d="M32 6c-11 0-19 9-19 20 0 12 9 21 19 24 10-3 19-12 19-24 0-11-8-20-19-20z" fill="none" stroke={E} stroke-width="1.6" />
      <ellipse cx="23" cy="19" rx="3.5" ry="7.5" transform="rotate(25 23 19)" fill="#fff" opacity=".55" />
    </svg>
  );
}
