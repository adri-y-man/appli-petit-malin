import { useEffect, useRef, useState } from "preact/hooks";
import { useMinuteurs } from "./minuteurs";
import { cycleDe, type Classe } from "../domain/types";
import { dire, taire } from "../audio/voix";
import { ecartMax, lettresPour, phraseTrace, progression, type LettreTrace } from "../jeux/lettres-cursives";
import { melanger, type CouleurVisee } from "../jeux/types";
import { EnteteJeu, HautParleur, Progression } from "./CadreJeu";
import { varsDomaine } from "./domaines";

interface Props {
  classe: Classe;
  couleur: CouleurVisee;
  questions: number;
  seuil?: number;
  titre?: string;
  onReponse?: (reussi: boolean) => void;
  onFin: (bonnes: number, total: number, resultats?: boolean[]) => void;
  onQuitter: (repondues: number) => void;
  domaineId?: string;
}

const REUSSITE = 0.9; // part du chemin à parcourir
const ECART = 16; // éloignement toléré (unités du carré 100 × 100)

/**
 * Trace la lettre : l'enfant suit une lettre cursive au doigt. Le premier essai
 * de chaque lettre compte ; après un essai manqué, le renard montre le geste et
 * l'enfant peut réessayer (sans que cela compte de nouveau).
 */
