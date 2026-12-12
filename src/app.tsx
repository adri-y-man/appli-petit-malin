import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { CLASSES, COULEURS, cycleDe, rangCouleur, type Classe, type Couleur, type ProgrammeClasse } from "./domain/types";
import { NOMS_PERIODES, jourLocal, positionScolaire } from "./domain/calendrier";
import { avancement, ceintureDeTravail, enregistrerEssai, epreuvePrete, etatInitial, phraseRythme, resultatEpreuve, prochaineCeinture, rythmeDomaine, rythmeGlobal, type EtatProgression, type Rythme } from "./domain/progression";
import { questionVerrou, verifierVerrou } from "./domain/verrou";
import { programmeDe } from "./data/programmes";
import { JEUX } from "./data/jeux";
import { PHRASES_APP, de } from "./audio/phrases-app";
import { dire } from "./audio/voix";
import { charger, nouvelId, sauver, type Donnees, type Profil, type Saisons } from "./storage/stockage";
import { COULEUR_HEX, Cadenas, Ceinture, CeinturePliee } from "./ui/dessins";
import { FournisseurRenard, Renard } from "./ui/renard";
import { Armoire } from "./ui/Armoire";
import { Confettis } from "./ui/Confettis";
import { CarteRentree } from "./ui/CarteRentree";
import { AccueilPetits, AlbumPetits, ParentPetits, SeancePetits } from "./ui/Petits";
import { estPetit, etatPetitsVide, type EtatPetits } from "./domain/petits";
import { anneeCourante, bilanDe, classeSuivante, nouvelleAnnee } from "./domain/annee";
import { varsDomaine } from "./ui/domaines";
import { NOMS_MATIERES, decouverteDuJour, estDomaineDecouverte, parMatiere } from "./data/matieres";
import { FlecheRetour } from "./ui/CadreJeu";
import { Vignette } from "./ui/vignettes";
import { JeuCalcul } from "./ui/JeuCalcul";
import { JeuChoix } from "./ui/JeuChoix";
import { JeuTrace } from "./ui/JeuTrace";
import { TestDepart, testPossible } from "./ui/TestDepart";
import { ActiviteSemaine, CourbeAnnee } from "./ui/Courbes";
import { MOTEURS, estJouable } from "./jeux/registre";
import { MAX_PROFILS, abonnementDeTest, ceintureAccessible, seanceAccessible, type Abonnement } from "./domain/abonnement";
import { boutiqueParDefaut } from "./boutique/boutique";
import { CarteVerrouillee, EcranAbonnement, SectionAbonnement } from "./ui/Abonnement";

type Ecran = "enfant" | "verrou" | "parent" | "nouveau-profil" | "test" | "armoire" | "seance" | "album" | "abonnement";

/** Une partie en cours : entraînement dans un jeu, ou épreuve de ceinture. */
interface Partie {
  jeuId: string;
  domaineId: string;
  epreuve: boolean;
}

interface Resultat {
  domaineId: string;
  epreuve: boolean;
  gagne: boolean;
  couleur?: Couleur;
  bonnes: number;
  total: number;
  /** Juste ou faux, question par question. */
  resultats?: boolean[];
  seuil?: number;
}


/**
 * L'état d'un profil, complété : un domaine qui manque (données réparées, classe
 * changée, domaine ajouté au programme) repart de son état neuf au lieu de casser l'écran.
 */
function etatComplet(e: EtatProgression | undefined, prog: ProgrammeClasse | undefined): EtatProgression | undefined {
  if (!prog) return e;
  const neuf = etatInitial(prog);
  if (!e) return neuf;
  // « depuis » reste celui des données (absent pour les anciennes) : un chemin complété n'est pas un nouveau chemin.
  return { ...neuf, ...e, depuis: e.depuis, domaines: { ...neuf.domaines, ...e.domaines } };
}

