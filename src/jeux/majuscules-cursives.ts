// Majuscules cursives à tracer (CE1, programme : « apprendre le tracé normé des
// lettres majuscules cursives par familles de gestes », à partir de la période 2).
// Dans un carré 100 × 100 comme les minuscules : ligne de base à y = 80, haut
// des majuscules à y ≈ 20 ; G, J et Y descendent sous la ligne.
// Chaque lettre est une suite de traits, dans l'ordre du geste ; un trait se fait
// sans lever le crayon. Proposition à valider (planche « Majuscules cursives »).

export interface MajusculeTrace {
  lettre: string;
  /** Les traits, dans l'ordre ; chacun part de son premier point. */
  traits: string[];
  /** Famille de gestes (pour l'ordre d'apprentissage). */
  famille: "ronde" | "pont" | "canne" | "boucle" | "croisee";
}

export const MAJUSCULES: MajusculeTrace[] = [
  // Lettres rondes : on part en haut à droite et on tourne vers la gauche.
  { lettre: "C", famille: "ronde", traits: ["M70 30 C62 18 40 18 32 32 C24 46 26 66 38 76 C50 84 64 80 72 70"] },
  { lettre: "O", famille: "ronde", traits: ["M56 22 C38 18 24 34 26 54 C28 72 40 82 54 80 C70 77 78 60 76 42 C74 26 62 18 50 24 C44 28 44 34 50 36"] },
  { lettre: "Q", famille: "ronde", traits: ["M56 22 C38 18 24 34 26 54 C28 72 40 82 54 80 C70 77 78 60 76 42 C74 26 62 18 50 24", "M48 66 C56 70 64 80 80 84"] },
  { lettre: "G", famille: "ronde", traits: ["M70 30 C62 18 40 18 32 32 C24 46 26 66 38 76 C50 84 64 78 68 62 L68 92 C68 102 54 102 50 94"] },
  { lettre: "E", famille: "ronde", traits: ["M66 30 C62 20 44 18 38 28 C32 38 42 48 56 48 C40 48 28 56 30 68 C32 80 50 84 64 78 C70 75 74 70 76 66"] },
  { lettre: "S", famille: "ronde", traits: ["M68 28 C64 18 42 18 38 30 C34 42 46 46 54 50 C64 54 68 62 64 70 C58 82 36 84 28 72"] },
  // Lettres à pont : un jambage, puis on repart vers le haut.
  { lettre: "N", famille: "pont", traits: ["M22 32 C24 24 32 22 34 30 C36 46 32 64 26 80", "M34 30 C44 44 56 64 66 78 C70 62 70 40 72 22"] },
  { lettre: "M", famille: "pont", traits: ["M14 32 C16 24 24 22 26 30 C28 46 24 64 20 80", "M26 30 C32 44 40 60 48 70 C54 56 60 40 66 26 C68 44 70 64 80 80"] },
  { lettre: "U", famille: "pont", traits: ["M20 30 C22 22 30 22 32 30 C30 52 30 72 46 80 C62 84 70 66 72 46 L72 22 C72 48 72 68 80 80"] },
  { lettre: "V", famille: "pont", traits: ["M20 30 C22 22 30 22 32 30 C36 48 42 66 50 80 C58 62 66 42 78 24 C82 20 86 24 84 28"] },
  { lettre: "W", famille: "pont", traits: ["M10 30 C12 22 20 22 22 30 C26 48 30 66 34 80 C40 62 46 46 50 38 C54 50 60 66 66 80 C72 62 78 42 86 24 C88 20 92 24 90 28"] },
  { lettre: "Y", famille: "pont", traits: ["M22 30 C24 22 32 22 34 30 C32 50 34 62 48 62 C62 62 68 48 70 22 L70 72 C70 92 64 100 54 100 C46 100 44 92 52 88"] },
  // Lettres à canne : on commence par une canne (crosse) et on descend.
  { lettre: "I", famille: "canne", traits: ["M34 30 C38 20 54 18 60 24 C64 30 60 44 56 58 C52 72 46 80 36 80 C28 80 26 72 34 70"] },
  { lettre: "J", famille: "canne", traits: ["M34 30 C38 20 54 18 60 24 C64 30 62 46 60 62 C58 80 56 94 44 98 C34 100 30 90 38 86"] },
  { lettre: "T", famille: "canne", traits: ["M22 28 C34 20 56 24 78 22", "M54 24 C54 44 50 62 44 74 C40 82 30 82 28 74"] },
  { lettre: "F", famille: "canne", traits: ["M22 28 C34 20 56 24 78 22", "M54 24 C54 44 50 62 44 74 C40 82 30 82 28 74", "M38 52 H64"] },
  { lettre: "P", famille: "canne", traits: ["M38 24 C38 44 38 64 34 80", "M24 34 C30 20 50 16 64 22 C78 28 74 50 56 52 C48 53 42 50 40 48"] },
  { lettre: "B", famille: "canne", traits: ["M38 24 C38 44 38 64 34 80", "M24 34 C30 20 50 16 62 22 C74 28 70 44 54 48 C74 48 78 64 70 74 C62 82 46 82 34 80"] },
  { lettre: "R", famille: "canne", traits: ["M38 24 C38 44 38 64 34 80", "M24 34 C30 20 50 16 64 22 C78 28 74 50 56 52 C48 53 42 50 40 48 C52 56 60 72 76 80"] },
  { lettre: "D", famille: "canne", traits: ["M38 24 C38 44 38 64 34 80 C28 84 22 80 26 76 C40 82 64 82 72 64 C80 46 70 22 46 20 C36 19 26 24 24 32"] },
  // Lettres à boucle : un grand jambage avec une boucle.
  { lettre: "L", famille: "boucle", traits: ["M56 28 C56 18 44 16 40 26 C36 38 44 56 38 70 C34 80 22 80 24 74 C28 68 44 76 60 80 C68 82 74 78 78 74"] },
  { lettre: "H", famille: "boucle", traits: ["M22 32 C24 24 32 22 34 30 C36 48 32 66 26 80", "M74 22 C72 44 70 64 74 80", "M28 54 C42 50 58 50 72 52"] },
  { lettre: "K", famille: "boucle", traits: ["M22 32 C24 24 32 22 34 30 C36 48 32 66 26 80", "M74 22 C64 36 50 48 36 52 C52 56 62 68 74 80"] },
  // Lettres croisées.
  { lettre: "A", famille: "croisee", traits: ["M18 80 C28 64 40 38 50 22 C58 40 66 62 74 78 C76 82 80 82 84 78", "M34 56 C44 52 54 52 64 56"] },
  { lettre: "X", famille: "croisee", traits: ["M24 30 C26 22 34 22 36 30 C44 48 58 66 74 80", "M74 22 C62 40 44 62 26 80"] },
  { lettre: "Z", famille: "croisee", traits: ["M26 30 C36 20 54 26 74 22 C60 40 44 60 28 78 C44 74 60 82 76 78"] },
];

export const majuscule = (l: string) => MAJUSCULES.find((m) => m.lettre === l);
