import { useEffect, useState } from "preact/hooks";
import { ceinturesDe, cycleDe, type CeintureDef, type Couleur, type ProgrammeClasse } from "../domain/types";
import { QUESTIONS_PAR_PALIER, SEUIL_PALIER, palierSuivant, placer, type EtatProgression } from "../domain/progression";
import type { Periode } from "../domain/types";
import { MOTEURS } from "../jeux/registre";
import { jourLocal } from "../domain/calendrier";
import { dire } from "../audio/voix";
import { JeuCalcul } from "./JeuCalcul";
import { JeuChoix } from "./JeuChoix";
import { Ceinture, Renard } from "./dessins";

interface Props {
  prenom: string;
  prog: ProgrammeClasse;
  etat: EtatProgression;
  periode: Periode;
  onTermine: (etat: EtatProgression) => void;
  onQuitter: () => void;
}

/** Le premier jeu de la ceinture qui peut servir au test. */
export function jeuDeTest(c: CeintureDef): string | undefined {
  return c.jeux.find((j) => j in MOTEURS);
}

const testable = (c: CeintureDef) => jeuDeTest(c) !== undefined;

/** Le test de départ peut-il mesurer au moins un domaine ? */
export function testPossible(prog: ProgrammeClasse): boolean {
  return palierSuivant(prog, {}, new Set(), testable) !== undefined;
}

export function TestDepart({ prenom, prog, etat, periode, onTermine, onQuitter }: Props) {
  const [etape, setEtape] = useState<"accueil" | "jeu" | "fin">("accueil");
  const [valides, setValides] = useState<Record<string, Couleur>>({});
  const [termines, setTermines] = useState<Set<string>>(new Set());
  const [testes, setTestes] = useState<Set<string>>(new Set());
  const cycle = cycleDe(prog.classe);
  const palier = palierSuivant(prog, valides, termines, testable);

  useEffect(() => {
    if (etape === "accueil") dire(`Montre-moi ce que tu sais déjà faire, ${prenom} ! Réponds comme tu peux, ce n'est pas grave si tu ne sais pas.`);
    if (etape === "fin") dire(`Merci ${prenom} ! Je sais maintenant par où commencer.`);
  }, [etape]);

  useEffect(() => {
    if (etape === "jeu" && !palier) setEtape("fin");
  }, [etape, palier]);

  if (etape === "accueil") {
    return (
      <main class="ecran" data-cycle={cycle}>
        <div class="bienvenue">
          <Renard taille={140} coach={cycle === 3} />
          <h1>Le test de départ</h1>
          <p class="doux">Montre au renard ce que tu sais déjà faire. Réponds comme tu peux : ce n'est pas grave si tu ne sais pas.</p>
          <button class="bouton principal large" onClick={() => setEtape("jeu")}>
            C'est parti
          </button>
          <button class="bouton discret" onClick={onQuitter}>
            Plus tard
          </button>
        </div>
      </main>
    );
  }

  if (etape === "fin" || !palier) {
    const domainesTestes = prog.domaines.filter((d) => testes.has(d.id));
    return (
      <main class="ecran resultat" data-cycle={cycle}>
        <div class="bienvenue">
          <Renard taille={120} coach={cycle === 3} />
          <h1>Merci {prenom} !</h1>
          <p class="doux">Le renard sait maintenant par où commencer.</p>
          <ul class="carte ceintures bilan">
            {domainesTestes.map((d) => (
              <li key={d.id}>
                <Ceinture couleur={valides[d.id] ?? "blanche"} />
                <div class="ceinture-texte">
                  <span class="ceinture-nom">{d.nom}</span>
                  <span class="doux petit">{valides[d.id] ? `Ceinture ${valides[d.id]}` : "On commence ensemble"}</span>
                </div>
              </li>
            ))}
          </ul>
          <button class="bouton principal large" onClick={() => onTermine(placer(prog, etat, valides, testes, periode, jourLocal(new Date())))}>
            Voir mon chemin
          </button>
        </div>
      </main>
    );
  }

  const domaine = prog.domaines.find((d) => d.id === palier.domaineId)!;
  const jeuId = jeuDeTest(ceinturesDe(domaine).find((c) => c.couleur === palier.couleur)!)!;
  const moteur = MOTEURS[jeuId];
  const entete = { titre: "Test de départ", sousTitre: domaine.nom };
  const onFin = (bonnes: number) => {
    setTestes((t) => new Set(t).add(palier.domaineId));
    if (bonnes >= SEUIL_PALIER) setValides((v) => ({ ...v, [palier.domaineId]: palier.couleur }));
    else setTermines((t) => new Set(t).add(palier.domaineId));
  };
  const cle = `${palier.domaineId}-${palier.couleur}`;
  return moteur.type === "choix" ? (
    <JeuChoix key={cle} def={moteur.def} classe={prog.classe} couleur={palier.couleur} questions={QUESTIONS_PAR_PALIER} neutre entete={entete} onFin={onFin} onQuitter={onQuitter} />
  ) : (
    <JeuCalcul key={cle} titre="" couleur={palier.couleur} mode={{ type: "entrainement", questions: QUESTIONS_PAR_PALIER }} neutre entete={entete} onFin={onFin} onQuitter={onQuitter} />
  );
}
