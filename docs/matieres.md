# Matrice des matières par classe

Proposition à valider (décembre 2026). Ce document fixe **quelles matières l'appli couvre dans chaque
classe**, comment elles se découpent en domaines de ceintures et d'où vient le contenu officiel.

## Matières retenues

L'utilisateur a demandé de **coller au plus près des programmes officiels**. Les nouveaux programmes
d'histoire-géographie et de sciences et technologie du cycle 2 couvrent le CP, le CE1 et le CE2 : ils
remplacent « Questionner le monde » (programme de 2015). L'appli suit donc les mêmes matières dans les trois classes.

| Classe | Matières |
|---|---|
| CP | Français · Mathématiques · Anglais · Sciences et technologie · Histoire-géographie |
| CE1 | Français · Mathématiques · Anglais · Sciences et technologie · Histoire-géographie |
| CE2 | Français · Mathématiques · Anglais · Sciences et technologie · Histoire-géographie |

## Sources (PDF dans le Drive)

| Matière | Texte | Classes couvertes |
|---|---|---|
| Français, Mathématiques | Programmes cycle 2, 2024 | CP, CE1, CE2 |
| Anglais | Langues vivantes cycle 2 (programme annuel) | CP, CE1, CE2 |
| Histoire-géographie | Nouveau programme cycle 2 | CP, CE1, CE2 |
| Sciences et technologie | Nouveau programme cycle 2 (arrêté de juin 2026) | CP, CE1, CE2 |
| Questionner le monde | Programme cycle 2 de 2015 (BO spécial n° 11) | remplacé par les deux programmes ci-dessus, gardé pour mémoire |

## Découpage en domaines de ceintures

Chaque domaine a ses 5 ceintures, puis la ceinture rouge. Les matières regroupent les domaines à l'écran.

| Matière | CP | CE1 | CE2 |
|---|---|---|---|
| Français | Lecture · Écriture | Lecture · Langue | Lecture · Langue |
| Mathématiques | Calcul mental · Nombres et problèmes | idem | idem |
| Anglais | Anglais | Anglais | Anglais |
| Sciences et technologie | Sciences (**fait**) | Sciences (**fait**) | Sciences |
| Histoire-géographie | Histoire-géo (**fait**) | Histoire-géo (**fait**) | Histoire-géo |
| **Total** | **7 domaines** | **7 domaines** | **7 domaines** |

## Contenu officiel par domaine

### CP — Histoire-géographie (implémenté, voir `docs/decisions.md`)

Histoire (toute l'année) :
- **Le temps de la nature** : jour et nuit, les saisons.
- **Le temps des humains** : les 7 jours, les 12 mois, les 24 heures, le calendrier, les outils pour
  mesurer le temps.
- **Situer des évènements** : avant / après, passé / présent / futur, arbre de famille, frise du temps.

Géographie (à partir de la période 4) :
- **Autour de l'école** : se repérer (devant, derrière, à gauche, à droite…), lire un plan simple, suivre
  un trajet.
- **Représenter le monde** : globe et planisphère, continents, océans Atlantique, Pacifique et Indien,
  Nord, Sud, Est, Ouest, situer la France.

Ceintures proposées : blanche jour, nuit et saisons · jaune jours de la semaine · orange mois et calendrier ·
verte avant / après et frise · bleue se repérer et lire un plan · marron continents, océans, points
cardinaux · rouge mélange chronométré.

### CP — Sciences et technologie (implémenté, voir `docs/decisions.md`)

- **La matière** : comparer des masses (plus lourd, plus léger), lire un thermomètre, l'eau solide ou
  liquide.
- **Le vivant** : vivant, non vivant, fabriqué par l'humain ; observer son environnement proche ; le
  protéger.
- **Le corps et la santé** : les familles d'aliments et leur origine, les parties du corps et les
  articulations, l'hygiène de vie (sommeil, temps d'écran).
- **Les objets** : objet fabriqué ou naturel, à quel besoin il répond.

Ceintures proposées : blanche vivant ou non vivant · jaune les parties du corps · orange les familles
d'aliments · verte plus lourd, plus léger · bleue glace ou eau, chaud ou froid · marron objets et besoins ·
rouge mélange chronométré.

### CE1 et CE2 — Histoire-géographie

| | CE1 | CE2 |
|---|---|---|
| Temps | années, décennies, siècles, millénaires ; les grandes périodes (Préhistoire, Antiquité, Moyen Âge, Temps modernes, époque contemporaine) ; les traces du passé | la Préhistoire ; Rome et la Gaule ; le royaume de France du X<sup>e</sup> au XV<sup>e</sup> siècle |
| Espace | la Terre est peuplée (une grande ville par continent, ville et village) ; les milieux de vie (3 zones climatiques, relief, fleuves et montagnes : Amazone, Mississippi, Nil, Andes, Alpes, Atlas, Himalaya, Rocheuses, Antarctique, Sahara) | la population de la France et ses 5 premières agglomérations ; massifs et fleuves (Garonne, Loire, Maroni, Rhin, Rhône, Seine) ; se loger, travailler |

### CE1 et CE2 — Sciences et technologie

| | CE1 | CE2 |
|---|---|---|
| Matière | la balance ; les changements d'état de l'eau ; l'air est une matière | masses, contenances, durées |
| Vivant | la nutrition, les cinq sens ; l'alimentation équilibrée ; les dents | la reproduction, la locomotion ; les muscles |
| Objets | les parties d'un objet technique ; le circuit électrique, conducteurs et isolants ; le robot | le numérique |

### Anglais (CP, CE1, CE2)

- **CP et CE1** : tout à l'oral, niveau pré-A1. L'enfant reconnaît des consignes, les jours, les nombres,
  des mots courants, et montre qu'il a compris par un geste ou en associant ce qu'il entend à une image.
  Thèmes du programme : saluer, consignes, jours, nombres, couleurs, *I like / I don't like*, la nourriture,
  les émotions, *Where is…?*
- **CE2** : premiers mots lus et écrits, toujours à partir de ce qui est connu à l'oral.
- Les trois jeux déjà faits (Où est… ?, couleurs, nombres) collent à « associer l'oral à une image ». Il
  manque les jours, les salutations, *I like*, la nourriture et les émotions : ils feront les ceintures
  suivantes.

## Règles communes aux nouvelles matières

Les nouvelles matières (sciences, histoire-géographie) suivent les mêmes règles que l'anglais :
- **pas dans le test de départ** : elles reposent sur des connaissances apprises en classe ; l'enfant commence à la ceinture blanche ;
- **pas dans le rythme global** : l'espace parent affiche « à son rythme » ;
- **une par jour sur le chemin**, à tour de rôle avec l'anglais ;
- **tout est lu à voix haute**, pour qu'un enfant de CP qui lit encore peu puisse jouer seul.

## Ordre d'implémentation (validé)

1. Sciences et technologie du CP : **fait**.
2. Histoire-géographie du CP : **fait**.
3. Sciences et histoire-géographie du CE1 : **fait**.
4. Le CE2 : français et mathématiques **faits** ; anglais repris du CE1 ; sciences et histoire-géographie en cours.
