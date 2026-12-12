# Décisions déjà prises

## Produit

- **Cible : de la PS au CM2.** Le collège et le lycée seraient un autre produit.
- **Lancement par la GS et le CP**, promesse « apprendre à lire et à compter ».
  Les autres classes restent jouables en accès libre, sans ceintures, en attendant
  leur vague.
- **Une appli, un univers, trois âges visuels** : le renard compagnon (cycle 1),
  guide (cycle 2) puis coach (cycle 3). L'âge visuel suit la classe, le parent
  peut le changer.
- **Les étoiles ne servent plus à monter de niveau.** Dans un jeu, retour immédiat
  seulement ; la difficulté s'ajuste dans la ceinture visée.
- **Nom : à trouver plus tard.** Piste principale : « Malino ». « Maître Renard »
  est écarté comme marque (jeu de société, magasin de jouets et marque de vêtements
  existants, et l'œuvre de Roald Dahl).

## Ceintures et chemin

- **5 périodes** par année, calées sur le calendrier scolaire.
- **Une ceinture par domaine et par période** : jaune, orange, verte, bleue, noire.
  La blanche est donnée au test de rentrée.
- **Domaines** :
  - GS : Nombres, Sons et lettres, Formes et motifs (15 ceintures) ;
  - CP : Lecture, Écriture, Calcul mental, Nombres et problèmes ;
  - CE1, CE2 : Lecture, Langue, Calcul mental, Nombres et problèmes ;
  - CM1, CM2 : Lecture, Langue, Nombres et calcul, Problèmes et géométrie.
- **Épreuve** : 8 questions, 7 bonnes réponses pour réussir. Sans chrono en
  maternelle ; chronométrée pour le calcul du CP au CE2, selon les tests de fluence
  du programme ; sans chrono au cycle 3 (le programme veut un entraînement « détaché
  de toute pression évaluative »). En cas d'échec, l'enfant réessaie le lendemain.
- **Diplômes** : « Prêt pour le CP » (3 ceintures noires de GS),
  « Prêt pour la 6e » (4 ceintures noires de CM2).
- **Repères officiels** : ceux que le programme date ou chiffre sont distingués de
  nos propositions (paliers intermédiaires, contenu des ceintures).

## Petite et moyenne section (mode Petits)

- Pas de ceinture ni d'épreuve : un **album d'autocollants**.
- **Séances de 10 minutes**, avec un adulte, arrêt automatique (le renard va dormir).
- **Une activité sans écran** proposée à l'adulte à chaque séance.
- Tout est dit à l'oral. Repère : la commission sur les écrans (2024) déconseille
  les écrans avant 6 ans, ou au mieux un usage limité, occasionnel et accompagné.

## Socle technique

- **Voix du renard : synthèse vocale pré-générée**, stockée dans l'appli (qualité
  stable, fonctionne sans connexion). Les sons isolés ([p], [ch]…) et les syllabes
  sont écoutés et corrigés un par un.
- **Ordre des sons au CP** : voir [data/progression-sons-cp.json](../data/progression-sons-cp.json).
  Les jeux de lecture n'utilisent que des mots faits de sons déjà étudiés, plus les
  mots outils déjà vus. Le choix de la méthode de l'école viendra en vague 2.
- **Accès ouvert au lancement**, sans login :
  - profils enfants (prénom, classe, avatar) stockés sur l'appareil ;
  - verrou parental (question qu'un enfant ne sait pas résoudre) avant l'espace
    parent, les achats et les liens externes ;
  - abonnement géré par le compte Apple ou Google, avec « Restaurer mes achats ».
- **Compte parent facultatif en vague 2** : connexion par e-mail sans mot de passe
  ou avec Apple, synchronisation, bilans par e-mail. Serveur hébergé en Europe,
  suppression du compte dans l'appli. L'enfant n'a jamais de compte ; ni nom de
  famille ni date de naissance collectés.
- **Soustraction posée** : réglage parent « en cassant une dizaine » ou « avec les
  retenues », selon la méthode de l'école (du CE1 au CM2).
- **Tables de multiplication** : ordre 2-5-10, puis 3-4, puis 6 à 9.

## Test de départ (10 décembre 2026)

- Proposé à l'enfant sur son accueil tant qu'il n'est pas placé ; il peut le
  repousser (« Plus tard »).
- Dans chaque domaine où un jeu est jouable, l'enfant monte ceinture par
  ceinture : 4 questions au niveau de la ceinture, 3 bonnes pour la valider.
  Le test s'arrête au premier palier non validé.
- Aucune bonne ou mauvaise réponse n'est montrée pendant le test (« C'est noté »).
- Les domaines sans jeu jouable reçoivent la ceinture attendue à la période en
  cours, marquée « pas encore mesuré » dans l'espace parent. Ils ne comptent pas
  dans le rythme tant qu'une épreuve n'y a pas été gagnée.

## Premiers jeux de lecture (10 décembre 2026)

- Le jeu des syllabes (CP, ceinture jaune) : le renard dit une syllabe des sons
  de la période 1, l'enfant touche celle qui est écrite. Leurres : même consonne
  ou même voyelle. La consigne écrite ne montre jamais la syllabe.
- Lecture flash (CP, ceintures orange à noire) : le mot s'affiche puis disparaît
  (2 s en orange, 1,5 s en verte, 1 s en noire) ; l'enfant le retrouve parmi deux
  leurres (lettre qui se confond : b/d, m/n, a/o… ou deux lettres inversées).
