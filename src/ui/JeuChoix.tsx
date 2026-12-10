import { useEffect, useRef, useState } from "preact/hooks";
import type { Classe } from "../domain/types";
import { cycleDe } from "../domain/types";
import { dire, taire } from "../audio/voix";
import type { CouleurVisee, JeuChoixDef, QuestionChoix, Reponse } from "../jeux/types";
import { Ceinture } from "./dessins";

interface Props {
  def: JeuChoixDef<any, any>;
  classe: Classe;
  couleur: CouleurVisee;
  /** Nombre de questions ; en épreuve, le seuil de bonnes réponses pour gagner. */
  questions: number;
  seuil?: number;
  /** Test de départ : pas de bonne ou mauvaise réponse affichée. */
  neutre?: boolean;
  /** Remplace le titre et la ceinture de l'en-tête. */
  entete?: { titre: string; sousTitre: string };
  onReponse?: (reussi: boolean) => void;
  onFin: (bonnes: number, total: number) => void;
  onQuitter: () => void;
}

/** Tests de bout en bout seulement : marque la bonne réponse (jamais activé dans l'appli). */
const MODE_TEST = (globalThis as { __TEST_BOUT_EN_BOUT__?: boolean }).__TEST_BOUT_EN_BOUT__ === true;

/** Jeu à choix : le renard dit la consigne, l'enfant touche une des trois réponses. */
export function JeuChoix({ def, classe, couleur, questions: n, seuil, neutre, entete, onReponse, onFin, onQuitter }: Props) {
  const [questions] = useState<QuestionChoix[]>(() => def.generer(classe, couleur, n));
  const [i, setI] = useState(0);
  const [bonnes, setBonnes] = useState(0);
  const [touche, setTouche] = useState<Reponse | null>(null);
  const [cache, setCache] = useState(false);
  const fini = useRef(false);
  const q = questions[i];
  const epreuve = seuil !== undefined;

  useEffect(() => {
    if (!q) return;
    dire(q.phrase);
    setCache(false);
    if (!q.flash) return;
    const t = setTimeout(() => setCache(true), q.flash);
    return () => clearTimeout(t);
  }, [i]);
  const choixVisibles = !q?.flash || cache;
  useEffect(() => () => taire(), []);

  function choisir(x: Reponse) {
    if (touche !== null || !q) return;
    const ok = x === q.reponse;
    const b = bonnes + (ok ? 1 : 0);
    setBonnes(b);
    setTouche(x);
    if (!epreuve) onReponse?.(ok);
    if (!neutre) dire(ok ? "Bravo !" : def.correction ? def.correction(q) : `Presque ! C'était ${q.reponse}.`);
    setTimeout(
      () => {
        setTouche(null);
        if (i + 1 >= questions.length) {
          if (!fini.current) {
            fini.current = true;
            onFin(b, questions.length);
          }
        } else setI(i + 1);
      },
      neutre ? 500 : ok ? 900 : 1800,
    );
  }

  return (
    <main class="ecran jeu" data-cycle={cycleDe(classe)}>
      <header class="entete-jeu">
        <button class="retour" onClick={onQuitter} aria-label="Quitter le jeu">
          ‹
        </button>
        <div class="entete-texte">
          <strong>{entete?.titre ?? (epreuve ? "Épreuve" : def.titre)}</strong>
          <span>{entete?.sousTitre ?? (epreuve ? `Ceinture ${couleur}` : `Vers la ceinture ${couleur}`)}</span>
        </div>
        {!entete && <Ceinture couleur={couleur} largeur={44} />}
      </header>
      <div class="contenu">
        <div class={`carte progres-jeu ${epreuve ? "avec-objectif" : ""}`}>
          <span class="points" aria-label={`Question ${i + 1} sur ${questions.length}`}>
            {questions.map((_, k) => (
              <span key={k} class={`point ${k < i ? "fait" : k === i ? "courant" : ""}`} />
            ))}
          </span>
          {epreuve && <span>{seuil} bonnes réponses pour gagner</span>}
        </div>
        {q && (
          <div class="carte question-choix">
            <button class="consigne" onClick={() => dire(q.phrase)} aria-label="Réécouter la consigne">
              <HautParleur />
              <span>{q.affiche ?? q.phrase}</span>
            </button>
            <div class="dessin">{def.dessin(q, cache)}</div>
          </div>
        )}
        {q && choixVisibles && (
          <div class={`choix jeu-${def.id} ${def.texte ? "texte" : ""} ${def.rendreChoix ? "images" : ""} ${q.choix.length === 2 ? "deux" : ""} ${def.texte && q.choix.every((x) => String(x).length <= 4) ? "courts" : ""}`} role="group" aria-label="Réponses">
            {q.choix.map((x) => {
              const etat = touche === null ? "" : neutre ? (x === touche ? "touche" : "eteint") : x === q.reponse ? "juste" : x === touche ? "faux" : "eteint";
              return (
                <button key={x} class={`choix-bouton ${etat}`} onClick={() => choisir(x)} disabled={touche !== null} aria-label={def.libelle?.(x)} data-bon={MODE_TEST && x === q.reponse ? "" : undefined}>
                  {def.rendreChoix ? def.rendreChoix(x, q) : x}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function HautParleur() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}
