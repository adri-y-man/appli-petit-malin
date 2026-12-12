import { useEffect, useRef, useState } from "preact/hooks";
import { useMinuteurs } from "./minuteurs";
import type { Classe } from "../domain/types";
import { cycleDe } from "../domain/types";
import { dire, taire } from "../audio/voix";
import { correctionDefaut, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Reponse } from "../jeux/types";
import { EnteteJeu, GrandeEcoute, HautParleur, Progression, sansCoupure } from "./CadreJeu";
import { varsDomaine } from "./domaines";
import { Renard } from "./renard";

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
  onFin: (bonnes: number, total: number, resultats?: boolean[]) => void;
  /** Reçoit le nombre de réponses déjà données (une épreuve commencée puis quittée compte). */
  onQuitter: (repondues: number) => void;
  /** Nom du jeu dans l'en-tête (celui du catalogue) ; sinon le titre du jeu. */
  titre?: string;
  /** Domaine du jeu : donne sa couleur à l'écran. */
  domaineId?: string;
  /** Prénom de l'enfant (pour « Mon prénom »). */
  prenom?: string;
  /** Les saisons de son lieu de vie. */
  saisons?: "quatre" | "tropicales";
}

/**
 * Pas deux fois la même question d'affilée : on reconstruit la série en prenant
 * à chaque fois la première question différente de la précédente. Si la fin ne
 * contient plus que des doublons, on les glisse plus haut, entre deux questions
 * différentes.
 */
export function eviterRepetitions<T extends QuestionChoix>(qs: T[]): T[] {
  const cle = (q: T) => `${q.phrase}|${q.reponse}|${JSON.stringify(q.donnees)}`;
  const reste = [...qs];
  const res: T[] = [];
  while (reste.length) {
    const avant = res.length ? cle(res[res.length - 1]) : null;
    let k = reste.findIndex((q) => cle(q) !== avant);
    if (k < 0) {
      // Il ne reste que des doublons de la dernière : on cherche une place ailleurs.
      const q = reste.shift()!;
      const place = res.findIndex((x, m) => cle(x) !== cle(q) && (m === 0 || cle(res[m - 1]) !== cle(q)));
      if (place >= 0) res.splice(place, 0, q);
      else res.push(q);
      continue;
    }
    res.push(reste.splice(k, 1)[0]);
  }
  return res;
}

/** Tests de bout en bout seulement : marque la bonne réponse (jamais activé dans l'appli). */
const MODE_TEST = (globalThis as { __TEST_BOUT_EN_BOUT__?: boolean }).__TEST_BOUT_EN_BOUT__ === true;

/** Jeu à choix : le renard dit la consigne, l'enfant touche une des trois réponses. */
export function JeuChoix({ def, classe, couleur, questions: n, seuil, neutre, entete, onReponse, onFin, onQuitter, titre, domaineId, prenom, saisons }: Props) {
  const plusTard = useMinuteurs();
  const [questions] = useState<QuestionChoix[]>(() => eviterRepetitions(def.generer(classe, couleur, n, undefined, { prenom, saisons })));
  const [i, setI] = useState(0);
  const [bonnes, setBonnes] = useState(0);
  const [touche, setTouche] = useState<Reponse | null>(null);
  const [resultats, setResultats] = useState<boolean[]>([]);
  const [cache, setCache] = useState(false);
  // Pendant une correction animée, la bonne réponse n'est montrée (en vert, et dite)
  // qu'à la fin de l'animation : sinon l'enfant a la réponse avant d'avoir vu pourquoi.
  const [revele, setRevele] = useState(true);
  const fini = useRef(false);
  // Verrou contre les doubles appuis : une seule réponse par question.
  const verrou = useRef(false);
  const repondues = useRef(0);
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
    if (verrou.current || !q) return;
    verrou.current = true;
    repondues.current += 1;
    const ok = x === q.reponse;
    const b = bonnes + (ok ? 1 : 0);
    setBonnes(b);
    const res = [...resultats, ok];
    setResultats(res);
    setTouche(x);
    onReponse?.(ok);
    const duree = !ok && !neutre ? def.dureeCorrection?.(q) : undefined;
    const direCorrection = () => dire(ok ? "Bravo !" : def.correction ? def.correction(q) : correctionDefaut(q.reponse));
    if (duree) {
      setRevele(false);
      plusTard(() => {
        setRevele(true);
        direCorrection();
      }, duree);
    } else {
      setRevele(true);
      if (!neutre) direCorrection();
    }
    plusTard(
      () => {
        setTouche(null);
        verrou.current = false;
        if (i + 1 >= questions.length) {
          if (!fini.current) {
            fini.current = true;
            onFin(b, questions.length, res);
          }
        } else setI(i + 1);
      },
      neutre ? 500 : ok ? 900 : duree ? duree + 2400 : 1800,
    );
  }

  return (
    <main class={`ecran jeu ${touche !== null && !neutre ? (touche === q?.reponse ? "reponse-juste" : "reponse-fausse") : ""}`} data-cycle={cycleDe(classe)} style={varsDomaine(domaineId)}>
      <EnteteJeu
        titre={entete?.titre ?? (epreuve ? "Épreuve" : (titre ?? def.titre))}
        sousTitre={entete?.sousTitre ?? (epreuve ? `Ceinture ${couleur}` : `Vers la ceinture ${couleur}`)}
        couleur={entete ? undefined : couleur}
        onRetour={() => onQuitter(repondues.current)}
      />
      <div class="contenu contenu-jeu">
        <Progression total={questions.length} i={i} resultats={resultats} seuil={seuil} neutre={neutre} />
        {q && (
          <div class="carte question-choix">
            <button class="consigne" onClick={() => dire(q.phrase)} aria-label="Réécouter la consigne">
              <HautParleur />
              <span>{sansCoupure(q.affiche ?? q.phrase)}</span>
            </button>
            {def.ecoute && <GrandeEcoute phrase={q.phrase} />}
            <div class="dessin">{def.dessin(q, cache, touche === null || neutre ? null : touche === q.reponse ? "juste" : "faux")}</div>
            {!neutre && (
              <span class="renard-jeu" aria-hidden="true">
                <Renard taille={52} humeur={touche === null ? "neutre" : touche === q.reponse ? "content" : "encourage"} />
              </span>
            )}
          </div>
        )}
        {q && choixVisibles && (
          <div class={`choix jeu-${def.id} ${def.texte ? "texte" : ""} ${def.rendreChoix ? "images" : ""} ${q.choix.length === 2 ? "deux" : ""} ${def.texte && q.choix.every((x) => String(x).length <= 4) ? "courts" : ""}`} role="group" aria-label="Réponses">
            {q.choix.map((x) => {
              const etat = touche === null ? "" : neutre ? (x === touche ? "touche" : "eteint") : x === q.reponse ? (revele ? "juste" : "eteint") : x === touche ? "faux" : "eteint";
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