- Les mots ne contiennent que des sons déjà étudiés (`src/jeux/lecture.ts`, à faire
  relire avec l'ordre des sons).
- Police de lecture : Andika, conçue pour les lecteurs débutants.

## Quatre jeux de plus (10 décembre 2026)

Chaque domaine de GS et de CP a maintenant au moins un jeu : le test de départ
mesure tous les domaines.

- Dizaines et unités (CP, nombres) : barres de 10 et cubes ; jusqu'à 30 en
  jaune, 59 en orange, 99 ensuite. Leurres : chiffres inversés (23 / 32), ± 10, ± 1.
- Quelle forme ? (GS) : carré, rectangle, triangle, disque. Droites en jaune,
  tournées et de proportions variées à partir de l'orange. Carré et rectangle
  se servent de leurre l'un à l'autre.
- Tape les syllabes (GS) : le renard dit un mot, l'enfant compte les syllabes
  (1 à 3 en jaune, jusqu'à 4 ensuite). Aucun mot terminé par un e muet, pour que
  le compte ne dépende pas de l'accent.
- Compose le mot (CP, écriture) : il manque une syllabe au mot dit par le
  renard. Leurres : consonne ou voyelle changée, sons de la période 1 seulement.

## Style des objets à compter (10 décembre 2026)

Style « v3 » retenu parmi cinq propositions (dessins maison v1 à v3, Fluent
Emoji, Noto Emoji) : volumes inspirés de Fluent Emoji avec une ombre discrète,
contour fin, couleurs de l'appli. Dessins maison, sans licence tierce
(`src/ui/objets-svg.ts`). Dix objets : pomme, ballon, poisson, étoile, fraise,
carotte, coccinelle, papillon, champignon, nounours.

## Courbes de l'année dans l'espace parent (10 décembre 2026)

- Pour chaque domaine mesuré : le chemin attendu en pointillés (une ceinture par
  période) et, en trait plein, les ceintures obtenues avec leur date (le test de
  départ compte comme point de départ).
- Activité des 7 derniers jours : jours joués et nombre de réponses.
- L'état garde désormais la date de chaque ceinture et le nombre de réponses
  par jour (60 derniers jours joués), sur l'appareil uniquement.

## Ceinture rouge (10 décembre 2026)

- Après la noire, dans chaque domaine : une ceinture rouge, comme au judo.
- Contenu : approfondir les notions de l'année et s'approcher de la classe
  suivante, sans prendre sur son programme (par exemple au CP : 43 − 8,
  doubles jusqu'à 100, « 3 dizaines et 14 unités », nombres très proches).
- Elle ne compte jamais dans le rythme (rouge = noire) ; côté parent, la
  pastille dit « au-delà du programme ».
- Le test de départ continue jusqu'à la rouge pour un enfant qui valide la noire :
  le parent voit le niveau réel.

## Problèmes, énigmes, collier (10 décembre 2026)

- Les problèmes du renard : ajout, retrait, réunion, comparaison (« 3 de plus »),
  et en fin de CP « 3 sacs de 20 ». En ceinture rouge, une donnée inutile se
  glisse dans l'énoncé. Les énoncés viennent d'une banque fixe de 30 par niveau,
  pour générer la voix à l'avance. Petits nombres : les objets sont dessinés.
- Les énigmes du renard (GS, rouge) : « Je pense à un nombre… » jusqu'à 10.
- Le collier de perles (GS) : motifs AB, AAB, ABB ; en rouge ABC, AABB, ABCC,
  avec des perles de même couleur mais de formes différentes.

## Toutes les ceintures de GS et de CP ont un jeu (10 décembre 2026)

Onze jeux ajoutés pour qu'aucune ceinture ne reste sans jeu jouable :
- GS : Complète la suite (bande jusqu'à 10, à rebours, de 2 en 2), Lettres
  jumelles (b/d/p/q, m/n, u/n), Le son caché (dessin qui commence comme un mot
  modèle), Grand, long, lourd (crayons non alignés), Lettre manquante.
- CP : La dictée du renard (lettres muettes), Remets la phrase (majuscule, point,
  ordre), Trouve le bon article, Conjugue (être et avoir), Lis et comprends
  (le renard ne lit pas le texte : c'est l'enfant), Quelle heure est-il ?
- Un test de départ parfait monte jusqu'à la rouge partout (72 questions en GS,
  96 au CP) : à raccourcir pour les enfants très à l'aise (voir questions ouvertes).

## Test de départ adaptatif (10 décembre 2026)

Après un sans-faute (4 sur 4), on saute une ceinture ; un échec juste après un
saut fait revenir à la ceinture sautée, sans nouveau saut dans ce domaine.

## Treize jeux de plus (10 décembre 2026)

- GS : Le train des animaux (rang, wagon « premier » après la locomotive ; 8
  wagons au CP), Sous le chapeau, Le partage du goûter (avec reste), Trouve
  l'intrus, Majuscule ou minuscule ?
- CP : Trouve le bon son (ou, on, an, oi, in ; puis gn, ill, oin, eu, eau), La
  dictée de nombres (pièges 72 / 27 et 72 / 62), La droite graduée, La boutique
  du renard (pièces et billets), La règle du renard (le crayon ne part pas
  toujours de 0), Le diagramme du renard.
- Calculs à 2 termes et Mes premières équations : variantes du calcul mental.
- Le chemin du jour montre 6 jeux, et un bouton « Voir tous les jeux ».

## Sept jeux de plus (10 décembre 2026)

Somme de fruits, Le jeu de l'oie du renard (avancer, reculer ; pièges : compter
la case de départ, partir dans le mauvais sens), La comptine du renard (juste
après, juste avant, jusqu'à 30), Les mots qui riment (avec les dessins : mouton
→ ballon, botte → carotte…), Reforme le mot (le renard dit le mot syllabe par
syllabe), Accorde !, Les opérations posées (sans retenue en verte, avec ensuite).

Encore « bientôt » : Mon prénom (il faudrait dire le prénom de l'enfant),
Les premières lettres (sons isolés : attend la voix Neural2), Trace la lettre
(tracé au doigt), Mes premières lectures, Les histoires du renard, Puzzles et
tangram, Répète avec moi.

## Corrections après la campagne de tests (10 décembre 2026)

Un agent de test a parcouru toute l'appli (26 jeux, 3 tailles d'écran). Corrigé :
- Toutes les ceintures gagnées : l'accueil propose de réviser la dernière (plus
  d'accueil vide) et le dit.
- Une épreuve commencée puis quittée compte comme ratée (réessayer demain).
- Un double appui ne compte qu'une réponse (jeux à choix et calcul).
- Après une épreuve ratée, elle est proposée dès le lendemain, même si tout
  l'entraînement récent date du même jour.
- Le renard parle sur l'accueil (test, défi, toutes les ceintures) et sur les
  écrans de résultat ; aucune phrase dite ne contient le prénom (voix générée
  à l'avance).
- Élision « d'Inès », « ceinture jaune en écriture », « 1 bonne réponse ».
- Prénom long : plus de débordement de l'en-tête.
- Dictée : plus de leurres homophones (lait / laid).
- Triangle coupé en « Quelle forme ? » rouge ; aiguille sur le 12 ; crayons
  hors du bouton ; boutons sous le pli sur petit écran.
- Profils : renommer et supprimer (avec confirmation) dans l'espace parent.
- Test de départ : pause avec confirmation au lieu d'un abandon sec ; étape
  affichée dans l'en-tête.
- Divers : noms des jeux identiques entre tuile et en-tête, pas deux fois la
  même question d'affilée, 3 choix d'articles même avec « l' », corrections
  plus justes, PS/MS « album d'autocollants », pas de choix au-delà de 100.

Laissé tel quel : le Défi chrono d'entraînement n'affiche pas de correction
(il enchaîne, comme l'épreuve chronométrée).

## Trace la lettre (10 décembre 2026)

- Lettres cursives en un seul geste : l, e, i, u (jaune, orange), puis t, c
  (verte, bleue), puis o, a. Le point du i et la barre du t viendront plus tard.
- Tracé validé si le doigt parcourt 90 % des repères du chemin dans l'ordre,
  sans s'en écarter de plus de 16 % du cadre.
- Seul le premier essai de chaque lettre compte. Après un essai manqué, le
  renard montre le geste (point qui suit le chemin) et l'enfant réessaie.
- Pas utilisé par le test de départ (trop long, trop dépendant de l'écran).

## Refonte UX/UI (11 décembre 2026)

Suite à la revue de design (points 1 et 2) :
- Une couleur par domaine (Nombres et calcul bleu, Nombres et problèmes
  turquoise, Lecture et sons violet, Écriture framboise, Formes vert), reprise
  dans les tuiles, l'en-tête des jeux et les barres des ceintures.
- Une vignette illustrée par jeu dans le chemin du jour (`src/ui/vignettes.tsx`).
- Réponses : bordure et pastille ✓ / ✗ (plus d'aplat vert qui efface les
  réponses vertes), petit « pop » sur le juste, secousse sur le faux.
- Progression : grandes pastilles vertes (juste) ou orangées (faux), repère
  jaune du seuil en épreuve ; mêmes pastilles dans tous les jeux.
- Mise en page des jeux : dessin au centre (jusqu'à 40 % de la hauteur),
  réponses en bas, sous le pouce ; tablette en grand, paysage en deux colonnes.
- Écran de ceinture gagnée : le renard content porte la ceinture qui tombe,
  confettis de sa couleur ; renard qui dort après une épreuve ratée ; « On
  s'entraîne encore ! » loin du seuil ; style de l'âge de l'enfant conservé.
- Renard à 5 humeurs (neutre, content, encourage, réfléchit, dort).
- Contraste : orange foncé pour les fonds qui portent du texte blanc,
  boutons désactivés lisibles, ceinture posée sur une pastille blanche.
- Dessins agrandis : jeu de l'oie en serpentin avec un pion renard, droite
  graduée, pièces et billets, règle, diagramme (barres de la couleur de leur
  objet), collier (8 dernières perles), dizaines centrées.
- Trace la lettre : point du i et barre du t en gris, flèche de départ, cadre
  resserré, modèle en cursive dans la consigne.
- Divers : flèche de retour dessinée, bouton parents réduit au cadenas, titres
  sans coupure, « a‑t‑il » insécable, verrou avec marges, police parent.

## Deuxième passe UX/UI (11 décembre 2026)

Suite à une revue plus exigeante (notes de 4,5 à 6,5 / 10 selon les axes) :
- Gabarit de jeu unique : consigne en haut, dessin qui remplit la carte,
  réponses toujours en bas. Le renard est dans chaque carte et réagit
  (réfléchit, content, encourage) ; sans dessin, il est au centre, en grand.
- Accueil GS : plus de tuiles rondes qui se chevauchent ; la vignette dans un
  rond, le nom et « Jouer » dessous.
- Épreuve : des étoiles à remplir (« 5 / 7 ») au lieu d'un repère sur une pastille.
- Chrono : une barre de temps qui se vide, orange dans les 10 dernières secondes.
- Calcul : touches en relief comme les autres jeux, correction « 3 + 7 = 10 »
  avec le nombre attendu en vert et la saisie de l'enfant barrée ; style de
  l'âge de l'enfant.
- Mes ceintures : barre de la couleur du domaine, prochaine ceinture au bout,
  états « Prêt ! » et « Demain ».
- Carte défi : ceinture sur pastille blanche, flèche ▶ au lieu de « Go ».
- Titres d'en-tête sur deux lignes au besoin (plus de troncature), titres
  équilibrés, « ! » jamais seul sur sa ligne.
- Contrastes : pastilles et choix éteints plus marqués, orange plus foncé.
- Lecture flash : dos de carte au renard quand le mot est caché.
- Diagramme : couleurs bien distinctes, une ligne par unité.
- Espace parent : objectifs groupés par domaine, « ★ officiel » en fin de
  ligne, « en avance » en bleu, flèche de retour dessinée, en-têtes alignés.
- Verrou : plus de débordement, cadenas en tête.
- Paysage : accueil en deux colonnes.

## Corrections après le test fonctionnel de bout en bout (11 décembre 2026)

- **Épreuve** : marquée ratée dès la première réponse (recharger ou fermer l'appli ne permet plus de la repasser le jour même) ; l'épreuve d'écriture jaune n'est pas un tracé ; voix d'échec cohérente (« On s'entraîne encore ! » quand le score est loin du seuil).
- **Voix** : `dire()` attend le manifeste (1,5 s max), la première phrase est donc bien lue avec la voix enregistrée ; les consignes dites sont identiques au texte affiché ; élisions automatiques (« d'étoiles », Y, Œ).
- **Répétitions** : jamais deux questions identiques d'affilée (`eviterRepetitions`), lettres de tracé sans répétition.
- **Contenu par ceinture** : dictée, Remets la phrase (ponctuation ? !), Lis et comprends (textes longs noire/rouge), Accorde (rouge), Rimes rouge (trouve l'intrus), variantes de calcul (équations, deux termes) ; plus aucun choix au-delà de 100 en CP.
- **Robustesse** : données locales abîmées réparées au chargement (`reparer`), bouton retour du navigateur géré (pause du test de départ sans perdre la question), pas de re-test d'une ceinture ratée après un saut, prénoms en double refusés, changement de classe depuis l'espace parents (remet la progression à zéro), rythme vide affiché « dans le rythme ».
- **Affichage** : typographie française automatique (espaces insécables avant ? ! : ;), polices embarquées (@fontsource, plus aucun appel à Google Fonts), téléphone en paysage, tracé en paysage.

## Renard animé en code (11 décembre 2026)

- En attendant une animation faite à la main (Rive), le renard est animé en CSS, sans dépendance : son SVG est découpé en groupes (corps, oreilles, yeux, « z »).
- Au repos : respiration, clignement des yeux, oreille qui frémit de temps en temps (rythmes décalés pour ne pas paraître mécanique).
- Réactions : saut avec écrasement à une bonne réponse (content), hochement d'encouragement, tête penchée quand il réfléchit, sommeil lent avec « z » qui s'envolent.
- « Réduire les animations » du système coupe tout (règle globale existante).

## Trois dessins de ceinture et l'armoire (11 décembre 2026)

Choix de l'utilisateur sur la planche des cinq ceintures :
- **A, la nouée** : partout où une ceinture est petite (en-têtes de jeux, Mes ceintures, cartes, espace parents).
- **B, la portée** (vue autour de la taille) : écran de victoire, avec les pans qui flottent.
- **C, la pliée** : l'armoire à ceintures, nouvel écran ouvert par « Mon armoire » (accueil) ou « Ranger dans mon armoire » (victoire). Une étagère par domaine ; les ceintures gagnées sont pliées, celles qui restent sont en pointillé ; la nouvelle arrive avec une animation.
- Deux nouvelles phrases du renard (armoire, armoireNouvelle) sont à générer par la session voix.

## Tablette, troisième passe (11 décembre 2026)

- Les dessins des jeux, bridés à la largeur d'un téléphone, grandissent sur tablette (jusqu'à 640 px de large, 52 % de la hauteur en portrait, 62 % en paysage).
- Paysage : dessin à gauche (60 %), réponses centrées verticalement à droite (elles étaient collées en bas) ; en-têtes alignés sur le contenu.
- Portrait maternelle : les pastilles rondes ne dépassent plus 600 px de large à elles trois ; le renard des questions sans dessin passe à 180 px.

## Le renard grandit avec l'enfant (11 décembre 2026)

Choix de l'utilisateur sur la planche des cinq renards :
- **Maternelle** : le renardeau (grosse tête, grands yeux, oreilles rondes).
- **CP, CE1, CE2** : le judoka, en kimono, avec la plus belle ceinture de l'enfant ; à l'écran de victoire, il porte la ceinture qu'on vient de gagner.
- **CM1, CM2** : le grand frère (plus élancé, yeux en amande, tenue de sport) ; il remplace l'ancien renard « coach » géométrique.
- En dessous de 100 px on ne montre que la tête ; au-dessus, le renard est en pied. Le cycle et la ceinture passent par un contexte (`FournisseurRenard`) : plus besoin de les transmettre à chaque appel.
- Animations : celles de la tête (respiration, oreilles, clignement, réactions) plus, en pied, la queue qui remue et un saut de tout le corps quand il est content.

## Corrections animées (11 décembre 2026)

Après une erreur, la bonne réponse est montrée en mouvement, pas seulement surlignée. On voit comment on y arrive :
- **Compte les objets** : le renard numérote les objets un par un, dans l'ordre de lecture.
- **Jeu de l'oie** : le pion avance (ou recule) case par case, chaque pas est numéroté et la case d'arrivée devient verte.
- **Collier de perles** : la bonne perle vient se glisser dans le trou.
- **Maisons du nombre** : les renardeaux du haut arrivent un par un à la place du « ? ».
- **Droite graduée** : des bonds de 10 en 10 depuis 0, jusqu'à la flèche (demi-bond de 5 en ceinture rouge).
- **Dizaines et unités** : on compte 10, 20, 30… sur les barres, puis 31, 32… sur les cubes.

Mécanique commune : `dessin(q, cache, apres)` reçoit « faux » juste après une erreur ; `useEtape` fait avancer l'animation ; `dureeCorrection` fait attendre la question suivante jusqu'à la fin. « Réduire les animations » affiche directement l'état final.

## Nouveaux dessins choisis (11 décembre 2026)

- Sur la planche « Nouveaux dessins », l'utilisateur a choisi, dessin par dessin, 28 des 33 dessins : la 2e version pour l'oiseau, la banane, les cerises, la moto et le chapeau, la 1re pour les autres. Ils sont dans `src/ui/objets-nouveaux.ts` (généré depuis la planche).
- « Compte les objets » passe de 10 à 36 objets. Le soleil et la lune n'en font pas partie, puisqu'on n'en compte jamais plusieurs. Les cerises non plus : elles sont dessinées par paires, on ne saurait pas quoi compter.
- Les jeux qui ont un mot ou une syllabe pour chaque objet gardent les 10 objets de départ (`ObjetDeBase`).
- 3e version choisie pour le chien, le lapin et la vache, 2e pour le mouton : 32 nouveaux dessins en tout ; « Compte les objets » passe à 40 objets.
- Le lit est retiré, à la demande de l'utilisateur. Il est remplacé par le sac (mot court et régulier, s-a-c, utile pour les premières lectures), proposé en 3 versions ; l'utilisateur a choisi la 1re (sac à dos rouge). 33 nouveaux dessins en tout ; « Compte les objets » propose 41 objets.

## Mes premières lectures (11 décembre 2026)

- Ceinture jaune de lecture au CP (période 1). L'enfant lit seul : le renard ne prononce jamais le mot avant la réponse.
- Seulement des mots entièrement déchiffrables avec les sons de la période 1 (l r m s f ch n p t, a i o u é, e muet final) et qui ont un dessin validé : chat, moto, lune, pomme, tomate. Un test vérifie cette règle.
- Deux sortes de questions, en alternance : « Lis le mot, puis touche le bon dessin » et « Regarde le dessin, puis touche le bon mot ». Dans le second cas, les leurres sont des mots presque identiques (une lettre qui se confond, ou deux lettres inversées), pour obliger à regarder chaque lettre.
- Les syllabes sont écrites en bleu et rouge, comme dans les manuels de CP. Après une erreur, le renard relit le mot en détachant les syllabes (« pom… me… pomme ! ») pendant que chacune s'allume à son tour.
- Comme c'est le premier jeu de la ceinture, c'est aussi lui qui sert à l'épreuve de la ceinture jaune de lecture.
- Enrichi le jour même : 20 mots dessinés pour le jeu et choisis par l'utilisateur sur la planche « Dessins pour lire » (tortue, ruche, tulipe, ananas, piano, lama, niche, pirate, mur, tipi, fée, tasse, pile, pull, momie, mamie, papi, marmite, épi, râpe), soit 25 mots. Salami retiré. Puis 5 autres mots choisis en 3 versions (tutu, lasso, tapis, rat, mule) : 30 mots en tout.

## Jeux de sons et de mots élargis à tous les dessins (11 décembre 2026)

- `src/ui/noms-objets.ts` décrit les 68 dessins : nom avec article, premier son entendu, rime, découpage en syllabes orales, animal ou non. Oublier un dessin empêche la compilation.
- **Le son caché** : 14 sons de début (p, b, f, k, ch, n, é, m, l, t, s, v, r, a). Le mot modèle n'est jamais dessiné, et un seul dessin commence par le bon son.
- **Les mots qui riment** : 18 rimes. Un seul dessin rime avec le modèle, et les deux leurres ne riment pas entre eux. En ceinture rouge, l'intrus est cherché parmi deux dessins qui riment.
- **Reforme le mot** : tous les mots de deux syllabes ou plus, avec des leurres de même longueur (ou de la longueur la plus proche).
- **Le train des animaux** : il ne transporte plus que des animaux (18).
- **Lettre manquante** : 19 mots au lieu de 8.
- Des tests vérifient l'absence d'ambiguïté (une seule bonne réponse, trois choix distincts).

## Offre commerciale (11 décembre 2026, validée par l'utilisateur)

- **Une seule formule « Famille »** : tous les enfants (jusqu'à 6 profils) et les deux parents, sans supplément par enfant.
- **7,99 €/mois ou 59,99 €/an**, avec un essai gratuit de 7 jours. C'est dans la fourchette des applis françaises comparables (BayaM 6,99 €/54,99 €, Pili Pop 6,90 €/49 €, Kaligo 7,99 €/mois par enfant), et nettement sous Lingokids (14,99 €/89,99 €).
- **Toujours gratuit** : le test de départ et la première ceinture de chaque domaine.
- Sur un abonnement annuel, il reste environ 42 € par famille, une fois retirées la TVA et la commission des stores (15 %).
- **Partage familial** activé côté Apple. Côté Google Play, la possibilité est à vérifier avant de la promettre.
- **Deux parents sur deux téléphones** : il faut le compte parent et la synchronisation (vague 2), qui passent donc en priorité.
- **Plus tard** : une offre écoles, à environ 4,50 € par élève et par an.

## Corrections du test fonctionnel et de la revue UX/UI (11 décembre 2026, 3e passe)

- Plus d'écran blanc : le stockage est lu dans un try (cookies bloqués) ; les couleurs inconnues et les « obtenues » abîmées sont écartées ; un domaine manquant repart de son état neuf (`etatComplet`).
- Les minuteurs des jeux sont annulés quand on quitte un jeu (`useMinuteurs`) : quitter juste après la dernière réponse ne donne plus la ceinture.
- Mes premières lectures : les mots-leurres n'utilisent que des lettres de la période 1, et le « ch » n'est plus coupé.
- Leurres moins devinables : un seul piège par question dans les maisons du nombre. Problèmes du CP à 10 en jaune et 20 en orange, avec un résultat tiré uniformément. L'information inutile nomme l'enfant. Choix plafonnés à 10 en GS et à 30 dans la comptine.
- Corrections animées plus lisibles : numéros de pas du jeu de l'oie en pastilles de 15 px, étiquettes de la droite graduée en 16 px, contrastes renforcés, « ? » des maisons en orange.
- Le renard reste neutre pendant la question (il avait l'air contrarié).
- Victoire : le judoka porte l'ancienne ceinture, la nouvelle tombe sous lui ; la ceinture portée n'est plus coupée. L'armoire ne compte plus les blanches.
- Consignes écrites alignées sur la voix (Trace la lettre, Trouve le bon son). Plus de « bouton Go », et « C'est l'heure de l'épreuve ! » à la place de « Tu es prêt ! ».
- Téléphone en paysage et écrans de 360 px : renard masqué, mots et dessins réduits, plus aucun défilement dans Mes premières lectures.

## Revue UX/UI, suite (11 décembre 2026)

- **Victoire** : une seule ceinture, celle que le renard porte. Elle vient se nouer à sa taille avec une animation. Le renardeau et le grand frère portent eux aussi une ceinture sur cet écran (choix de l'utilisateur, qui remplace la ceinture « portée » posée sous le renard).
- **Dessins des jeux** : ils prennent toute la largeur de leur carte (classe `illustration`, jusqu'à 640 px), au lieu d'être bridés à 340–440 px.
- **Corrections animées** : la bonne réponse passe au vert, et le renard la dit, seulement à la fin de l'animation. L'état final reste visible 2,4 s.
- **Mes premières lectures** : une seule syllabe allumée à la fois, puis le mot entier. Après une erreur en « Regarde le dessin », le mot s'affiche sous le dessin et il est relu.
- **Armoire** : les places libres montrent la couleur à venir en transparence (la prochaine un peu plus). Un renard et un bouton « Continuer » ont été ajoutés.
- **Après un échec** : les jeux du domaine raté passent en tête du chemin du jour, et le message dit « Entraîne-toi encore un peu : tu pourras réessayer demain. »
- **Mes ceintures** : la prochaine ceinture passe à 36 px, à demi grisée au lieu d'être presque transparente.
- **Changement de classe** : bouton rouge, et le message dit clairement que les ceintures seront effacées.

## Revue UX/UI, fin de la troisième passe (11 décembre 2026)

- Le pull de « Mes premières lectures » est redessiné : manches longues, poignets, col et bas côtelés, motif tricoté. On ne le confond plus avec un tee-shirt.
- Espace parents : une phrase de conseil par domaine (« À travailler : … » ou « Prêt pour l'épreuve »), et des courbes aux couleurs des domaines.
- En épreuve, un seul compteur : les étoiles.
- En petit, le judoka a un col de kimono et sa ceinture.
- Création de profil : le renard change avec la classe choisie, et les classes pas encore disponibles sont marquées « bientôt ».
- « Mes ceintures » est masqué tant que le test de départ n'est pas fait.
- Vignette dédiée pour « Trouve l'intrus ». Sur tablette en paysage, grille de 3 tuiles. Les plus petits textes passent à 12,5 px.
- Rat et souris, mule et lama ne sont jamais proposés ensemble comme réponses (`sansSosies`).
- Voix : `npm run voix:manquantes` écrit `docs/voix-a-generer.md`, la liste de ce qu'il reste à générer pour la session voix.

## Compte parent et synchronisation : architecture (11 décembre 2026)

Objectif : les deux parents suivent tous les enfants du foyer, chacun sur son téléphone (promesse de la formule Famille).

- **Local d'abord.** L'appli marche entièrement sans réseau, comme aujourd'hui. Le compte reste facultatif. La synchronisation réunit, de temps en temps, les données de l'appareil avec celles du **foyer**.
- **Le foyer** : un document par famille sur le serveur (profils, chemins des enfants), avec un numéro de version. Écriture « si la version n'a pas bougé » : sinon on relit, on refusionne et on recommence (`src/sync/synchro.ts`).
- **La fusion ne perd rien** (`src/sync/fusion.ts`). Elle donne le même résultat dans les deux sens, et deux fois de suite ne change rien :
  - ceintures : la plus haute gagne, et les ceintures obtenues sont réunies ;
  - essais : ceux des deux appareils sont réunis sans doublon, grâce à un identifiant horodaté ;
  - dernière épreuve ratée : la plus récente des deux ;
  - activité : par jour, le plus grand des deux nombres ;
  - profils : la modification la plus récente gagne ;
  - suppressions : elles se propagent (pierres tombales) ;
  - changement de classe : le chemin le plus récent gagne en entier (date `depuis`).
- **Ce qui ne se partage pas** : le profil choisi sur chaque téléphone.
- **Connexion des parents** : par e-mail sans mot de passe (lien magique) ou avec Apple. Le second parent rejoint le foyer avec un code d'invitation à 6 chiffres, valable 24 h, créé par le premier.
- **Données envoyées** : prénom, classe et avatar des enfants, et leurs chemins. Pas de nom de famille ni de date de naissance. L'adresse e-mail est celle des parents seulement. Serveur en Europe. Suppression du compte et du foyer depuis l'appli.
- **À choisir** : l'hébergeur (voir questions-ouvertes.md).

## Mode Petits : première version (11 décembre 2026)

- **Accueil** : un grand bouton « On joue ? », avec un grand à côté, et « Mon album ». Après la séance du jour, le renard dort : « On rejoue demain ! ».
- **Séance** : 5 jeux de 3 à 5 questions, 10 minutes au plus. L'arrêt se fait à la fin du jeu en cours une fois les 10 minutes passées. Chaque séance reprend la liste des jeux là où la précédente s'est arrêtée.
  - **PS** : les couleurs (nouveau jeu), compte les objets (jusqu'à 4), quelle forme, qui en a le plus, grand long lourd, collier de perles (motif AB).
  - **MS** : compte les objets (jusqu'à 6), maisons du nombre (3 à 6), formes tournées, comparaisons plus fines, collier (AB, AAB), longueurs, rimes, toutes les couleurs.
- **Autocollants** : un à chaque jeu terminé, quel que soit le score. L'album compte 6 pages (animaux, fruits et légumes, maison, promenade, ciel, amis du renard), soit les 68 dessins de l'appli. Les places vides montrent le dessin en grisé.
- **Fin de séance** : le renard va dormir, et l'adulte reçoit une idée sans écran liée au dernier jeu (13 idées).
- **Espace parents** : séances et minutes de la semaine, repère de la commission sur les écrans, bouton « Autoriser une autre séance aujourd'hui », aperçu de l'album, dernières idées sans écran, et ce que travaille l'enfant (repères simplifiés du cycle 1, sans niveau à atteindre).
- Données : `petits` par profil (autocollants, séances), réparées au chargement et fusionnées entre appareils.

- Ajustements de l'utilisateur : la momie est retirée de l'album (elle pourrait faire peur). La séance dure 10 minutes et 5 jeux au plus en MS, et 6 minutes et 3 jeux en PS.

## Mon prénom (11 décembre 2026)

- Reconnaître son prénom écrit, en capitales d'imprimerie comme à l'école maternelle. La voix ne dit jamais le prénom, puisque les phrases sont enregistrées à l'avance.
- **PS** : trouver son prénom parmi trois prénoms qui commencent par d'autres lettres.
- **MS** : trouver son prénom parmi des prénoms qui commencent par la même lettre, ou toucher sa première lettre.
- **GS** (ceinture prévue au programme) : quelle lettre manque dans son prénom ? Elle se révèle après une erreur.
- Les générateurs reçoivent un contexte (`{ prenom }`) transmis par JeuChoix.

## Maternelle enrichie (11 décembre 2026)

- **Les premières lettres** (GS, ceinture verte de sons et lettres) : un dessin, « Par quelle lettre commence le mot… ? », trois lettres en capitale et en script. On ne garde que les mots dont la première lettre se lit comme le premier son (« fleur » oui, « cerise » ou « chat » non). Avant la verte, seulement les sons simples ; à partir de la verte, b / d et p / q, avec des leurres en miroir.
- **Autant que** (PS, MS et GS jaune) : une rangée de dessins, trois groupes de points éparpillés (pas une constellation de dé). C'est la correspondance un pour un, jusqu'à 4 en PS, 6 en MS, 10 en GS.
- **La comptine** s'adapte : jusqu'à 5 en PS, 10 en MS, toujours « le nombre d'après ».
- Les séances des petits tournent maintenant sur 9 jeux en PS et 11 en MS.

## Passage à l'année suivante (11 décembre 2026)

- Chaque profil retient l'année scolaire de sa classe (`annee`, par exemple « 2026-2027 »). Les profils plus anciens la reçoivent au premier lancement.
- **À la rentrée** (à partir de septembre, jamais en juillet ni en août) :
  - côté enfant : une carte « C'est la rentrée ! Demande à un grand de venir choisir ta nouvelle classe », qui ouvre le verrou parental ;
  - côté parent : un bandeau avec le bilan de l'année et deux boutons, « Passer en … » (la classe suivante) et « Rester en … ».
- **Bilan** : il est gardé avant chaque changement de classe, à la rentrée ou à la main. On y trouve les ceintures par domaine (ou, chez les petits, les autocollants et les séances) et le nombre de jours de jeu. Il est consultable dans « Les années précédentes », réparé au chargement et fusionné entre appareils (le plus complet est gardé).
- Le nouveau chemin commence par un test de départ, comme à la création d'un profil.

## Formule Famille : écran d'abonnement et accès (11 décembre 2026)

- **Ce qui reste gratuit** : le test de départ, la ceinture jaune de chaque domaine (jeux et épreuve) et, en petite et moyenne section, **3 séances découverte** (validé). Tout le reste s'ouvre avec la formule (`src/domain/abonnement.ts`).
- **Après la ceinture jaune, rien de gratuit à rejouer** (validé) : on garde le côté incitatif de la formule.
- **Côté enfant**, les parties fermées restent visibles, grisées, avec un cadenas, pour que l'enfant voie ce qui l'attend. Quand tout est fermé, une carte « La suite du chemin t'attend : demande à un grand ». Un appui ouvre le verrou parental, puis l'écran de la formule : l'enfant n'arrive jamais seul devant un prix.
- **Écran de la formule** (`src/ui/Abonnement.tsx`), réservé au parent :
  - les avantages ;
  - le choix entre l'abonnement annuel (mis en avant, −37 %) et le mensuel ;
  - le bouton « Essayer gratuitement 7 jours » ;
  - les mentions exigées par les stores sous le bouton (prix après l'essai, sans engagement, annulation au plus tard 24 heures avant la fin) ;
  - « Restaurer mes achats ».
  Un bandeau signale la version de démonstration.
- **Espace parents** : une section « Formule Famille » donne l'état (essai jusqu'au…, active jusqu'au…) et mène à l'écran.
- **Boutique** (`src/boutique/boutique.ts`) : l'appli publiée passera par StoreKit et Play Billing, via l'enveloppe native (`__BOUTIQUE_NATIVE__`). En attendant, la boutique de démonstration démarre l'essai sans paiement.
- L'abonnement est **propre à l'appareil** : il n'est pas synchronisé, et le store fait foi (« Restaurer » sur le deuxième téléphone).
- **Tests de bout en bout** : abonnés d'office. `window.__TEST_SANS_ABONNEMENT__ = true` les remet dans l'état gratuit.

## CE1 (11 décembre 2026, relu avec le texte officiel)

- **Source** : annexes 3 (français) et 4 (mathématiques) du BO n°41 du 31 octobre 2024, lues le 11 décembre 2026 (PDF fournis par l'utilisateur). Les objectifs marqués officiels reprennent les repères que le texte date ou chiffre.
- **4 domaines** : Lecture, Langue, Calcul mental, Nombres et problèmes (`src/data/programme-ce1.ts`). 5 ceintures et la rouge ; chaque ceinture a un jeu jouable et un jeu pour le test de départ.
- **Repères officiels retenus** :
  - lecture : 70 mots par minute et un texte d'une quinzaine de lignes compris seul (fin d'année) ;
  - nombres : les centaines dès la période 1, jusqu'à 1 000 au plus tard en période 2 ;
  - fractions d'un tout (dénominateurs 2, 3, 4, 5, 6, 8, 10) : unitaires dès la période 2, puis non unitaires, comparaison dès la période 4 ;
  - soustraction posée au plus tard en période 3 (l'addition posée dès le début de l'année, de deux ou trois nombres) ;
  - monnaie : centimes au plus tard en période 2, écriture à virgule dès la période 3 ;
  - calcul mental (fin d'année) : 12 résultats en 3 minutes ; tables d'addition 12 égalités en 1 minute ; tables de multiplication, doubles et moitiés 8 égalités en 1 minute.
- **Ce qui a changé après la relecture** :
  - les tables de multiplication vont jusqu'à 9 dès le CE1 (2-5-10, 3-4, 6-7, 8-9), le programme les étalant sur toute l'année ;
  - procédures de calcul du programme : ajouter 9, 19, 29 ; 523 − 7 ; moitié de 470 ; 13 × 7 ; × 10 ; les listes officielles de doubles et de moitiés ; les multiples de 25 ;
  - conjugaison : présent, imparfait, futur, puis passé composé, d'être, d'avoir et des verbes en -er (aller, faire, dire et venir ne sont pas au programme du CE1) ;
  - nouveau jeu « Le type de phrase » (déclarative, interrogative, impérative) ; le nom propre et le pronom dans « Le tri des mots » ;
  - contraires avec in-, im-, dé-, mé- (visible, invisible) ; mots invariables du programme (ici, près, bientôt, plutôt) ;
  - questions de reprise dans les textes (« qui est il ? ») ;
  - problèmes : parties d'un tout, état de départ inconnu, écart, nombre de parts, en plus des transformations, groupes égaux, partages et deux étapes ;
  - collections avec plus de 9 unités, dizaines ou centaines (2 centaines, 27 dizaines, 14 unités) ;
  - la boutique compte en centimes puis en euros avec virgule, avec le piège 2,05 € / 2,50 €.
- **Pièges choisis** : le zéro oublié (305 lu 35), la soustraction colonne par colonne à l'envers (72 − 35 → 43), la petite aiguille qui a avancé (3 h 30 lu 4 h 30), les parts coloriées comptées contre les parts blanches, 1/8 jugé plus grand que 1/3, la moitié recopiée sans être retournée.
- **Voix** : au-delà de 100, le renard ne lit pas la réponse (« Presque ! Regarde bien la bonne réponse. »), elle s'affiche.
- **Complété le 12 décembre 2026** :
  - « Mesurer et peser » : estimer (une trousse : 2 cm, 20 cm ou 2 m ?), convertir (1 m 46 cm = 146 cm ; 1 km = 1 000 m ; 1 kg 300 g = 1 300 g), trouver la masse la plus lourde ;
  - « Les solides » : cube, pavé, cylindre, cône, pyramide, boule ; les objets du quotidien (une boîte de conserve est un cylindre) ; faces, arêtes, sommets ;
  - « Rangs et suites » : ordinaux jusqu'à 100 (combien de coureurs avant le 48e ?), rang dans une suite répétitive (la 89e lettre de ABAB…) ;
  - l'heure de l'après-midi (14 h 15) sur une horloge à aiguilles, avec le piège de l'heure du matin ;
  - « Majuscule ou minuscule ? » pour reconnaître les lettres dans les quatre écritures (période 2) ;
  - le chemin du jour montre jusqu'à 6 jeux par ceinture (4 avant).
- **Pas encore couvert** :
  - le tracé des majuscules cursives (période 2) : la forme normée varie selon les méthodes et la plupart demandent plusieurs gestes ; les modèles seront proposés sur une planche à valider avant d'être intégrés ;
  - la soustraction posée chiffre par chiffre, avec la méthode de l'école (réglage parent) ;
  - les tableaux et diagrammes du CE1 et les tracés à la règle et à l'équerre, qui demandent une manipulation difficile à reproduire à l'écran.
- **CP vérifié** avec le même texte : les repères marqués officiels sont exacts, rien à changer.

## Anglais (12 décembre 2026)

- **Matière ajoutée à la demande de l'utilisateur** : un domaine « Anglais » au CP et au CE1, 5 ceintures et la rouge (`src/data/programme-anglais.ts`). Les autres matières (Questionner le monde, EMC, arts) ne sont pas traitées.
- **L'oral d'abord** : le renard parle anglais, l'enfant répond en touchant une image, une couleur ou un chiffre (il ne lit pas encore l'anglais). Trois jeux : « Where is…? » (animaux, fruits, objets, nature, avec les 68 dessins de l'appli), « Les couleurs en anglais », « Les nombres en anglais » (jusqu'à 12 au CP, 20 au CE1). Après une erreur, le renard redit le bon mot (« This is a cat. »).
- **Voix anglaise** : une phrase qui commence par `en|` est générée avec la voix `en-GB-Chirp3-HD-Leda` (variable `VOIX_EN`), et dite en anglais britannique par le téléphone en secours. La liste `docs/voix-a-generer.md` les marque « (anglais) ».
- **Ni testé, ni estimé** : l'anglais ne fait pas partie du test de départ et ne compte pas dans le rythme de l'année (« à son rythme » dans l'espace parents) ; l'enfant y commence à la ceinture blanche.
- **À aligner** sur le programme officiel de langues vivantes du cycle 2 dès qu'il aura été relu : aucun repère n'est marqué officiel pour l'instant.

## Majuscules cursives (12 décembre 2026)

- 26 modèles en traits ordonnés (`src/jeux/majuscules-cursives.ts`), rangés par familles de gestes (rondes, ponts, cannes, boucles, croisées), soumis à l'utilisateur sur la planche « Majuscules cursives » (avis par lettre). Ils seront intégrés à « Trace la lettre » une fois validés.

## Sciences et technologie au CP (12 décembre 2026)

- **Source** : programme de sciences et technologie du cycle 2 publié en juin 2026 (arrêté MENE2611650A). Il ne fixe ni période ni ordre : le découpage en ceintures est une proposition, aucun repère n'est marqué officiel (`src/data/programme-sciences.ts`).
- **Huit jeux, un par grand objectif du programme de CP** (`src/jeux/jeux-sciences.tsx`) :
  - « Vivant ou pas ? » : vivant / non vivant, puis fabriqué par un être vivant (nid, lait, œuf, laine, miel, toile), puis où vit l'animal (mare, sol, arbres) ;
  - « Mon corps » : les parties du corps, puis les articulations, puis « ça plie ou ça tourne » (rotation et flexion, comme dans le programme) ;
  - « Les familles d'aliments » : les six familles, puis l'origine (animal, plante, minéral) ;
  - « Plus lourd, plus léger » : lire une balance de Roberval, puis trouver le plus lourd de trois objets avec deux pesées ;
  - « Liquide ou solide ? » : l'état de l'eau dans la pluie, la mer, la neige, la banquise… ;
  - « Le thermomètre » : de 0 à 40 °C, par dizaines, puis de 5 en 5, puis au degré près ;
  - « Les objets » : fabriqué par l'humain ou trouvé dans la nature, à quel besoin répond l'objet, avec quelle matière on le fabrique (laine, bois, argile, les exemples du programme) ;
  - « Les bons gestes » : hygiène de vie et protection de l'environnement.
- **Sans culpabiliser** : comme le demande le programme, on part d'une situation de la journée et on cherche ce qui aide (« Tu vas passer à table. Que fais-tu avant de manger ? »), jamais ce qui est « mal ». Après une erreur, le renard donne la raison (« Le caillou n'est pas vivant : il ne se nourrit pas, il ne fait pas de petits. »).
- **Une seule bonne réponse** : les choix qui seraient aussi justes sont écartés (deux objets pour se laver, deux points du corps trop proches, une carte de famille qui montrerait l'aliment demandé).
- **Une soixantaine de nouveaux dessins** dans le style des objets à compter (`src/ui/dessins-sciences.ts`), plus un enfant de face, une balance et un thermomètre dessinés en SVG.

## Matières découverte et matières à l'écran (12 décembre 2026, validé par l'utilisateur)

- **Matières découverte** : l'anglais, les sciences et, plus tard, l'histoire-géographie (`src/data/matieres.ts`). Elles ne passent pas par le test de départ, ne comptent pas dans le rythme de l'année (« à son rythme » dans l'espace parents) et l'enfant y commence à la ceinture blanche.
- **Chemin du jour** : le français et les maths tous les jours, et une seule matière découverte par jour, à tour de rôle. Les jeux des autres restent dans « Voir tous les jeux ».
- **Mes ceintures** : rangées par matière (Français, Mathématiques…). Une matière d'un seul domaine porte directement son nom (« Anglais », « Sciences et technologie »).

## Histoire-géographie au CP (12 décembre 2026)

- **Source** : programme d'histoire-géographie du cycle 2 (2026). En histoire, pas de durée : les trois thèmes se travaillent ensemble toute l'année. En géographie, « Autour de l'école » (trois périodes) puis « Des représentations du monde » (deux périodes) : les ceintures suivent cet ordre (`src/data/programme-histoire-geo.ts`). Sont marqués officiels les repères chiffrés du programme : les 7 jours, les 12 mois, l'année, la semaine, la journée de 24 heures.
- **Cinq jeux** (`src/jeux/jeux-histoire-geo.tsx`) :
  - « Jour, nuit et saisons » : reconnaître une saison à ses caractéristiques, l'ordre des saisons, puis jour ou nuit pour une maison posée sur la Terre éclairée par le Soleil (le programme demande d'expliquer l'alternance avec un globe) ;
  - « Le calendrier » : le jour d'avant ou d'après, le mois d'avant ou d'après (une bande de cases où seule la case connue porte son nom), les outils de mesure du temps (sablier, montre, réveil, pendule), puis 7 jours, 12 mois, 24 heures ;
  - « Avant, après » : le matin, le midi, le soir ; hier et demain, puis avant-hier et après-demain ; passé, présent, futur à partir de phrases (« Demain, je ferai du vélo. ») ; les générations (le plus âgé, la maman de ta maman) ;
  - « Se repérer » : devant, derrière, à gauche, à droite, au-dessus, sous (une table et un ballon), un objet vu d'en haut, puis le plan d'un quartier (« Qu'est-ce qui est à droite de l'école ? ») ;
  - « Le monde » : globe ou planisphère, les six continents, les trois océans, puis les points cardinaux, la France et les grands foyers de peuplement.
- **Saisons selon le lieu de vie** (validé par l'utilisateur) : le programme demande les saisons « en fonction du lieu de vie de l'élève ». Dans l'espace parents, « Modifier le profil » propose « Quatre saisons » (métropole, Saint-Pierre-et-Miquelon, par défaut) ou « Saison sèche et saison des pluies » (Antilles, Guyane, La Réunion, Mayotte, Pacifique). Le réglage est gardé dans le profil (`saisons`) et synchronisé comme le prénom.
- **Continents** : l'usage de l'école française, six continents (Afrique, Amérique, Antarctique, Asie, Europe, Océanie), l'Europe jusqu'à l'Oural, la Guyane en Amérique.
- **Planisphère** : un vrai planisphère, tiré des données Natural Earth (domaine public) par `scripts/generer-planisphere.mjs` (projection « Natural Earth »), et non dessiné à la main.

## Sciences et technologie au CE1 (12 décembre 2026)

- **Source** : la partie CE1 du programme de sciences et technologie du cycle 2 (juin 2026). Pas de période fixée : le découpage en ceintures est une proposition (`domaineSciencesCE1` dans `src/data/programme-sciences.ts`).
- **Huit jeux** (`src/jeux/jeux-sciences-ce1.tsx`) :
  - « La balance et les masses » : une balance en équilibre et des masses marquées (100 g, 50 g, 20 g…), combien pèse l'objet ; puis comparer des masses mesurées ;
  - « L'eau et l'air » : l'eau gèle, la glace fond ; solidification et fusion ; la masse se conserve, la glace prend plus de place ; l'air est une matière (le verre retourné, le vent) ;
  - « Objets et électricité » : le circuit à une boucle (fermé, interrupteur ouvert, fil débranché), les objets qui fonctionnent à l'électricité, conducteurs et isolants, les parties d'un objet (casque de vélo, manteau : les exemples du programme) ;
  - « Se nourrir, vivre ensemble » : les besoins d'une plante (eau, lumière), ses parties, herbivore-carnivore-omnivore, les relations entre êtres vivants (nourriture, abri, transport) ;
  - « Les cinq sens » : chez l'enfant et chez les animaux ;
  - « Le repas équilibré » : ce qu'apportent les aliments (énergie, calcium, aliments bâtisseurs, eau), compléter un plateau-repas ;
  - « Les dents et l'attention » : incisives, canines, molaires ; dents de lait et définitives, couronne, émail ; le brossage ; l'attention et ce qui distrait ;
  - « Le robot » : choisir le programme qui mène le robot au drapeau, ou trouver où il arrive (avancer d'une case, pivoter sur place).

## Histoire-géographie au CE1 (12 décembre 2026)

- **Source** : la partie CE1 du programme d'histoire-géographie du cycle 2. En histoire, pas de durée : les trois thèmes se travaillent ensemble. En géographie, « La Terre est peuplée » (une ou deux périodes), puis « Les lieux où vivent les êtres humains » (trois ou quatre périodes) : les ceintures suivent cet ordre (`domaineHistoireGeoCE1` dans `src/data/programme-histoire-geo.ts`). Sont marqués officiels les repères chiffrés ou nommés du programme : années, décennies, siècles, millénaires ; 476, 1492, 1789 ; les cinq massifs et les trois plus longs fleuves.
- **Cinq jeux** (`src/jeux/jeux-histoire-geo-ce1.tsx`) :
  - « Passé proche, passé lointain » : situer une phrase dans le passé proche ou lointain, décennie-siècle-millénaire, ranger des moments du passé ;
  - « Les grandes périodes » : la frise des cinq périodes (verticale, de la plus ancienne à aujourd'hui), l'ordre des périodes, des évènements, des figures (dont des femmes, comme le demande le programme : Cléopâtre, Jeanne d'Arc, Marie Curie), puis les dates sans frise à la ceinture noire ;
  - « Les traces du passé » : grotte peinte, aqueduc romain, château fort, Versailles, tour Eiffel, vieille photo ; archéologue, historien, archiviste ; fossile, témoignage, écrit ;
  - « Les villes du monde » : une ville très peuplée par continent (Tokyo, Le Caire, Paris, New York, Sydney), ville ou village, les grands foyers de peuplement ;
  - « Les milieux de vie » : les trois zones climatiques sur le planisphère (avec la Guyane, La Réunion, la Martinique : le programme demande d'y inscrire les territoires français), les paysages deux par deux (forêt tempérée ou tropicale, désert chaud ou froid, prairie ou savane), le relief, fleuve ou rivière, puis localiser montagnes, fleuves, déserts et forêts.
- **Figures choisies** : le programme demande « une ou deux figures par période » sans les nommer ; la liste est une proposition, à revoir si l'utilisateur le souhaite.

## CE2 : français et mathématiques (12 décembre 2026)

- **Source** : programmes de français et de mathématiques du cycle 2 (BO n°41 du 31 octobre 2024), partie CE2 (`src/data/programme-ce2.ts`). Sont marqués officiels les repères datés ou chiffrés : 90 mots par minute et un texte d'une vingtaine de lignes en fin d'année ; nombres au-delà de mille dès la période 1, jusqu'à 10 000 au plus tard en période 2 ; fractions d'unité à partir de la période 3 ; multiplication posée au plus tard en période 4 ; 15 résultats en 3 minutes, 15 égalités d'addition et 12 de multiplication en 1 minute en fin d'année.
- **Mathématiques** (`src/jeux/jeux-ce2-maths.tsx`), cinq nouveaux jeux :
  - « Les milliers » : le matériel de numération (avec plus de neuf unités d'un rang à partir de la ceinture verte), les écritures du programme (4 000 + 600 + 30 + 5, (4 × 1 000) + …, « 32 centaines et 2 milliers et 8 dizaines », en lettres selon l'orthographe rectifiée), la valeur des chiffres, ranger, la bande lacunaire, les paquets de cent ;
  - « Les fractions » : égalités (6/8 = 3/4, ?/8 = 1/2), comparer (même dénominateur, même numérateur, dénominateur multiple), additionner et soustraire, mesurer avec une bande unité graduée en quarts ou en dixièmes ;
  - « Les quatre opérations » : somme, différence, produit, multiple, pair ; la division inverse de la multiplication (7 × 13 = 91, donc 91 ÷ 7 = 13) ; la multiplication posée ; des problèmes du programme ;
  - « Longueurs et masses » : conversions (cm-mm, m-cm, m-dm, km-m, kg-g, t-kg, unités composées), l'unité qui convient, le périmètre ;
  - « Les figures » : carré, rectangle, losange, triangle rectangle, cercle (proposés avec les formes voisines), angles droits, aigus, obtus, rayon et diamètre, propriétés.
- **Calcul mental** : les procédures du CE2 (`PROCEDURES_CE2` dans `calcul-flash.ts`) : doubles et moitiés des listes du programme, décompositions de 60, multiples de 25, × 10 et × 100, ajouter 8 à 39, soustraire 9 à 39, × 4 et × 8, × des dizaines, 23 × 7. Les nombres de quatre chiffres s'écrivent avec une espace fine (4 635).
- **Jeux repris du CE1, à l'échelle du CE2** : le crocodile (nombres à quatre chiffres), la droite graduée (0 à 10 000), les opérations posées (jusqu'à 10 000) ; la boutique, l'heure, les problèmes, la lecture et la dictée suivent le chemin du CE1.
- **Français** (`src/jeux/jeux-ce2-francais.tsx`), quatre nouveaux jeux :
  - « Les verbes du 3e groupe » : faire, aller, dire, venir, pouvoir, voir, vouloir, prendre aux quatre temps (passé composé avec être accordé), l'infinitif, le radical et la terminaison ; les pièges ne sont jamais un temps qui conviendrait aussi (l'imparfait avec « hier », le présent avec « demain ») ;
  - « La phrase et les mots » : la forme négative, l'adverbe, le pronom qui remplace le groupe sujet, les paroles rapportées, les classes de mots ;
  - « Pluriels et féminins » : -al/-aux, -eau/-eaux, bijou, caillou… (et clou, trou au pluriel en -s), lecteur/lectrice, joyeux/joyeuse, les accords du groupe du nom ;
  - « Le sens des mots » : sens propre et sens figuré, niveaux de langue, préfixes et suffixes, gradation, mots génériques.
- **Voix** : l'enfant de CE2 lit. La voix dit une consigne générale (« Conjugue… », « Quel nombre est écrit ici ? ») ; la question précise est écrite à l'écran. Le nombre de phrases à enregistrer reste ainsi raisonnable.
- **Reste à faire au CE2** : des textes de lecture plus longs (une vingtaine de lignes) ; pour l'instant, « Lis et comprends » reprend les textes du CE1.

## CE2 : anglais, sciences, histoire-géographie (12 décembre 2026)

- **Anglais** (`jeux-anglais.tsx`, `anglaisCE2()` dans `programme-anglais.ts`) : les nombres jusqu'à 20, puis 50, puis 100 environ (repère officiel), avec le piège thirteen/thirty ; l'alphabet (« Touch the letter G. ») ; les jours de la semaine (« Today is Monday. », réponses en français) ; les émotions (six visages) ; « Where is the ball? » (in, on, under, behind, in front of, above). Les mots de la maternelle et du CP restent en révision.
- **Sciences et technologie** (`jeux-sciences-ce2.tsx`, `domaineSciencesCE2()`) : masses, contenances et durées (sabliers) ; grandir et se transformer (graine, chenille, chrysalide, têtard ; croissance avec ou sans mues) ; se déplacer et se nourrir (chaînes alimentaires, le sol vivant) ; le corps en mouvement (biceps, triceps, cœur et respiration, apprendre) ; l'ordinateur et les objets (pièces, recherche sur internet). Le robot du CE1 sert de révision.
- **Histoire-géographie** (`jeux-histoire-geo-ce2.tsx`, `domaineHistoireGeoCE2()`), dans l'ordre des périodes du programme :
  - « La Préhistoire » : Paléolithique et Néolithique (modes de vie, traces, art pariétal) ;
  - « Rome et la Gaule » : forum, thermes, amphithéâtre, aqueduc ; repères officiels 52 av. J.-C. (Alésia) et Auguste ; la Gaule romaine ;
  - « Le royaume de France » : 987 Hugues Capet, le sacre, Capétiens et Valois, la guerre de Cent Ans ; l'impôt, la monnaie, l'armée, la justice ;
  - « La carte de France » : les cinq premières agglomérations, les massifs, les cinq grands fleuves, les densités, et le Maroni pour la Guyane ;
  - « Se loger, travailler » : centre ancien, quartier récent, grand ensemble, lotissement ; usine, paysage agricole, zone commerciale, quartier d'affaires, stations littorale et de montagne.
- **Carte de France** : `src/ui/carte-france.ts` est généré par `scripts/generer-carte-france.mjs` (Natural Earth, projection conique conforme), comme le planisphère. Les fleuves, villes et massifs y sont placés une fois pour toutes.