export function JeuTrace({ classe, couleur, questions: n, seuil, titre, onReponse, onFin, onQuitter, domaineId }: Props) {
  const plusTard = useMinuteurs();
  const [lettres] = useState<LettreTrace[]>(() => {
    // Toutes les lettres de la ceinture, mélangées, sans la même deux fois de suite.
    const base = lettresPour(couleur);
    const suite: LettreTrace[] = [];
    while (suite.length < n) {
      let tour = melanger(base, Math.random);
      if (suite.length && tour[0] === suite[suite.length - 1]) tour = [...tour.slice(1), tour[0]];
      suite.push(...tour);
    }
    return suite.slice(0, n);
  });
  const [i, setI] = useState(0);
  const [trace, setTrace] = useState<Array<[number, number]>>([]);
  const [etat, setEtat] = useState<"attente" | "trace" | "juste" | "rate" | "demo">("attente");
  const [demo, setDemo] = useState<[number, number] | null>(null);
  const reperes = useRef<Array<[number, number]>>([]);
  const chemin = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const premierEssai = useRef(true);
  const bonnes = useRef(0);
  const [resultats, setResultats] = useState<boolean[]>([]);
  const resultatsRef = useRef<boolean[]>([]);
  const repondues = useRef(0);
  const fini = useRef(false);
  const l = lettres[i];
  const epreuve = seuil !== undefined;

  // Repères le long du chemin, calculés par le navigateur.
  useEffect(() => {
    const p = chemin.current;
    if (!p) return;
    const L = p.getTotalLength();
    reperes.current = Array.from({ length: 40 }, (_, k) => {
      const pt = p.getPointAtLength((L * k) / 39);
      return [pt.x, pt.y] as [number, number];
    });
    premierEssai.current = true;
    setTrace([]);
    setEtat("attente");
    dire(phraseTrace(l.lettre));
  }, [i]);
  useEffect(() => () => taire(), []);

  function point(e: PointerEvent): [number, number] {
    const m = svg.current!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [p.x, p.y];
  }

  function suivante() {
    if (i + 1 >= lettres.length) {
      if (!fini.current) {
        fini.current = true;
        onFin(bonnes.current, lettres.length, resultatsRef.current);
      }
    } else setI(i + 1);
  }

  function montrer() {
    setEtat("demo");
    setTrace([]);
    dire("Regarde comment je fais.");
    const pts = reperes.current;
    let k = 0;
    const t = setInterval(() => {
      setDemo(pts[k]);
      k++;
      if (k >= pts.length) {
        clearInterval(t);
        plusTard(() => {
          setDemo(null);
          setTrace([]);
          setEtat("attente");
        }, 400);
      }
    }, 45);
  }

  function debut(e: PointerEvent) {
    if (etat === "juste" || etat === "demo") return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setTrace([point(e)]);
    setEtat("trace");
  }
  function bouge(e: PointerEvent) {
    if (etat !== "trace") return;
    const p = point(e);
    setTrace((t) => [...t, p]);
  }
  function fin() {
    if (etat !== "trace") return;
    const ok = progression(reperes.current, trace) >= REUSSITE && ecartMax(reperes.current, trace) <= ECART;
    if (premierEssai.current) {
      premierEssai.current = false;
      repondues.current += 1;
      if (ok) bonnes.current += 1;
      resultatsRef.current = [...resultatsRef.current, ok];
      setResultats(resultatsRef.current);
      onReponse?.(ok);
    }
    if (ok) {
      setEtat("juste");
      dire("Bravo !");
      plusTard(suivante, 900);
    } else {
      setEtat("rate");
      if (!epreuve) dire("Essaie encore, suis bien le chemin.");
      // En épreuve, on passe à la lettre suivante ; à l'entraînement, le renard montre le geste.
      plusTard(epreuve ? suivante : montrer, 1300);
    }
  }

  const depart = l.d.match(/^M([\d.]+) ([\d.]+) C([\d.]+) ([\d.]+)/)!;
  const [dx, dy] = [Number(depart[3]) - Number(depart[1]), Number(depart[4]) - Number(depart[2])];
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  // Cadre resserré sur la lettre : les lettres courtes n'ont pas besoin du haut.
  const vue = l.haute ? "0 8 100 84" : "0 26 100 66";
  return (
    <main class="ecran jeu" data-cycle={cycleDe(classe)} style={varsDomaine(domaineId)}>
      <EnteteJeu titre={epreuve ? "Épreuve" : (titre ?? "Trace la lettre")} sousTitre={epreuve ? `Ceinture ${couleur}` : `Vers la ceinture ${couleur}`} couleur={couleur} onRetour={() => onQuitter(repondues.current)} />
      <div class="contenu contenu-jeu">
        <Progression total={lettres.length} i={i} resultats={resultats} seuil={seuil} />
        <div class={`carte zone-trace ${etat}`}>
          <button class="consigne" onClick={() => dire(phraseTrace(l.lettre))} aria-label="Réécouter la consigne">
            <HautParleur />
            <span>
              Trace la lettre{" "}
              <svg class="lettre-modele" viewBox={vue} width="44" height={l.haute ? 37 : 29} role="img" aria-label={l.lettre}>
                <path d={l.d} fill="none" stroke="#e8743b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
                {l.complement && <path d={l.complement} fill="none" stroke="#e8743b" stroke-width="7" stroke-linecap="round" />}
              </svg>
              . Commence au point vert.
            </span>
          </button>
          <svg
            ref={svg}
            viewBox={vue}
            class={`trace ${l.haute ? "haute" : "courte"}`}
            role="img"
            aria-label={`Lettre ${l.lettre} à tracer`}
            onPointerDown={debut as any}
            onPointerMove={bouge as any}
            onPointerUp={fin}
            onPointerCancel={fin}
          >
            <line x1="4" x2="96" y1="80" y2="80" class="ligne-base" />
            <line x1="4" x2="96" y1="50" y2="50" class="ligne-haute" />
            <path ref={chemin} d={l.d} class="guide" />
            <path d={l.d} class="guide-pointille" />
            {l.complement && <path d={l.complement} class="complement" />}
            <circle cx={depart[1]} cy={depart[2]} r="5" class="depart" />
            <path d="M0 -3.2 L6 0 L0 3.2 Z" class="fleche" transform={`translate(${depart[1]} ${depart[2]}) rotate(${angle}) translate(8 0)`} />
            {trace.length > 1 && <polyline points={trace.map((p) => p.join(",")).join(" ")} class="doigt" />}
            {demo && <circle cx={demo[0]} cy={demo[1]} r="4.5" class="demo" />}
          </svg>
        </div>
      </div>
    </main>
  );
}
