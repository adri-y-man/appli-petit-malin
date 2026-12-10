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
- Jeux jouables (`src/jeux/registre.ts`) : calcul flash, défi chrono, compte
  les objets, qui en a le plus, maisons du nombre, énigmes du renard, problèmes
  du renard, dizaines et unités, crocodile, quelle forme, collier de perles,
  tape les syllabes, jeu des syllabes, lecture flash, compose le mot.
  Chaque domaine de GS et de CP a au moins un jeu par ceinture… sauf quelques
  ceintures dont tous les jeux sont encore « bientôt » (le test de départ s'y
  arrête).
- Style des objets : « v3 » (`src/ui/objets-svg.ts`), validé.
- 65 tests (`npm test`), vérification de types (`npm run typecheck`).

## En cours : la voix du renard

- Service choisi : Google Cloud Text-to-Speech. Conseil : Chirp 3 HD pour les
  phrases, Neural2 (SSML `<phoneme>`) pour les sons isolés du CP.
- La clé est dans la variable d'environnement `GOOGLE_TTS_API_KEY` (lue par
  `scripts/generer-voix.ts`). Le site `texttospeech.googleapis.com` est autorisé
  dans l'environnement « Décharge Mentale (&vous) ».
- Prochaine étape : générer quelques phrases avec plusieurs voix françaises pour
  que le propriétaire choisisse à l'oreille, puis `npm run voix` (environ 930
  phrases ; fichiers dans `public/voix/`, liste dans `public/voix/manifest.json`).

## Suite proposée

1. La voix (ci-dessus).
2. Les jeux encore « bientôt », en priorité ceux des ceintures sans jeu jouable
   (voir le chemin du jour d'un profil GS ou CP).
3. Les autres classes (PS, MS, CE1… CM2) : programmes et jeux.
4. Site de test en ligne : décision reportée (voir `questions-ouvertes.md`).

## Habitudes de travail

- Échanges en français ; commits en français.
- Vérifier chaque changement : `npx tsc --noEmit`, `npx vitest run`, puis un
  parcours dans le navigateur (Playwright) sur un profil GS et un profil CP.
- Ne rien publier ni pousser ailleurs que sur `nouvelle-appli` sans accord.
