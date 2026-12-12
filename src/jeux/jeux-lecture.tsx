import { Renard } from "../ui/renard";
import { dire } from "../audio/voix";
import { banquePour, DUREE_FLASH, leurres, leurresSyllabe, MOTS, GROUPES, SYLLABES_P1 } from "./lecture";
import { melanger, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";
import { FLASH_CE1, banqueFlashCE1 } from "./jeux-ce1-langue";
import { motsJusqua } from "./lecture";

/* ---------- Le jeu des syllabes (CP, ceinture jaune) ---------- */
// Le renard dit une syllabe ; l'enfant touche celle qui est écrite.

export function phraseSyllabe(s: string): string {
  return `Touche la syllabe ${s}.`;
}

export const JEU_DES_SYLLABES: JeuChoixDef<null, string> = {
  id: "jeu-des-syllabes",
  titre: "Le jeu des syllabes",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const tirage = melanger(SYLLABES_P1, rand);
    return Array.from({ length: n }, (_, k) => {
      const s = tirage[k % tirage.length];
      return { phrase: phraseSyllabe(s), affiche: "Écoute le renard et touche ce qu'il dit.", reponse: s, choix: melanger([s, ...leurresSyllabe(s, rand)], rand), donnees: null };
    });
  },
  dessin: (q) => (
    <button class="grande-ecoute" onClick={() => dire(q.phrase)} aria-label="Réécouter">
      <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  ),
  phrases: () => SYLLABES_P1.map(phraseSyllabe),
};

/* ---------- Lecture flash (CP, ceintures orange à noire) ---------- */
// Un mot apparaît un court instant, puis disparaît : l'enfant le retrouve parmi
// trois mots qui se ressemblent. Le temps raccourcit de ceinture en ceinture.

export const PHRASE_FLASH = "Regarde bien le mot !";

export const LECTURE_FLASH: JeuChoixDef<{ mot: string }, string> = {
  id: "lecture-flash",
  titre: "Lecture flash",
  texte: true,
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const ce1 = classe === "CE1" || classe === "CE2";
    const tirage = melanger(ce1 ? banqueFlashCE1(couleur, motsJusqua(4)) : banquePour(couleur), rand);
    const res: QuestionChoix<{ mot: string }, string>[] = [];
    for (let k = 0; res.length < n; k++) {
      const mot = tirage[k % tirage.length];
      const l = leurres(mot, rand);
      if (l.length < 2) continue;
      // Au CE1, les groupes de mots et les phrases restent affichés un peu plus longtemps.
      const flash = DUREE_FLASH[couleur] + (ce1 ? 70 * Math.max(0, mot.length - 8) : 0);
      res.push({ phrase: PHRASE_FLASH, reponse: mot, choix: melanger([mot, ...l], rand), flash, donnees: { mot } });
    }
    return res;
  },
  dessin: (q, cache) => (
    <div class={`mot-flash carte-flash ${cache ? "cache" : ""}`} aria-live="polite">
      {cache ? (
        <span class="dos-carte" aria-label="Le mot est caché">
          <Renard taille={56} humeur="reflechit" />
        </span>
      ) : (
        q.donnees.mot
      )}
    </div>
  ),
  // Une phrase entière n'est pas relue par le renard : on montre la bonne réponse.
  correction: (q) => (/[.!?]$/.test(q.reponse) ? CORRECTION_FLASH_PHRASE : `Presque ! C'était ${q.reponse}.`),
  phrases: () => [PHRASE_FLASH, CORRECTION_FLASH_PHRASE],
};
export const CORRECTION_FLASH_PHRASE = "Presque ! Regarde bien chaque mot.";

/** Mots que le renard peut prononcer en correction (« Presque ! C'était… »). */
export function motsACorriger(): string[] {
  return [...SYLLABES_P1, ...Object.values(MOTS).flat(), ...GROUPES, ...FLASH_CE1.longs, ...FLASH_CE1.irreguliers, ...FLASH_CE1.groupes];
}
