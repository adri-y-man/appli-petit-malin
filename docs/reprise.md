# Reprendre le travail

Page de passation pour une nouvelle session (mise à jour le 10 décembre 2026).
À lire avec `decisions.md`, `feuille-de-route.md` et `questions-ouvertes.md`.

## Où est quoi

- Dépôt GitHub : `adri-y-man/appli-petit-malin`.
- La nouvelle appli est **uniquement sur la branche `nouvelle-appli`** (branche
  orpheline, sans historique commun avec Petit Malin). Ne pas toucher à `main`,
  qui reste l'ancienne appli Petit Malin (sauvegardée aussi sur la branche
  `sauvegarde/petit-malin-v1`).
- Le dépôt `appli-calcul` n'est plus utilisé.
- Nom définitif de l'appli : pas encore choisi (piste « Malino »).

## État au 10 décembre 2026

- Socle : profils sur l'appareil, verrou parental, programmes GS et CP
  (5 ceintures par domaine + la rouge), épreuves, rythme, test de départ,
  espace parent (rythme, courbes de l'année, activité de la semaine, objectifs
  par période).
- Jeux jouables : 26 (liste dans `src/jeux/registre.ts`). Chaque ceinture de
  GS et de CP, rouge comprise, a au moins un jeu jouable.
- Test de départ adaptatif (saut d'une ceinture après un sans-faute).
- Style des objets : « v3 » (`src/ui/objets-svg.ts`), validé.
- 83 tests (`npm test`), vérification de types (`npm run typecheck`).

## En cours : la voix du renard

- Service choisi : Google Cloud Text-to-Speech. Conseil : Chirp 3 HD pour les
  phrases, Neural2 (SSML `<phoneme>`) pour les sons isolés du CP.
- La clé est dans la variable d'environnement `GOOGLE_TTS_API_KEY` (lue par
  `scripts/generer-voix.ts`). Le site `texttospeech.googleapis.com` est autorisé
  dans l'environnement « Décharge Mentale (&vous) ».
- Voix retenue : Chirp 3 HD « Leda ». Fichiers dans `public/voix/`, liste dans
  `public/voix/manifest.json`.
- **Ce qu'il reste à générer est écrit dans [voix-a-generer.md](voix-a-generer.md)**,
  mis à jour par `npm run voix:manquantes` à chaque commit qui change des phrases.
  La session voix lance `npm run voix` (il ne génère que les phrases manquantes),
  puis `npm run voix:manquantes` : la liste doit être vide.

## Suite proposée

1. La voix (ci-dessus).
2. Les jeux encore « bientôt » du catalogue (`src/data/jeux.ts`), pour varier
   l'entraînement.
3. Les autres classes (PS, MS, CE1… CM2) : programmes et jeux.
4. Site de test en ligne : décision reportée (voir `questions-ouvertes.md`).

## Ajouts du 11 décembre 2026

- Mode Petits (PS, MS), passage à l'année suivante, compte parent (fusion et
  synchronisation prêtes, serveur reporté) : voir `decisions.md`.
- CE1 : programme et jeux (voir `decisions.md`). Repères officiels à vérifier
  dès que le site du BO est accessible (`questions-ouvertes.md`).
- Formule Famille : écran d'abonnement, verrous et boutique de démonstration.
  Il reste à brancher StoreKit et Play Billing dans l'enveloppe native
  (`src/boutique/boutique.ts`).

## Habitudes de travail

- Échanges en français ; commits en français.
- Vérifier chaque changement : `npx tsc --noEmit`, `npx vitest run`, puis un
  parcours dans le navigateur (Playwright) sur un profil GS et un profil CP.
  Pour un parcours automatique, définir `window.__TEST_BOUT_EN_BOUT__ = true`
  avant le chargement : la bonne réponse des jeux à choix porte `data-bon`.
- Ne rien publier ni pousser ailleurs que sur `nouvelle-appli` sans accord.
