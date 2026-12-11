import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { Profil } from "../storage/stockage";
import { cycleDe } from "../domain/types";
import { jourLocal } from "../domain/calendrier";
import { formatSeance, activitesDeLaSeance, prochainAutocollant, seancePossible, type EtatPetits, type Seance } from "../domain/petits";
import { idHorodate } from "../domain/progression";
import { JEUX } from "../data/jeux";
import { IDEES_SANS_ECRAN, ideeSansEcran } from "../data/idees-sans-ecran";
import { reperesDe } from "../data/maternelle";
import { MOTEURS } from "../jeux/registre";
import { PHRASES_APP } from "../audio/phrases-app";
import { dire } from "../audio/voix";
import { contenuObjet, type ObjetDessin } from "./objets-svg";
import { nomObjet } from "./noms-objets";
import { ORDRE_AUTOCOLLANTS, PAGES_ALBUM } from "./album";
import { Cadenas } from "./dessins";
import { FlecheRetour } from "./CadreJeu";
import { JeuChoix } from "./JeuChoix";
import { Renard } from "./renard";
import { Confettis } from "./Confettis";
import { nouvelleAnnee } from "../domain/annee";
import { CarteRentree } from "./CarteRentree";

const IDEES_PAR_ID: Record<string, string> = Object.fromEntries(IDEES_SANS_ECRAN.map((i) => [i.id, i.texte]));

