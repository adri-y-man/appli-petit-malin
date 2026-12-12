import { useEffect, useState } from "preact/hooks";
import { ceinturesDe, cycleDe, type CeintureDef, type ProgrammeClasse } from "../domain/types";
import { QUESTIONS_PAR_PALIER, avancerTest, etatTestInitial, palierDuTest, palierSuivant, placer, type EtatProgression, type EtatTest } from "../domain/progression";
import type { Periode } from "../domain/types";
import { MOTEURS } from "../jeux/registre";
import { estJeuDecouverte } from "../data/matieres";
import { jourLocal } from "../domain/calendrier";
import { dire } from "../audio/voix";
import { PHRASES_APP } from "../audio/phrases-app";
import { JeuCalcul } from "./JeuCalcul";
import { JeuChoix } from "./JeuChoix";
import { Ceinture } from "./dessins";
import { Renard } from "./renard";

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
  // Le tracé au doigt ne sert pas au test de départ : trop long et trop dépendant de l'appareil.
  // Les matières découverte (anglais, sciences…) non plus : l'enfant les apprend en classe, il commence à la ceinture blanche.
  return c.jeux.find((j) => j in MOTEURS && MOTEURS[j].type !== "trace" && !estJeuDecouverte(j));
}

const testable = (c: CeintureDef) => jeuDeTest(c) !== undefined;

/** Le test de départ peut-il mesurer au moins un domaine ? */
export function testPossible(prog: ProgrammeClasse): boolean {
  return palierSuivant(prog, {}, new Set(), testable) !== undefined;
}

export function TestDepart({ prenom, prog, etat, periode, onTermine, onQuitter }: Props) {
  const [etape, setEtape] = useState<"accueil" | "jeu" | "pause" | "fin">("accueil");
  const [paliersFaits, setPaliersFaits] = useState(0);
  const [test, setTest] = useState<EtatTest>(etatTestInitial);
  const valides = test.valides;
  const testes = new Set(test.testes);
  const cycle = cycleDe(prog.classe);
  const palier = palierDuTest(prog, test, testable);

  useEffect(() => {
    if (etape === "accueil") dire(PHRASES_APP.testAccueil);
    if (etape === "fin") dire(PHRASES_APP.testFin);
  }, [etape]);

  useEffect(() => {
    if (etape === "jeu" && !palier) setEtape("fin");
  }, [etape, palier]);
  // Le bouton retour du navigateur met le test en pause.
  useEffect(() => {
    const pause = () => setEtape((e) => (e === "jeu" ? "pause" : e));
    addEventListener("pause-test", pause);
    return () => removeEventListener("pause-test", pause);
  }, []);

  if (etape === "accueil") {
    return (
      <main class="ecran" data-cycle={cycle}>
        <div class="bienvenue">
          <Renard taille={140} />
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
          <Renard taille={120} />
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
  const entete = { titre: "Test de départ", sousTitre: `${domaine.nom} · étape ${paliersFaits + 1}` };
  const onFin = (bonnes: number) => {
    setTest((t) => avancerTest(prog, t, palier, bonnes, testable));
    setPaliersFaits((n) => n + 1);
  };
  const cle = `${palier.domaineId}-${palier.couleur}`;
  // La pause s'affiche par-dessus le jeu, qui reste en place : en reprenant, l'enfant
  // retrouve la question où il en était.
  const jeu =
    moteur.type === "choix" ? (
    <JeuChoix key={cle} def={moteur.def} classe={prog.classe} couleur={palier.couleur} questions={QUESTIONS_PAR_PALIER} neutre entete={entete} domaineId={palier.domaineId} prenom={prenom} onFin={onFin} onQuitter={() => setEtape("pause")} />
    ) : (
    <JeuCalcul key={cle} cycle={cycle} classe={prog.classe} titre="" couleur={palier.couleur} mode={{ type: "entrainement", questions: QUESTIONS_PAR_PALIER }} neutre entete={entete} domaineId={palier.domaineId} onFin={onFin} onQuitter={() => setEtape("pause")} />
  );
  return (
    <>
      {jeu}
      {etape === "pause" && (
        <div class="voile-pause" role="dialog" aria-modal="true" aria-labelledby="titre-pause">
          <div class="carte bienvenue" data-cycle={cycle}>
            <Renard taille={110} humeur="dort" />
            <h1 id="titre-pause">On fait une pause ?</h1>
            <p class="doux">Si tu arrêtes maintenant, le test recommencera au début la prochaine fois.</p>
            <button class="bouton principal large" onClick={() => setEtape("jeu")}>
              Continuer le test
            </button>
            <button class="bouton discret" onClick={onQuitter}>
              Arrêter le test
            </button>
          </div>
        </div>
      )}
    </>
  );
}
