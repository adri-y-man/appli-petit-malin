import { useEffect, useRef, useState } from "preact/hooks";
import type { Couleur, EpreuveDef } from "../domain/types";
import { serie, type QuestionCalcul } from "../jeux/calcul-flash";
import { Clavier } from "./Clavier";
import { Ceinture } from "./dessins";

export type ModeJeu = { type: "entrainement"; questions: number; secondes?: number } | { type: "epreuve"; def: EpreuveDef };

interface Props {
  titre: string;
  couleur: Exclude<Couleur, "blanche">;
  mode: ModeJeu;
  /** Appelé à chaque réponse d'entraînement (les essais comptent pour la ceinture). */
  onReponse?: (reussi: boolean) => void;
  /** Test de départ : pas de bonne ou mauvaise réponse affichée. */
  neutre?: boolean;
  /** Remplace le titre et la ceinture de l'en-tête. */
  entete?: { titre: string; sousTitre: string };
  onFin: (bonnes: number, total: number) => void;
  onQuitter: (repondues: number) => void;
}

export function JeuCalcul({ titre, couleur, mode, neutre, entete, onReponse, onFin, onQuitter }: Props) {
  const chrono = mode.type === "epreuve" ? (mode.def.type === "chrono" ? mode.def.secondes : 0) : (mode.secondes ?? 0);
  const nbQuestions = chrono ? 200 : mode.type === "entrainement" ? mode.questions : mode.def.type === "questions" ? mode.def.questions : 200;
  const [questions] = useState<QuestionCalcul[]>(() => serie(couleur, nbQuestions));
  const [i, setI] = useState(0);
  const [saisie, setSaisie] = useState("");
  const [bonnes, setBonnes] = useState(0);
  const [retour, setRetour] = useState<null | { ok: boolean; correction: string }>(null);
  const [reste, setReste] = useState(chrono);
  const fini = useRef(false);
  const bonnesRef = useRef(0);
  const repondues = useRef(0);
  const verrou = useRef(false);
  // Le verrou se lève une fois l'écran passé à la question suivante.
  useEffect(() => {
    if (!retour) verrou.current = false;
  }, [i, retour]);

  function terminer(b: number, total: number) {
    if (fini.current) return;
    fini.current = true;
    onFin(b, total);
  }

  // Compte à rebours des épreuves chronométrées.
  useEffect(() => {
    if (!chrono) return;
    const t = setInterval(() => {
      setReste((s) => {
        if (s <= 1) {
          clearInterval(t);
          terminer(bonnesRef.current, repondues.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const q = questions[i];

  function valider() {
    // Verrou contre les doubles appuis (OK ou Entrée répétés).
    if (verrou.current || retour || !q) return;
    verrou.current = true;
    const ok = Number(saisie) === q.reponse;
    const b = bonnes + (ok ? 1 : 0);
    setBonnes(b);
    bonnesRef.current = b;
    repondues.current += 1;
    if (mode.type === "entrainement") onReponse?.(ok);
    const suivant = () => {
      setRetour(null);
      setSaisie("");
      if (i + 1 >= questions.length) terminer(b, questions.length);
      else setI(i + 1);
    };
    // En épreuve chronométrée, on enchaîne sans s'arrêter.
    if (chrono) return suivant();
    if (neutre) {
      setRetour({ ok: true, correction: "" });
      return void setTimeout(suivant, 400);
    }
    setRetour({ ok, correction: q.enonce.replace("?", String(q.reponse)) });
    setTimeout(suivant, ok ? 700 : 1600);
  }

  const epreuve = mode.type === "epreuve";
  const seuil = epreuve ? mode.def.seuil : 0;
  return (
    <main class="ecran jeu" data-cycle="2">
      <header class="entete-jeu">
        <button class="retour" onClick={() => onQuitter(repondues.current)} aria-label="Quitter le jeu">
          ‹
        </button>
        <div class="entete-texte">
          <strong>{entete?.titre ?? (epreuve ? "Épreuve" : titre)}</strong>
          <span>{entete?.sousTitre ?? (epreuve ? `Ceinture ${couleur}` : `Vers la ceinture ${couleur}`)}</span>
        </div>
        {!entete && <Ceinture couleur={couleur} largeur={44} />}
      </header>
      <div class="contenu">
        <div class="carte progres-jeu">
          {chrono ? (
            <>
              <span class="chrono" aria-live="off">
                {Math.floor(reste / 60)}:{String(reste % 60).padStart(2, "0")}
              </span>
              <span>
                {bonnes} bonne{bonnes > 1 ? "s" : ""} réponse{bonnes > 1 ? "s" : ""}
                {epreuve && ` · objectif ${seuil}`}
              </span>
            </>
          ) : (
            <span>
              Question {Math.min(i + 1, questions.length)} sur {questions.length}
              {epreuve && ` · ${seuil} bonnes réponses pour gagner`}
            </span>
          )}
        </div>
        <div class={`carte question ${retour && !neutre ? (retour.ok ? "juste" : "faux") : ""}`} aria-live="polite">
          {retour && neutre ? (
            <span class="retour-texte">C'est noté</span>
          ) : retour ? (
            <>
              <span class="retour-texte">{retour.ok ? "Bravo !" : "Presque…"}</span>
              {!retour.ok && <span class="correction">{retour.correction}</span>}
            </>
          ) : (
            <span class="enonce">
              {q?.enonce.split("?").map((morceau, k, arr) => (
                <span key={k}>
                  {morceau}
                  {k < arr.length - 1 && <span class="trou">{saisie || " "}</span>}
                </span>
              ))}
            </span>
          )}
        </div>
        <Clavier valeur={saisie} onChange={setSaisie} onValider={valider} desactive={!!retour} />
      </div>
    </main>
  );
}