export function App() {
  const [donnees, setDonnees] = useState<Donnees>(() => charger());
  const [ecran, setEcran] = useState<Ecran>("enfant");
  useEffect(() => void sauver(donnees), [donnees]);
  /** Où aller une fois le verrou parental ouvert (l'espace parents, ou directement la formule). */
  const [apresVerrou, setApresVerrou] = useState<Ecran>("parent");
  const [boutique] = useState(boutiqueParDefaut);
  const abonnement: Abonnement | undefined = donnees.abonnement ?? abonnementDeTest();
  const versParents = () => {
    setApresVerrou("parent");
    setEcran("verrou");
  };
  /** L'enfant touche une partie fermée : un grand ouvre le verrou, puis voit la formule. */
  const versAbonnement = () => {
    setApresVerrou("abonnement");
    setEcran("verrou");
  };

  const [partie, setPartie] = useState<Partie | null>(null);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  /** La ceinture qu'on vient de gagner, pour l'accueillir dans l'armoire. */
  const [nouvelle, setNouvelle] = useState<{ domaineId: string; couleur: Couleur } | undefined>();
  const profil = donnees.profils.find((p) => p.id === donnees.profilActif) ?? donnees.profils[0];
  const jour = jourLocal(new Date());

  // Bouton retour du navigateur (ou d'Android) : il ramène à l'accueil de l'enfant
  // au lieu de quitter l'appli ; pendant le test de départ, il ouvre la pause.
  const profond = !!partie || !!resultat || (ecran !== "enfant" && !!profil);
  const ecranCourant = useRef(ecran);
  ecranCourant.current = ecran;
  useEffect(() => {
    const etat = history.state as { profond?: boolean } | null;
    if (profond && !etat?.profond) history.pushState({ profond: true }, "");
    if (!profond && etat?.profond) history.back();
  }, [profond]);
  useEffect(() => {
    const retour = () => {
      if (ecranCourant.current === "test") {
        window.dispatchEvent(new Event("pause-test"));
        history.pushState({ profond: true }, "");
        return;
      }
      setPartie(null);
      setResultat(null);
      setEcran("enfant");
    };
    addEventListener("popstate", retour);
    return () => removeEventListener("popstate", retour);
  }, []);

  function majEtat(f: (e: EtatProgression) => EtatProgression) {
    if (!profil) return;
    const programme = programmeDe(profil.classe);
    setDonnees((d) => {
      const e = d.progression[profil.id] ?? (programme ? etatInitial(programme) : undefined);
      return e ? { ...d, progression: { ...d.progression, [profil.id]: f(e) } } : d;
    });
  }

  // Les profils créés avant le passage d'année n'ont pas d'année : on leur donne l'année en cours.
  useEffect(() => {
    if (donnees.profils.some((p) => !p.annee)) setDonnees((d) => ({ ...d, profils: d.profils.map((p) => (p.annee ? p : { ...p, annee: anneeCourante() })) }));
  }, [donnees.profils]);

  function ajouterProfil(prenom: string, classe: Classe) {
    const p: Profil = { id: nouvelId(), prenom, classe, avatar: "renard", annee: anneeCourante() };
    const prog = programmeDe(classe);
    setDonnees((d) => ({
      ...d,
      profils: [...d.profils, p],
      profilActif: p.id,
      progression: prog ? { ...d.progression, [p.id]: etatInitial(prog) } : d.progression,
    }));
    setEcran("enfant");
  }

  if (!profil || ecran === "nouveau-profil") {
    return <NouveauProfil premier={!profil} prenomsPris={donnees.profils.map((p) => p.prenom)} onValider={ajouterProfil} onAnnuler={profil ? () => setEcran("parent") : undefined} />;
  }
  if (ecran === "verrou") return <Verrou onOuvert={() => setEcran(apresVerrou)} onAnnuler={() => setEcran("enfant")} />;
  if (ecran === "abonnement") {
    return (
      <EcranAbonnement
        abonnement={abonnement}
        boutique={boutique}
        onAbonne={(a) => setDonnees((d) => ({ ...d, abonnement: a }))}
        onFermer={() => setEcran(apresVerrou === "abonnement" ? "enfant" : "parent")}
      />
    );
  }
  if (ecran === "parent") {
    return (
      <EspaceParent
        donnees={donnees}
        profil={profil}
        abonnement={abonnement}
        onAbonnement={() => setEcran("abonnement")}
        onChoisir={(id) => setDonnees((d) => ({ ...d, profilActif: id }))}
        onAjouter={() => setEcran("nouveau-profil")}
        onRenommer={(id, prenom) => setDonnees((d) => ({ ...d, profils: d.profils.map((p) => (p.id === id ? { ...p, prenom, modifieLe: Date.now() } : p)) }))}
        onSaisons={(id, saisons) => setDonnees((d) => ({ ...d, profils: d.profils.map((p) => (p.id === id ? { ...p, saisons, modifieLe: Date.now() } : p)) }))}
        onChangerClasse={(id, classe) =>
          setDonnees((d) => {
            const prog = programmeDe(classe);
            const { [id]: _ancien, ...progression } = d.progression;
            // Le bilan de l'année est gardé avant que le chemin reparte de zéro.
            const avant = d.profils.find((p) => p.id === id);
            const bilan = avant ? bilanDe(avant.classe, avant.annee ?? anneeCourante(), d.progression[id], d.petits?.[id]) : undefined;
            const bilans = bilan ? { ...d.bilans, [id]: [...(d.bilans?.[id] ?? []).filter((b) => !(b.annee === bilan.annee && b.classe === bilan.classe)), bilan] } : d.bilans;
            return {
              ...d,
              profils: d.profils.map((p) => (p.id === id ? { ...p, classe, annee: anneeCourante(), modifieLe: Date.now() } : p)),
              progression: prog ? { ...progression, [id]: etatInitial(prog) } : progression,
              ...(bilans ? { bilans } : {}),
            };
          })
        }
        onRester={(id) => setDonnees((d) => ({ ...d, profils: d.profils.map((p) => (p.id === id ? { ...p, annee: anneeCourante(), modifieLe: Date.now() } : p)) }))}
        onSupprimer={(id) => {
          setDonnees((d) => {
            const profils = d.profils.filter((p) => p.id !== id);
            const { [id]: _supprime, ...progression } = d.progression;
            return { ...d, profils, progression, profilActif: profils[0]?.id, supprimes: { ...d.supprimes, [id]: Date.now() } };
          });
          setEcran("enfant");
        }}
        onFermer={() => setEcran("enfant")}
        onSeanceEnPlus={(id) => setDonnees((d) => ({ ...d, petits: { ...d.petits, [id]: { ...(d.petits?.[id] ?? etatPetitsVide()), seanceEnPlusLe: jourLocal(new Date()) } } }))}
      />
    );
  }
  const prog = programmeDe(profil.classe);
  // Un profil dont l'état manque (données réparées) repart d'un état neuf.
  const etat = etatComplet(donnees.progression[profil.id], prog);
  // Le renard grandit avec l'enfant, et le judoka porte sa plus belle ceinture.
  const ceintureRenard = etat ? Object.values(etat.domaines).reduce<Couleur>((a, d) => (rangCouleur(d.couleur) > rangCouleur(a) ? d.couleur : a), "blanche") : "blanche";
  const envelopper = (contenu: preact.JSX.Element) => (
    <FournisseurRenard cycle={cycleDe(profil.classe)} ceinture={ceintureRenard}>
      {contenu}
    </FournisseurRenard>
  );

  // Mode Petits (PS, MS) : pas de ceintures, une séance courte et un album d'autocollants.
  if (estPetit(profil.classe)) {
    const ep = donnees.petits?.[profil.id] ?? etatPetitsVide();
    const majPetits = (e: EtatPetits) => setDonnees((d) => ({ ...d, petits: { ...d.petits, [profil.id]: e } }));
    if (ecran === "seance") return envelopper(<SeancePetits key={profil.id} profil={profil} etat={ep} onEnregistrer={majPetits} onTerminee={() => setEcran("enfant")} />);
    if (ecran === "album") return envelopper(<AlbumPetits profil={profil} etat={ep} onRetour={() => setEcran("enfant")} />);
    return envelopper(
      <AccueilPetits
        key={profil.id}
        profil={profil}
        etat={ep}
        ferme={!seanceAccessible(ep.seances.length, abonnement)}
        onSeance={() => setEcran("seance")}
        onAlbum={() => setEcran("album")}
        onParents={versParents}
        onDebloquer={versAbonnement}
      />,
    );
  }

  if (ecran === "test" && prog && etat) {
    return envelopper(
      <TestDepart
        prenom={profil.prenom}
        prog={prog}
        etat={etat}
        periode={positionScolaire(new Date()).periode}
        onTermine={(e) => {
          majEtat(() => e);
          setEcran("enfant");
        }}
        onQuitter={() => setEcran("enfant")}
      />
    );
  }

  if (resultat && prog) {
    const dom = prog.domaines.find((d) => d.id === resultat.domaineId);
    return envelopper(
      <EcranResultat r={resultat} domaine={dom?.nom ?? ""} prenom={profil.prenom} cycle={cycleDe(profil.classe)} onContinuer={() => setResultat(null)}
        onArmoire={() => {
          setNouvelle(resultat.couleur ? { domaineId: resultat.domaineId, couleur: resultat.couleur } : undefined);
          setResultat(null);
          setEcran("armoire");
        }}
      />
    );
  }

  if (partie && prog && etat) {
    const cible = partie.epreuve ? prochaineCeinture(prog, etat, partie.domaineId) : ceintureDeTravail(prog, etat, partie.domaineId);
    if (cible) {
      // Entraînement : chaque réponse compte comme essai. Épreuve : dès la première
      // réponse, l'épreuve est notée « ratée aujourd'hui » ; si l'enfant gagne, la
      // nouvelle ceinture efface cette marque. Ainsi, quitter, recharger ou fermer
      // l'appli pendant une épreuve revient à la rater.
      const onReponse = (ok: boolean) =>
        majEtat((e) => {
          if (!partie.epreuve) return enregistrerEssai(e, partie.domaineId, ok, jour);
          const d = e.domaines[partie.domaineId];
          return d && d.epreuveRateeLe !== jour ? { ...e, domaines: { ...e.domaines, [partie.domaineId]: { ...d, epreuveRateeLe: jour } } } : e;
        });
      const onFin = (bonnes: number, total: number, resultats?: boolean[]) => {
        if (partie.epreuve) {
          // Pendant une épreuve, aucun essai n'est enregistré : l'état affiché est à jour.
          const r = resultatEpreuve(prog, etat, partie.domaineId, bonnes, jour);
          majEtat((e) => resultatEpreuve(prog, e, partie.domaineId, bonnes, jour).etat);
          setResultat({ domaineId: partie.domaineId, epreuve: true, gagne: r.gagne, couleur: r.couleur, bonnes, total, resultats, seuil: cible.epreuve.seuil });
        } else {
          setResultat({ domaineId: partie.domaineId, epreuve: false, gagne: false, bonnes, total, resultats });
        }
        setPartie(null);
      };
      // Quitter une épreuve commencée compte comme une épreuve ratée (réessayer demain).
      const onQuitter = (repondues: number) => {
        if (partie.epreuve && repondues > 0) majEtat((e) => resultatEpreuve(prog, e, partie.domaineId, 0, jour).etat);
        setPartie(null);
      };
      const moteur = MOTEURS[partie.jeuId];
      if (moteur?.type === "trace" && !(partie.epreuve && cible.epreuve.type === "chrono")) {
        const ep = partie.epreuve && cible.epreuve.type === "questions" ? cible.epreuve : null;
        return envelopper(
          <JeuTrace
            key={`${partie.jeuId}-${partie.epreuve}`}
            classe={profil.classe}
            couleur={cible.couleur}
            titre={JEUX[partie.jeuId]?.nom}
            questions={ep ? ep.questions : 6}
            seuil={ep?.seuil}
            onReponse={onReponse}
            onFin={onFin}
          domaineId={partie.domaineId}
            onQuitter={onQuitter}
          />
        );
      }
      // Une épreuve chronométrée se passe toujours en calcul ; sinon, dans le jeu choisi.
      if (moteur?.type === "choix" && !(partie.epreuve && cible.epreuve.type === "chrono")) {
        const ep = partie.epreuve && cible.epreuve.type === "questions" ? cible.epreuve : null;
        return envelopper(
          <JeuChoix
            key={`${partie.jeuId}-${partie.epreuve}`}
            def={moteur.def}
            titre={JEUX[partie.jeuId]?.nom}
            classe={profil.classe}
            prenom={profil.prenom}
            saisons={profil.saisons}
            couleur={cible.couleur}
            questions={ep ? ep.questions : 10}
            seuil={ep?.seuil}
            onReponse={onReponse}
            onFin={onFin}
          domaineId={partie.domaineId}
            onQuitter={onQuitter}
          />
        );
      }
      const chronoEntrainement = !partie.epreuve && partie.jeuId === "defi-chrono" && cible.epreuve.type === "chrono" ? cible.epreuve.secondes : undefined;
      return envelopper(
        <JeuCalcul
          key={`${partie.jeuId}-${partie.epreuve}`}
          cycle={cycleDe(profil.classe)}
          classe={profil.classe}
          variante={moteur?.type === "calcul" ? moteur.variante : undefined}
          titre={JEUX[partie.jeuId]?.nom ?? ""}
          couleur={cible.couleur}
          mode={partie.epreuve ? { type: "epreuve", def: cible.epreuve } : { type: "entrainement", questions: 10, secondes: chronoEntrainement }}
          onReponse={onReponse}
          onFin={onFin}
          domaineId={partie.domaineId}
          onQuitter={onQuitter}
        />
      );
    }
  }

  if (ecran === "armoire" && prog && etat) {
    return envelopper(
      <Armoire
        prog={prog}
        etat={etat}
        classe={profil.classe}
        nouvelle={nouvelle}
        onRetour={() => {
          setNouvelle(undefined);
          setEcran("enfant");
        }}
      />
    );
  }

  return envelopper(
    <AccueilEnfant
      profil={profil}
      etat={etat}
      onParents={versParents}
      accessible={(c) => ceintureAccessible(c, abonnement)}
      onDebloquer={versAbonnement}
      onJouer={(jeuId, domaineId) => setPartie({ jeuId, domaineId, epreuve: false })}
      onEpreuve={(domaineId, jeuId) => setPartie({ jeuId, domaineId, epreuve: true })}
      onTest={() => setEcran("test")}
      onArmoire={() => setEcran("armoire")}
    />
  );
}

