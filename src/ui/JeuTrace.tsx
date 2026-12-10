import { useEffect, useRef, useState } from "preact/hooks";
import { cycleDe, type Classe } from "../domain/types";
import { dire, taire } from "../audio/voix";
import { ecartMax, lettresPour, phraseTrace, progression, type LettreTrace } from "../jeux/lettres-cursives";
import { melanger, type CouleurVisee } from "../jeux/types";
import { Ceinture } from "./dessins";

interface Props {
  classe: Classe;
  couleur: CouleurVisee;
  questions: number;
  seuil?: number;
  titre?: string;
  onReponse?: (reussi: boolean) => void;
  onFin: (bonnes: number, total: number) => void;
  onQuitter: (repondues: number) => void;
}

const REUSSITE = 0.9; // part du chemin à parcourir
const ECART = 16; // éloignement toléré (unités du carré 100 × 100)

/**
 * Trace la lettre : l'enfant suit une lettre cursive au doigt. Le premier essai
 * de chaque lettre compte ; après un essai manqué, le renard montre le geste et
 * l'enfant peut réessayer (sans que cela compte de nouveau).
 */
export function JeuTrace({ classe, couleur, questions: n, seuil, titre, onReponse, onFin, onQuitter }: Props) {
  const [lettres] = useState<LettreTrace[]>(() => {
    const base = lettresPour(couleur);
    return Array.from({ length: n }, (_, k) => melanger(base, Math.random)[k % base.length]);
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
        onFin(bonnes.current, lettres.length);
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
        setTimeout(() => {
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
      if (!epreuve) onReponse?.(ok);
    }
    if (ok) {
      setEtat("juste");
      dire("Bravo !");
      setTimeout(suivante, 900);
    } else {
      setEtat("rate");
      dire("Essaie encore, suis bien le chemin.");
      // En épreuve, on passe à la lettre suivante ; à l'entraînement, le renard montre le geste.
      setTimeout(epreuve ? suivante : montrer, 1300);
    }
  }

  const depart = l.d.match(/^M([\d.]+) ([\d.]+)/)!;
  return (
    <main class="ecran jeu" data-cycle={cycleDe(classe)}>
      <header class="entete-jeu">
        <button class="retour" onClick={() => onQuitter(repondues.current)} aria-label="Quitter le jeu">
          ‹
        </button>
        <div class="entete-texte">
          <strong>{epreuve ? "Épreuve" : (titre ?? "Trace la lettre")}</strong>
          <span>{epreuve ? `Ceinture ${couleur}` : `Vers la ceinture ${couleur}`}</span>
        </div>
        <Ceinture couleur={couleur} largeur={44} />
      </header>
      <div class="contenu">
        <div class="carte progres-jeu">
          <span class="points" aria-label={`Lettre ${i + 1} sur ${lettres.length}`}>
            {lettres.map((_, k) => (
              <span key={k} class={`point ${k < i ? "fait" : k === i ? "courant" : ""}`} />
            ))}
          </span>
          {epreuve && <span>{seuil} lettres réussies pour gagner</span>}
        </div>
        <div class={`carte zone-trace ${etat}`}>
          <button class="consigne" onClick={() => dire(phraseTrace(l.lettre))} aria-label="Réécouter la consigne">
            <span>
              Trace la lettre <strong class="lettre-modele">{l.lettre}</strong> en partant du point vert.
            </span>
          </button>
          <svg
            ref={svg}
            viewBox="0 0 100 100"
            class="trace"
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
            <circle cx={depart[1]} cy={depart[2]} r="5" class="depart" />
            {trace.length > 1 && <polyline points={trace.map((p) => p.join(",")).join(" ")} class="doigt" />}
            {demo && <circle cx={demo[0]} cy={demo[1]} r="4.5" class="demo" />}
          </svg>
        </div>
      </div>
    </main>
  );
}