const Autocollant = ({ id, taille = 72, colle = true }: { id: string; taille?: number; colle?: boolean }) => (
  <svg viewBox="0 0 64 64" width={taille} height={taille} class={`autocollant ${colle ? "" : "manquant"}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(id as ObjetDessin) }} />
);

/* ---------- Accueil ---------- */

export function AccueilPetits({
  profil,
  etat,
  ferme = false,
  onSeance,
  onAlbum,
  onParents,
  onDebloquer,
}: {
  profil: Profil;
  etat: EtatPetits;
  /** Les séances découverte sont faites et il n'y a pas d'abonnement. */
  ferme?: boolean;
  onSeance: () => void;
  onAlbum: () => void;
  onParents: () => void;
  onDebloquer?: () => void;
}) {
  const jour = jourLocal(new Date());
  const possible = seancePossible(etat, jour);
  useEffect(() => {
    if (!possible) dire(PHRASES_APP.petitsDort);
    else if (!ferme) dire(PHRASES_APP.petitsAccueil);
  }, []);
  const derniers = etat.autocollants.slice(-4);
  return (
    <main class="ecran petits" data-cycle={cycleDe(profil.classe)}>
      <header class="entete">
        <div class="pastille">
          <Renard taille={52} />
        </div>
        <div class="entete-texte">
          <h1>Coucou {profil.prenom} !</h1>
          <span>{profil.classe === "PS" ? "Petite section" : "Moyenne section"}</span>
        </div>
        <button class="bouton-parents" onClick={onParents} aria-label="Espace parents, protégé">
          <Cadenas />
        </button>
      </header>
      {nouvelleAnnee(profil.annee) && <CarteRentree onParents={onParents} />}
      <div class="contenu">
        {possible && ferme ? (
          <button class="carte grand-jouer ferme" onClick={onDebloquer}>
            <Renard taille={150} humeur="content" />
            <span class="grand-jouer-texte">
              <strong>D'autres jeux t'attendent</strong>
              <span>Demande à un grand d'ouvrir la suite</span>
            </span>
            <span class="defi-go" aria-hidden="true">
              <Cadenas />
            </span>
          </button>
        ) : possible ? (
          <button class="carte grand-jouer" onClick={onSeance}>
            <Renard taille={150} humeur="content" />
            <span class="grand-jouer-texte">
              <strong>On joue ?</strong>
              <span>Avec un grand, une petite séance avec le renard</span>
            </span>
            <span class="defi-go" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34">
                <path d="M8 5l11 7-11 7z" fill="currentColor" />
              </svg>
            </span>
          </button>
        ) : (
          <section class="carte grand-jouer dort">
            <Renard taille={150} humeur="dort" />
            <span class="grand-jouer-texte">
              <strong>Le renard dort</strong>
              <span>On rejoue demain !</span>
            </span>
          </section>
        )}
        <button class="carte bouton-album" onClick={onAlbum}>
          <span class="album-apercu" aria-hidden="true">
            {derniers.length ? derniers.map((id) => <Autocollant key={id} id={id} taille={52} />) : <Autocollant id="etoile" taille={52} colle={false} />}
          </span>
          <span>
            <strong>Mon album</strong>
            <span class="doux">
              {etat.autocollants.length} autocollant{etat.autocollants.length > 1 ? "s" : ""}
            </span>
          </span>
        </button>
      </div>
    </main>
  );
}

/* ---------- Séance ---------- */

type Phase = { type: "jeu"; k: number } | { type: "autocollant"; k: number; id: string } | { type: "fin" };

export function SeancePetits({ profil, etat, onEnregistrer, onTerminee }: { profil: Profil; etat: EtatPetits; onEnregistrer: (e: EtatPetits) => void; onTerminee: () => void }) {
  const activites = useMemo(() => activitesDeLaSeance(profil.classe, etat), []);
  const debut = useRef(Date.now());
  const id = useRef(idHorodate());
  const [phase, setPhase] = useState<Phase>({ type: "jeu", k: 0 });
  const [gagnes, setGagnes] = useState<string[]>([]);
  const [idee, setIdee] = useState<ReturnType<typeof ideeSansEcran> | null>(null);

  // Enregistre la séance telle qu'elle est (autocollants compris) : fermer l'appli ne fait rien perdre.
  function enregistrer(faites: number, autocollants: string[], ideeId?: string) {
    const seance: Seance = { id: id.current, jour: jourLocal(new Date()), activites: faites, minutes: Math.round((Date.now() - debut.current) / 60000), ...(ideeId ? { idee: ideeId } : {}) };
    const seances = [...etat.seances.filter((s) => s.id !== id.current), seance].slice(-60);
    onEnregistrer({ ...etat, autocollants: [...etat.autocollants, ...autocollants.filter((a) => !etat.autocollants.includes(a))], seances });
  }

  function finir(faites: number, autocollants: string[]) {
    const dernierJeu = activites[Math.max(0, faites - 1)]?.jeuId;
    const i = ideeSansEcran(dernierJeu, etat.seances.map((s) => s.idee ?? ""));
    setIdee(i);
    enregistrer(faites, autocollants, i.id);
    setPhase({ type: "fin" });
    dire(PHRASES_APP.petitsFin);
  }

  if (phase.type === "fin") {
    return (
      <main class="ecran petits fin-seance" data-cycle={1}>
        <div class="bienvenue">
          <Renard taille={150} humeur="dort" />
          <h1>Le renard va dormir</h1>
          <p class="grand">Bravo {profil.prenom} ! {gagnes.length ? `${gagnes.length} autocollant${gagnes.length > 1 ? "s" : ""} pour ton album.` : ""}</p>
          {idee && (
            <section class="carte idee-sans-ecran">
              <span class="etiquette">Pour le grand qui joue avec toi : une idée sans écran</span>
              <p>{idee.texte}</p>
            </section>
          )}
          <button class="bouton principal fonce large" onClick={onTerminee}>
            Fini pour aujourd'hui
          </button>
        </div>
      </main>
    );
  }

  if (phase.type === "autocollant") {
    const suite = () => {
      const faites = phase.k + 1;
      if (faites >= activites.length || Date.now() - debut.current >= formatSeance(profil.classe).dureeMs) finir(faites, gagnes);
      else setPhase({ type: "jeu", k: faites });
    };
    return (
      <main class="ecran petits ecran-autocollant victoire" data-cycle={1}>
        <Confettis couleur="#f6c343" />
        <div class="bienvenue">
          <div class="autocollant-gagne">
            <Autocollant id={phase.id} taille={170} />
          </div>
          <h1>Un autocollant !</h1>
          <p class="grand">{nomObjet(phase.id as ObjetDessin).replace(/^./, (c) => c.toUpperCase())}, pour ton album.</p>
          <button class="bouton principal fonce large" onClick={suite}>
            Je le colle !
          </button>
        </div>
      </main>
    );
  }

  const a = activites[phase.k];
  const moteur = MOTEURS[a.jeuId];
  if (moteur?.type !== "choix") return null;
  return (
    <JeuChoix
      key={`${a.jeuId}-${phase.k}`}
      def={moteur.def}
      classe={profil.classe}
      prenom={profil.prenom}
      couleur={a.couleur}
      questions={a.questions}
      entete={{ titre: JEUX[a.jeuId]?.nom ?? moteur.def.titre, sousTitre: `Jeu ${phase.k + 1} sur ${activites.length}` }}
      onFin={() => {
        // Un autocollant à chaque jeu terminé, quel que soit le nombre de bonnes réponses.
        const prochain = prochainAutocollant({ ...etat, autocollants: [...etat.autocollants, ...gagnes] }, ORDRE_AUTOCOLLANTS) ?? ORDRE_AUTOCOLLANTS[0];
        const g = [...gagnes, prochain];
        setGagnes(g);
        enregistrer(phase.k + 1, g);
        setPhase({ type: "autocollant", k: phase.k, id: prochain });
        dire(PHRASES_APP.petitsAutocollant);
      }}
      onQuitter={() => {
        if (phase.k > 0 || gagnes.length) finir(phase.k, gagnes);
        else onTerminee();
      }}
    />
  );
}

/* ---------- Album ---------- */

export function AlbumPetits({ profil, etat, onRetour }: { profil: Profil; etat: EtatPetits; onRetour: () => void }) {
  const a = new Set(etat.autocollants);
  useEffect(() => {
    dire(PHRASES_APP.petitsAlbum);
  }, []);
  return (
    <main class="ecran petits album" data-cycle={cycleDe(profil.classe)}>
      <header class="entete-jeu entete-album">
        <button class="retour" onClick={onRetour} aria-label="Retour à l'accueil">
          <FlecheRetour />
        </button>
        <div class="entete-texte">
          <strong>L'album {profil.prenom.match(/^[aeiouyéèêh]/i) ? "d'" : "de "}{profil.prenom}</strong>
          <span>
            {a.size} autocollant{a.size > 1 ? "s" : ""} sur {ORDRE_AUTOCOLLANTS.length}
          </span>
        </div>
      </header>
      <div class="contenu album-pages">
        {PAGES_ALBUM.map((p) => (
          <section class="carte page-album" key={p.titre}>
            <h2>
              {p.titre} <span class="doux">{p.ids.filter((i) => a.has(i)).length} / {p.ids.length}</span>
            </h2>
            <ul>
              {p.ids.map((id) => (
                <li key={id} class={a.has(id) ? "colle" : ""} aria-label={a.has(id) ? nomObjet(id) : "place vide"}>
                  <Autocollant id={id} taille={64} colle={a.has(id)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}

export { seancePossible };

/* ---------- Espace parents ---------- */

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function ParentPetits({ profil, etat, onSeanceEnPlus }: { profil: Profil; etat: EtatPetits; onSeanceEnPlus: () => void }) {
  const jour = jourLocal(new Date());
  const ilYa7 = jourLocal(new Date(Date.now() - 6 * 864e5));
  const semaine = etat.seances.filter((s) => s.jour >= ilYa7);
  const minutes = semaine.reduce((n, s) => n + s.minutes, 0);
  const faiteAujourdhui = etat.seances.some((s) => s.jour === jour);
  const ideesVues = [...new Set(etat.seances.map((s) => s.idee).filter(Boolean))].slice(-3).reverse();
  return (
    <>
      <section class="carte">
        <h2>
          {semaine.length} séance{semaine.length > 1 ? "s" : ""} cette semaine{semaine.length ? `, ${minutes} minute${minutes > 1 ? "s" : ""} en tout` : ""}
        </h2>
        {semaine.length ? (
          <ul class="seances">
            {semaine
              .slice()
              .reverse()
              .map((s) => (
                <li key={s.id}>
                  <span>{s.jour === jour ? "Aujourd'hui" : JOURS[new Date(`${s.jour}T12:00`).getDay()]}</span>
                  <span class="doux">
                    {s.activites} jeu{s.activites > 1 ? "x" : ""}, {Math.max(1, s.minutes)} min
                  </span>
                </li>
              ))}
          </ul>
        ) : (
          <p class="doux">Aucune séance pour l'instant. Une séance dure {profil.classe === "PS" ? "6 minutes et 3 jeux" : "10 minutes et 5 jeux"} au plus, à faire ensemble.</p>
        )}
        <p class="doux petit">Repère : la commission sur les écrans (2024) déconseille les écrans avant 6 ans, ou au mieux un usage limité, occasionnel et accompagné. Une séance par jour suffit.</p>
        {faiteAujourdhui && etat.seanceEnPlusLe !== jour && (
          <button class="bouton secondaire" onClick={onSeanceEnPlus}>
            Autoriser une autre séance aujourd'hui
          </button>
        )}
        {etat.seanceEnPlusLe === jour && <p class="doux">Une séance de plus est autorisée aujourd'hui.</p>}
      </section>
      <section class="carte">
        <h2>
          Son album : {etat.autocollants.length} autocollant{etat.autocollants.length > 1 ? "s" : ""} sur {ORDRE_AUTOCOLLANTS.length}
        </h2>
        <div class="album-apercu grand-apercu" aria-hidden="true">
          {etat.autocollants.slice(-8).map((id) => (
            <Autocollant key={id} id={id} taille={44} />
          ))}
        </div>
      </section>
      {ideesVues.length > 0 && (
        <section class="carte">
          <h2>Les dernières idées sans écran</h2>
          <ul class="idees">
            {ideesVues.map((i) => (
              <li key={i}>{IDEES_PAR_ID[i!]}</li>
            ))}
          </ul>
        </section>
      )}
      <section class="carte">
        <h2>Ce que travaille {profil.prenom}</h2>
        <div class="objectifs-domaines">
          {reperesDe(profil.classe).map((r) => (
            <div key={r.domaine} class="objectifs-domaine">
              <h3>{r.domaine}</h3>
              <ul class="objectifs">
                {r.reperes.map((t) => (
                  <li key={t}>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p class="doux petit">Pas de ceinture ni de niveau à atteindre en petite et moyenne section : on joue, on découvre, on parle ensemble.</p>
      </section>
    </>
  );
}