/** Ce que le parent peut faire, domaine par domaine : l'objectif de la prochaine ceinture. */
function conseilDomaine(prog: ProgrammeClasse, etat: EtatProgression, domaineId: string): string {
  const prochaine = prochaineCeinture(prog, etat, domaineId);
  if (!prochaine) return "Toutes les ceintures sont gagnées : il peut s'entraîner pour garder le niveau.";
  if (epreuvePrete(etat, domaineId, jourLocal(new Date()))) return `Prêt pour l'épreuve de la ceinture ${prochaine.couleur}.`;
  const t = prochaine.objectifs[0]?.texte;
  // Minuscule sur la première lettre seulement (« P2 », « CP » restent intacts).
  return `À travailler : ${t ? t[0].toLowerCase() + t.slice(1) : "la prochaine ceinture"}.`;
}

/* ---------- passage à l'année suivante ---------- */


const NOMS_CLASSES: Record<Classe, string> = { PS: "petite section", MS: "moyenne section", GS: "grande section", CP: "CP", CE1: "CE1", CE2: "CE2", CM1: "CM1", CM2: "CM2" };

/** Le résumé d'une année : ceintures atteintes, ou autocollants pour les petits. */
function ResumeAnnee({ b }: { b: NonNullable<ReturnType<typeof bilanDe>> }) {
  const prog = programmeDe(b.classe);
  return (
    <div class="resume-annee">
      {b.ceintures && prog ? (
        <ul class="rythmes">
          {prog.domaines.map((d) => (
            <li key={d.id}>
              <Ceinture couleur={b.ceintures![d.id] ?? "blanche"} largeur={32} />
              <span>{d.nom}</span>
              <span class="doux">ceinture {b.ceintures![d.id] ?? "blanche"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {b.autocollants ?? 0} autocollant{(b.autocollants ?? 0) > 1 ? "s" : ""} dans l'album, {b.seances ?? 0} séance{(b.seances ?? 0) > 1 ? "s" : ""}.
        </p>
      )}
      <p class="doux petit">{b.jours} jour{b.jours > 1 ? "s" : ""} de jeu dans l'année.</p>
    </div>
  );
}

/** À la rentrée : le bilan de l'année passée, et la classe suivante proposée au parent. */
function Rentree({ profil, donnees, onPasser, onRester }: { profil: Profil; donnees: Donnees; onPasser: (c: Classe) => void; onRester: () => void }) {
  const suivante = classeSuivante(profil.classe);
  const bilan = bilanDe(profil.classe, profil.annee ?? "", donnees.progression[profil.id], donnees.petits?.[profil.id]);
  return (
    <section class="carte rentree">
      <h2>C'est la rentrée {anneeCourante()} !</h2>
      <p>
        L'an dernier, {profil.prenom} était en {NOMS_CLASSES[profil.classe]}.{" "}
        {suivante ? `Voulez-vous passer ${profil.prenom} en ${NOMS_CLASSES[suivante]} ?` : "Bravo pour toutes ces années d'école primaire !"}
      </p>
      {bilan && <ResumeAnnee b={bilan} />}
      <div class="actions-rentree">
        {suivante && (
          <button class="bouton principal fonce" onClick={() => onPasser(suivante)}>
            Passer en {NOMS_CLASSES[suivante]}
          </button>
        )}
        <button class="bouton discret" onClick={onRester}>
          Rester en {NOMS_CLASSES[profil.classe]}
        </button>
      </div>
      <p class="doux petit">Le bilan de l'année est gardé ci-dessous, dans « Les années précédentes ». Le nouveau chemin commence par un test de départ.</p>
    </section>
  );
}

function BilansPasses({ bilans, prenom }: { bilans: NonNullable<ReturnType<typeof bilanDe>>[]; prenom: string }) {
  if (!bilans.length) return null;
  return (
    <section class="carte">
      <h2>Les années précédentes {de(prenom)}</h2>
      {[...bilans].reverse().map((b) => (
        <details key={`${b.annee}-${b.classe}`} class="bilan-passe">
          <summary>
            {b.classe} · {b.annee}
          </summary>
          <ResumeAnnee b={b} />
        </details>
      ))}
    </section>
  );
}

/* ---------- résultat d'une partie ---------- */

function EcranResultat({ r, domaine, prenom, cycle, onContinuer, onArmoire }: { r: Resultat; domaine: string; prenom: string; cycle: 1 | 2 | 3; onContinuer: () => void; onArmoire: () => void }) {
  const bonnes = `${r.bonnes} bonne${r.bonnes > 1 ? "s" : ""} réponse${r.bonnes > 1 ? "s" : ""}`;
  const victoire = r.epreuve && r.gagne && r.couleur;
  // Loin du seuil, « Presque ! » sonnerait faux.
  const loin = r.epreuve && !r.gagne && r.bonnes < (r.seuil ?? 8) / 2;
  const titre = victoire ? `Ceinture ${r.couleur} !` : r.epreuve ? (loin ? "On s'entraîne encore !" : "Presque !") : r.bonnes >= r.total * 0.8 ? "Super série !" : "Série terminée";
  useEffect(() => {
    dire(r.epreuve ? (victoire ? PHRASES_APP.epreuveGagnee(r.couleur!) : loin ? PHRASES_APP.epreuveLoin : PHRASES_APP.epreuveRatee) : PHRASES_APP.serieFinie);
  }, []);
  return (
    <main class={`ecran resultat ${victoire ? "victoire" : ""}`} data-cycle={cycle} style={victoire ? { "--ceinture": COULEUR_HEX[r.couleur!] } : undefined}>
      {victoire && <Confettis couleur={COULEUR_HEX[r.couleur!]} />}
      <div class="bienvenue">
        <div class="carte carte-resultat">
          {victoire ? (
            <div class="remise">
              {/* Une seule ceinture : celle que le renard reçoit, nouée à sa taille (animée en CSS). */}
              <Renard taille={170} humeur="content" ceinture={r.couleur} ceintureNouee />
            </div>
          ) : (
            <Renard taille={120} humeur={r.epreuve ? "dort" : r.bonnes >= r.total * 0.8 ? "content" : "encourage"} />
          )}
          <h1>{insecable(titre)}</h1>
          {r.resultats && r.resultats.length <= 12 && (
            <span class="points grands" role="img" aria-label={bonnes}>
              {r.resultats.map((ok, k) => (
                <span key={k} class={`point fait ${ok ? "juste" : "rate"}`} />
              ))}
            </span>
          )}
          <p class="grand">
            {victoire
              ? `Bravo ${prenom}, tu as gagné la ceinture ${r.couleur} en ${domaine.toLowerCase()} avec ${bonnes}.`
              : r.epreuve
                ? `${r.bonnes > 0 && !loin ? `${bonnes}. ` : ""}Entraîne-toi encore un peu : tu pourras réessayer demain.`
                : `${bonnes} sur ${r.total}.`}
          </p>
          {victoire ? (
            <>
              <button class="bouton principal fonce large bouton-armoire" onClick={onArmoire}>
                <CeinturePliee couleur={r.couleur!} largeur={40} />
                Ranger dans mon armoire
              </button>
              <button class="bouton discret" onClick={onContinuer}>
                Continuer
              </button>
            </>
          ) : (
            <button class="bouton principal fonce large" onClick={onContinuer}>
              Continuer
            </button>
          )}
        </div>
      </div>
    </main>
  );
}


/* ---------- création d'un profil ---------- */

function NouveauProfil({ premier, prenomsPris = [], onValider, onAnnuler }: { premier: boolean; prenomsPris?: string[]; onValider: (p: string, c: Classe) => void; onAnnuler?: () => void }) {
  const [prenom, setPrenom] = useState("");
  const [classe, setClasse] = useState<Classe>("GS");
  const double = prenomsPris.some((p) => p.toLocaleLowerCase("fr") === prenom.trim().toLocaleLowerCase("fr"));
  const ok = prenom.trim().length > 0 && !double;
  return (
    <main class="ecran" data-cycle="2">
      <div class="bienvenue">
        <Renard taille={120} cycle={cycleDe(classe)} />
        <h1>{premier ? "Bienvenue !" : "Un nouvel enfant"}</h1>
        <p class="doux">{premier ? "Créons le profil de votre enfant. Il reste sur cet appareil : pas de compte, pas d'e-mail." : "Ajoutez un profil pour un autre enfant."}</p>
        <form
          class="carte formulaire"
          onSubmit={(e) => {
            e.preventDefault();
            if (ok) onValider(prenom.trim(), classe);
          }}
        >
          <label for="prenom">Prénom de l'enfant</label>
          <input id="prenom" value={prenom} maxLength={20} autoComplete="off" aria-describedby={double ? "prenom-double" : undefined} onInput={(e) => setPrenom((e.target as HTMLInputElement).value)} />
          {double && (
            <p id="prenom-double" class="erreur">
              Ce prénom existe déjà. Ajoutez une initiale pour les distinguer (par exemple « {prenom.trim()} B. »).
            </p>
          )}
          <span class="etiquette">Sa classe</span>
          <div class="choix-classes" role="group" aria-label="Classe">
            {CLASSES.map((c) => (
              <button type="button" key={c} class={`puce ${programmeDe(c) ? "" : "bientot"}`} aria-pressed={c === classe} onClick={() => setClasse(c)}>
                {c}
                {!programmeDe(c) && <small>bientôt</small>}
              </button>
            ))}
          </div>
          <button class="bouton principal" type="submit" disabled={!ok}>
            C'est parti
          </button>
          {onAnnuler && (
            <button class="bouton discret" type="button" onClick={onAnnuler}>
              Annuler
            </button>
          )}
        </form>
      </div>
    </main>
  );
}

/* ---------- accueil de l'enfant ---------- */

const MOTS_CYCLE = { 1: "Coucou", 2: "Salut", 3: "" } as const;

interface ActionsJeu {
  onJouer: (jeuId: string, domaineId: string) => void;
  onEpreuve: (domaineId: string, jeuId: string) => void;
  onTest: () => void;
  onArmoire: () => void;
  /** La ceinture est-elle ouverte (la jaune toujours, les autres avec la formule Famille) ? */
  accessible: (c?: Couleur) => boolean;
  onDebloquer: () => void;
}

function AccueilEnfant({ profil, etat, onParents, ...actions }: { profil: Profil; etat?: EtatProgression; onParents: () => void } & ActionsJeu) {
  const cycle = cycleDe(profil.classe);
  const prog = programmeDe(profil.classe);
  const pos = positionScolaire(new Date());
  const jour = jourLocal(new Date());
  return (
    <main class="ecran" data-cycle={cycle}>
      <header class="entete">
        <div class="pastille">
          <Renard taille={cycle === 1 ? 52 : 40} />
        </div>
        <div class="entete-texte">
          <h1>{MOTS_CYCLE[cycle] ? insecable(`${MOTS_CYCLE[cycle]} ${profil.prenom} !`) : profil.prenom}</h1>
          <span>
            {profil.classe} · période {pos.periode}
          </span>
        </div>
        <button class="bouton-parents" onClick={onParents} aria-label="Espace parents, protégé">
          <Cadenas />
        </button>
      </header>
      {nouvelleAnnee(profil.annee) && <CarteRentree onParents={onParents} />}
      {prog && etat ? <Ceintures prog={prog} etat={etat} jour={jour} {...actions} /> : <BientotDisponible classe={profil.classe} />}
    </main>
  );
}

/**
 * Le jeu de l'épreuve : un jeu à choix ou de calcul de préférence ; le tracé au
 * doigt dépend trop de l'écran pour décider d'une ceinture.
 */
function jeuPourEpreuve(jeux: string[]): string | undefined {
  return jeux.find((j) => estJouable(j) && MOTEURS[j]?.type !== "trace") ?? jeuJouable(jeux);
}

/** Le premier jeu jouable d'une ceinture, s'il y en a un. */
function jeuJouable(jeux: string[]): string | undefined {
  return jeux.find((j) => estJouable(j));
}

function Ceintures({ prog, etat, jour, onJouer, onEpreuve, onTest, onArmoire, accessible, onDebloquer }: { prog: ProgrammeClasse; etat: EtatProgression; jour: string } & ActionsJeu) {
  const [tous, setTous] = useState(false);
  // Une épreuve n'est proposée que si un jeu de la ceinture est jouable.
  const pret = prog.domaines
    .map((d) => ({ d, c: prochaineCeinture(prog, etat, d.id) }))
    .find(({ d, c }) => c && jeuJouable(c.jeux) && epreuvePrete(etat, d.id, jour));
  // Sans la formule Famille, seule la ceinture jaune s'ouvre : les domaines plus avancés sont fermés.
  const ferme = (domaineId: string) => !accessible(ceintureDeTravail(prog, etat, domaineId)?.couleur);
  const epreuveFermee = !!pret?.c && !accessible(pret.c.couleur);
  const domainesFermes = prog.domaines.filter((d) => ferme(d.id));
  const jeuxDuJour = useMemo(() => {
    // Tous les jeux jouables des ceintures en cours, un domaine après l'autre
    // (premier jeu de chaque domaine, puis le deuxième…) ; un jeu « bientôt »
    // seulement pour un domaine qui n'a encore rien de jouable.
    const parDomaine = prog.domaines.map((d) => {
      // Toutes les ceintures gagnées : on révise la dernière.
      const c = ceintureDeTravail(prog, etat, d.id);
      const jeux = c ? c.jeux.filter(estJouable) : [];
      return { d, jeux: jeux.length ? jeux : c ? c.jeux.slice(0, 1) : [] };
    });
    // Français et maths tous les jours ; une seule matière découverte (anglais, sciences…)
    // par jour, à tour de rôle. Les autres restent dans « Voir tous les jeux ».
    const duJour = decouverteDuJour(prog, jour);
    const duJourOuPrincipal = ({ d }: { d: { id: string } }) => !estDomaineDecouverte(d.id) || d.id === duJour;
    const liste: Array<{ jeuId: string; domaineId: string }> = [];
    for (const groupe of [parDomaine.filter(duJourOuPrincipal), parDomaine.filter((x) => !duJourOuPrincipal(x))])
      for (let rang = 0; rang < 6; rang++)
        for (const { d, jeux } of groupe) {
          const id = jeux[rang];
          if (id && !liste.some((x) => x.jeuId === id)) liste.push({ jeuId: id, domaineId: d.id });
        }
    // Après une épreuve ratée, les jeux de ce domaine passent en tête : c'est l'entraînement promis.
    const rate = (id: string) => (etat.domaines[id]?.epreuveRateeLe === jour ? 1 : 0);
    return liste.sort((a, b) => Number(estJouable(b.jeuId)) - Number(estJouable(a.jeuId)) || rate(b.domaineId) - rate(a.domaineId));
  }, [prog, etat, jour]);
  // Les jeux ouverts d'abord, les jeux fermés ensuite (on les montre : l'enfant voit ce qui l'attend).
  const jeuxTries = useMemo(() => [...jeuxDuJour].sort((a, b) => Number(ferme(a.domaineId)) - Number(ferme(b.domaineId))), [jeuxDuJour, accessible]);
  const proposeTest = !etat.place && testPossible(prog);
  // Au CP et après, les ceintures sont rangées par matière (Français, Mathématiques…) ;
  // une matière d'un seul domaine (l'anglais, les sciences) porte directement son nom.
  const matieres = parMatiere(prog);
  const ligneCeinture = (d: ProgrammeClasse["domaines"][number], nom: string) => {
    const actuelle = etat.domaines[d.id]?.couleur ?? "blanche";
    const prochaine = prochaineCeinture(prog, etat, d.id);
    const pct = avancement(etat, d.id, jour);
    const pretIci = !!prochaine && epreuvePrete(etat, d.id, jour);
    const demain = etat.domaines[d.id]?.epreuveRateeLe === jour;
    return (
      <li key={d.id} style={varsDomaine(d.id)}>
        <Ceinture couleur={actuelle} />
        <div class="ceinture-texte">
          <span class="ceinture-nom">
            {nom}
            {pretIci && <span class="etat-ceinture pret">Prêt !</span>}
            {demain && <span class="etat-ceinture demain">Demain</span>}
          </span>
          <div class="barre-ligne">
            <div class="barre" role="progressbar" aria-valuenow={prochaine ? pct : 100} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${prochaine ? pct : 100}%` }} />
            </div>
            {prochaine && <Ceinture couleur={prochaine.couleur} largeur={36} estompee={pct < 100} />}
          </div>
          <span class="doux petit">{prochaine ? (prochaine.couleur === "rouge" ? "Défi : vers la ceinture rouge" : `Vers la ceinture ${prochaine.couleur}`) : `Ceinture ${actuelle} !`}</span>
        </div>
      </li>
    );
  };
  const toutGagne = prog.domaines.every((d) => !prochaineCeinture(prog, etat, d.id));
  // La plus belle ceinture de l'enfant, pour le bouton de l'armoire.
  const meilleure = prog.domaines.map((d) => etat.domaines[d.id]?.couleur ?? "blanche").reduce<Couleur>((a, c) => (rangCouleur(c) > rangCouleur(a) ? c : a), "blanche");
  useEffect(() => {
    if (proposeTest) dire(PHRASES_APP.testPropose);
    else if (pret) dire(PHRASES_APP.defiPret);
    else if (toutGagne) dire(PHRASES_APP.toutGagne);
  }, []);
  return (
    <div class="contenu">
      {toutGagne && (
        <div class="carte defi defi-ligne">
          <span class="ceinture-pastille grande">
            <Ceinture couleur="rouge" largeur={52} />
          </span>
          <span class="defi-texte">
            <strong>Toutes les ceintures !</strong>
            <span>Tu peux continuer à t'entraîner pour rester un champion.</span>
          </span>
        </div>
      )}
      {proposeTest ? (
        <button class="carte defi" onClick={onTest}>
          <Renard taille={56} />
          <span class="defi-texte">
            <strong>Le test de départ</strong>
            <span>Montre au renard ce que tu sais déjà faire</span>
          </span>
          <span class="defi-go" aria-hidden="true"><Jouer /></span>
        </button>
      ) : pret && pret.c && epreuveFermee ? (
        <CarteVerrouillee titre={`L'épreuve de la ceinture ${pret.c.couleur} t'attend`} texte="Demande à un grand de l'ouvrir pour toi" onDemander={onDebloquer} />
      ) : pret && pret.c ? (
        <button class="carte defi" onClick={() => onEpreuve(pret.d.id, jeuPourEpreuve(pret.c!.jeux)!)}>
          <span class="ceinture-pastille grande">
            <Ceinture couleur={pret.c.couleur} largeur={52} />
          </span>
          <span class="defi-texte">
            <strong>{pret.c.couleur === "rouge" ? "Défi de champion !" : "C'est l'heure de l'épreuve !"}</strong>
            <span>
              {pret.c.couleur === "rouge" ? "La ceinture rouge, au-delà de la noire" : `Passe l'épreuve de la ceinture ${pret.c.couleur}`} : {pret.d.nom.toLowerCase()}
            </span>
          </span>
          <span class="defi-go" aria-hidden="true"><Jouer /></span>
        </button>
      ) : (
        !proposeTest &&
        domainesFermes.length > 0 &&
        domainesFermes.length === prog.domaines.length && (
          <CarteVerrouillee titre="La suite du chemin t'attend" texte="Tu as gagné ta ceinture jaune ! Demande à un grand d'ouvrir la suite" onDemander={onDebloquer} />
        )
      )}
      <section class="carte">
        <h2>Le chemin du jour</h2>
        <div class="tuiles">
          {(tous ? jeuxTries : jeuxTries.slice(0, 6)).map(({ jeuId, domaineId }) =>
            estJouable(jeuId) && ferme(domaineId) ? (
              <button class="tuile jouable fermee" key={jeuId} onClick={onDebloquer} style={varsDomaine(domaineId)} aria-label={`${JEUX[jeuId]?.nom ?? jeuId}, fermé : demande à un grand`}>
                <Vignette jeuId={jeuId} />
                <span class="tuile-nom">{insecable(JEUX[jeuId]?.nom ?? jeuId)}</span>
                <span class="badge ferme">
                  <Cadenas />
                </span>
              </button>
            ) : estJouable(jeuId) ? (
              <button class="tuile jouable" key={jeuId} onClick={() => onJouer(jeuId, domaineId)} style={varsDomaine(domaineId)}>
                <Vignette jeuId={jeuId} />
                <span class="tuile-nom">{insecable(JEUX[jeuId]?.nom ?? jeuId)}</span>
                <span class="badge go">Jouer</span>
              </button>
            ) : (
              <div class="tuile" key={jeuId} style={varsDomaine(domaineId)}>
                <span class="tuile-nom">{insecable(JEUX[jeuId]?.nom ?? jeuId)}</span>
                <span class="badge">bientôt</span>
              </div>
            ),
          )}
        </div>
        {jeuxDuJour.length > 6 && (
          <button class="bouton discret" onClick={() => setTous(!tous)} aria-expanded={tous}>
            {tous ? "Moins de jeux" : `Voir tous les jeux (${jeuxDuJour.length})`}
          </button>
        )}
      </section>
      {/* Avant le test de départ, des barres vides et des ceintures blanches n'apprennent rien à l'enfant. */}
      {!proposeTest && (
        <section class="carte">
          <div class="titre-section">
            <h2>Mes ceintures</h2>
            <button class="bouton-armoire-accueil" onClick={onArmoire}>
              <CeinturePliee couleur={meilleure} largeur={34} />
              Mon armoire
            </button>
          </div>
          {matieres.length ? (
            matieres.map(({ matiere, domaines }) => (
              <div class="matiere" key={matiere}>
                {domaines.length > 1 && <h3 class="matiere-nom">{NOMS_MATIERES[matiere]}</h3>}
                <ul class="ceintures">{domaines.map((d) => ligneCeinture(d, domaines.length > 1 ? d.nom : NOMS_MATIERES[matiere]))}</ul>
              </div>
            ))
          ) : (
            <ul class="ceintures">{prog.domaines.map((d) => ligneCeinture(d, d.nom))}</ul>
          )}
        </section>
      )}
    </div>
  );
}

function BientotDisponible({ classe }: { classe: Classe }) {
  return (
    <div class="contenu">
      <section class="carte">
        {classe === "PS" || classe === "MS" ? (
          <>
            <h2>Le coin des {classe === "PS" ? "petits" : "moyens"} arrive bientôt</h2>
            <p class="doux">En petite et moyenne section, pas de ceintures : un album d'autocollants à remplir en jouant. Il arrivera avec une prochaine version.</p>
          </>
        ) : (
          <>
            <h2>Les ceintures de {classe} arrivent bientôt</h2>
            <p class="doux">Pour l'instant, les ceintures existent en grande section et au CP. Les autres classes arriveront avec les prochaines versions.</p>
          </>
        )}
      </section>
    </div>
  );
}

/** Espace insécable avant « ? », « ! », « : » (typographie française). */
function insecable(t: string): string {
  return t.replace(/ ([?!:;])/g, "\u00a0$1");
}

function Jouer() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22">
      <path d="M8 5 L19 12 L8 19 Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  );
}

/* ---------- renommer ou supprimer un profil ---------- */

function GererProfil({
  profil,
  prenomsPris,
  onRenommer,
  onSaisons,
  onChangerClasse,
  onSupprimer,
}: {
  profil: Profil;
  prenomsPris: string[];
  onRenommer: (id: string, p: string) => void;
  onSaisons: (id: string, s: Saisons) => void;
  onChangerClasse: (id: string, c: Classe) => void;
  onSupprimer: (id: string) => void;
}) {
  const [prenom, setPrenom] = useState(profil.prenom);
  const [confirmer, setConfirmer] = useState(false);
  const [classe, setClasse] = useState<Classe>(profil.classe);
  const double = prenomsPris.some((p) => p.toLocaleLowerCase("fr") === prenom.trim().toLocaleLowerCase("fr"));
  const change = prenom.trim() && prenom.trim() !== profil.prenom && !double;
  return (
    <details class="gerer-profil">
      <summary>Modifier le profil {de(profil.prenom)}</summary>
      <form
        class="ligne-formulaire"
        onSubmit={(e) => {
          e.preventDefault();
          if (change) onRenommer(profil.id, prenom.trim());
        }}
      >
        <label for="renommer">Prénom</label>
        <input id="renommer" value={prenom} maxLength={20} autoComplete="off" onInput={(e) => setPrenom((e.target as HTMLInputElement).value)} />
        <button class="bouton" type="submit" disabled={!change}>
          Renommer
        </button>
      </form>
      {double && <p class="erreur">Un autre profil porte déjà ce prénom.</p>}
      <div class="changer-classe">
        <span class="etiquette">Classe</span>
        <div class="choix-classes" role="group" aria-label="Classe">
          {CLASSES.map((c) => (
            <button type="button" key={c} class="puce" aria-pressed={c === classe} onClick={() => setClasse(c)}>
              {c}
            </button>
          ))}
        </div>
        {classe !== profil.classe && !confirmer && (
          <div class="confirmation">
            <p>
              Passer {profil.prenom} en {classe} ? <strong>Ses ceintures de {profil.classe} seront effacées</strong>, et le test de départ lui sera proposé en {classe}.
            </p>
            <button class="bouton danger" onClick={() => onChangerClasse(profil.id, classe)}>
              Passer en {classe}
            </button>
            <button class="bouton discret" onClick={() => setClasse(profil.classe)}>
              Annuler
            </button>
          </div>
        )}
      </div>
      <div class="changer-classe">
        <span class="etiquette">Saisons de son lieu de vie</span>
        <div class="choix-classes" role="group" aria-label="Saisons de son lieu de vie">
          <button type="button" class="puce" aria-pressed={(profil.saisons ?? "quatre") === "quatre"} onClick={() => onSaisons(profil.id, "quatre")}>
            Quatre saisons
          </button>
          <button type="button" class="puce" aria-pressed={profil.saisons === "tropicales"} onClick={() => onSaisons(profil.id, "tropicales")}>
            Saison sèche et saison des pluies
          </button>
        </div>
        <p class="doux petit">Les quatre saisons pour la métropole et Saint-Pierre-et-Miquelon ; la saison sèche et la saison des pluies pour les Antilles, la Guyane, La Réunion, Mayotte et le Pacifique.</p>
      </div>
      {confirmer ? (
        <div class="confirmation">
          <p>Tout le chemin {de(profil.prenom)} sera effacé de cet appareil.</p>
          <button class="bouton danger" onClick={() => onSupprimer(profil.id)}>
            Supprimer définitivement
          </button>
          <button class="bouton discret" onClick={() => setConfirmer(false)}>
            Annuler
          </button>
        </div>
      ) : (
        <button class="bouton discret danger-texte" onClick={() => setConfirmer(true)}>
          Supprimer ce profil
        </button>
      )}
    </details>
  );
}

/* ---------- verrou parental ---------- */

function Verrou({ onOuvert, onAnnuler }: { onOuvert: () => void; onAnnuler: () => void }) {
  const [q, setQ] = useState(() => questionVerrou());
  const [saisie, setSaisie] = useState("");
  const [erreur, setErreur] = useState(false);
  return (
    <main class="ecran parent">
      <form
        class="carte formulaire verrou"
        onSubmit={(e) => {
          e.preventDefault();
          if (verifierVerrou(q, saisie)) onOuvert();
          else {
            setErreur(true);
            setSaisie("");
            setQ(questionVerrou());
          }
        }}
      >
        <span class="verrou-icone" aria-hidden="true">
          <Cadenas />
        </span>
        <h1>Espace parents</h1>
        <label for="verrou">{q.texte}</label>
        <input id="verrou" inputMode="numeric" value={saisie} autoComplete="off" onInput={(e) => setSaisie((e.target as HTMLInputElement).value)} />
        {erreur && <p class="erreur">Ce n'est pas la bonne réponse. Voici une autre question.</p>}
        <button class="bouton principal" type="submit">
          Ouvrir
        </button>
        <button class="bouton discret" type="button" onClick={onAnnuler}>
          Retour
        </button>
      </form>
    </main>
  );
}

/* ---------- espace parent ---------- */

const CLASSE_RYTHME: Record<Rythme, string> = { "en avance": "avance", "dans le rythme": "ok", "à renforcer": "attention" };

function EspaceParent({
  donnees,
  profil,
  onChoisir,
  onAjouter,
  onRenommer,
  onSaisons,
  onChangerClasse,
  onSupprimer,
  onFermer,
  onSeanceEnPlus,
  onRester,
  abonnement,
  onAbonnement,
}: {
  abonnement?: Abonnement;
  onAbonnement: () => void;
  onSeanceEnPlus: (id: string) => void;
  onRester: (id: string) => void;
  donnees: Donnees;
  profil: Profil;
  onChoisir: (id: string) => void;
  onAjouter: () => void;
  onRenommer: (id: string, prenom: string) => void;
  onSaisons: (id: string, s: Saisons) => void;
  onChangerClasse: (id: string, classe: Classe) => void;
  onSupprimer: (id: string) => void;
  onFermer: () => void;
}) {
  const prog = programmeDe(profil.classe);
  // Un profil dont l'état manque (données réparées) repart d'un état neuf.
  const etat = etatComplet(donnees.progression[profil.id], prog);
  const pos = positionScolaire(new Date());
  return (
    <main class="ecran parent">
      <header class="entete-parent">
        <button class="retour" onClick={onFermer} aria-label="Retour à l'accueil de l'enfant">
          <FlecheRetour />
        </button>
        <div>
          <h1>Le chemin {de(profil.prenom)}</h1>
          <span class="doux">
            {profil.classe} · année {pos.annee}
          </span>
        </div>
      </header>
      <div class="contenu">
        {nouvelleAnnee(profil.annee) && <Rentree profil={profil} donnees={donnees} onPasser={(c) => onChangerClasse(profil.id, c)} onRester={() => onRester(profil.id)} />}
        <section class="carte">
          <h2>Profils</h2>
          <div class="choix-classes">
            {donnees.profils.map((p) => (
              <button key={p.id} class="puce" aria-pressed={p.id === profil.id} onClick={() => onChoisir(p.id)}>
                {p.prenom} · {p.classe}
              </button>
            ))}
            {donnees.profils.length < MAX_PROFILS && (
              <button class="puce" onClick={onAjouter}>
                + Ajouter
              </button>
            )}
          </div>
          {donnees.profils.length >= MAX_PROFILS && <p class="doux petit">{MAX_PROFILS} profils au plus par famille.</p>}
          <GererProfil key={profil.id} profil={profil} prenomsPris={donnees.profils.filter((p) => p.id !== profil.id).map((p) => p.prenom)} onRenommer={onRenommer} onSaisons={onSaisons} onChangerClasse={onChangerClasse} onSupprimer={onSupprimer} />
        </section>
        {prog && etat ? (
          <>
            <section class="carte">
              {etat.place ? (
                <>
                  <h2>{phraseRythme(profil.prenom, rythmeGlobal(prog, etat, pos.periode))}</h2>
                  {prog.domaines.some((d) => etat.domaines[d.id]?.estime) && (
                    <p class="doux petit">« Pas encore mesuré » : les jeux de ce domaine arrivent bientôt. En attendant, le chemin part du niveau attendu à cette période.</p>
                  )}
                  <ul class="rythmes">
                    {prog.domaines.map((d) => {
                      const r = rythmeDomaine(etat, d.id, pos.periode);
                      return (
                        <li key={d.id}>
                          <Ceinture couleur={etat.domaines[d.id]?.couleur ?? "blanche"} largeur={36} />
                          <span class="rythme-nom">
                            {d.nom}
                            <small class="conseil">{conseilDomaine(prog, etat, d.id)}</small>
                          </span>
                          {etat.domaines[d.id]?.estime ? (
                            <span class="pilule neutre">pas encore mesuré</span>
                          ) : estDomaineDecouverte(d.id) ? (
                            <span class="pilule neutre">à son rythme</span>
                          ) : (
                            <span class={`pilule ${etat.domaines[d.id]?.couleur === "rouge" ? "rouge" : CLASSE_RYTHME[r]}`}>{etat.domaines[d.id]?.couleur === "rouge" ? "au-delà du programme" : r}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <>
                  <h2>Prochaine étape : le test de départ</h2>
                  <p class="doux">
                    Quelques minutes de jeu placeront {profil.prenom} au bon endroit du chemin. Le test se lance depuis l'accueil de l'enfant. En attendant, aucun retard n'est compté.
                  </p>
                </>
              )}
            </section>
            {etat.place && (
              <section class="carte">
                <h2>Son année</h2>
                <ActiviteSemaine activite={etat.activite ?? {}} jour={jourLocal(new Date())} />
                <div class="courbes">
                  {prog.domaines
                    .filter((d) => !etat.domaines[d.id]?.estime)
                    .map((d) => (
                      <div key={d.id} style={varsDomaine(d.id)}>
                        <CourbeAnnee domaine={etat.domaines[d.id]} nom={d.nom} jour={jourLocal(new Date())} />
                      </div>
                    ))}
                </div>
                <p class="doux petit">En pointillés, le chemin attendu : une ceinture par période. En trait plein, les ceintures {de(profil.prenom)}.</p>
              </section>
            )}
            <section class="carte">
              <h2>Les 5 périodes</h2>
              <ol class="periodes">
                {([1, 2, 3, 4, 5] as const).map((p) => (
                  <li key={p} class={p === pos.periode ? "en-cours" : ""}>
                    <div class="periode-titre">
                      <strong>Période {p}</strong> <span class="doux">{NOMS_PERIODES[p]}</span>
                      {p === pos.periode && <span class="pilule">en cours</span>}
                    </div>
                    {p === pos.periode && (
                      <div class="objectifs-domaines">
                        {prog.domaines.map((d) => (
                          <div key={d.id} class="objectifs-domaine" style={varsDomaine(d.id)}>
                            <h3>{d.nom}</h3>
                            <ul class="objectifs">
                              {d.ceintures[p - 1].objectifs.map((o) => (
                                <li key={o.texte}>
                                  <span>{o.texte}</span>
                                  {o.officiel && (
                                    <span class="officiel" title="Repère officiel du programme">
                                      ★ officiel
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
              <p class="doux petit">{prog.source}</p>
            </section>
          </>
        ) : estPetit(profil.classe) ? (
          <ParentPetits profil={profil} etat={donnees.petits?.[profil.id] ?? etatPetitsVide()} onSeanceEnPlus={() => onSeanceEnPlus(profil.id)} />
        ) : (
          <section class="carte">
            <p class="doux">Le chemin de l'année sera disponible pour la classe de {profil.classe} dans une prochaine version.</p>
          </section>
        )}
        <BilansPasses bilans={donnees.bilans?.[profil.id] ?? []} prenom={profil.prenom} />
        <SectionAbonnement abonnement={abonnement} onVoir={onAbonnement} />
        {prog && <p class="doux petit centre">Ceintures de l'année : {COULEURS.join(", ")}. Et la rouge, en bonus, pour aller plus loin.</p>}
      </div>
    </main>
  );
}
