// Écrit docs/voix-a-generer.md : les phrases que l'appli peut dire et qui n'ont pas
// encore de fichier audio dans public/voix/, et les fichiers devenus inutiles.
//   npm run voix:manquantes
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { toutesLesPhrases } from "../src/audio/phrases";
import { cleVoix } from "../src/audio/voix";

const DOSSIER = "public/voix";
const phrases = toutesLesPhrases();
const manquantes = phrases.filter((p) => !existsSync(`${DOSSIER}/${cleVoix(p)}.mp3`));
const utiles = new Set(phrases.map(cleVoix));
const inutiles = readdirSync(DOSSIER).filter((f) => f.endsWith(".mp3") && !utiles.has(f.slice(0, -4)));
const date = new Date().toISOString().slice(0, 10);
const md = `# Voix du renard : phrases à générer

Fichier écrit par \`npm run voix:manquantes\` (dernière mise à jour : ${date}). **Ne pas modifier à la main.**

**Pour la session voix** : récupérer la branche \`nouvelle-appli\`, puis lancer \`npm run voix\`.
Le script génère toutes les phrases ci-dessous, et seulement elles (celles qui ont déjà
un fichier dans \`public/voix/\` sont ignorées), puis met à jour \`public/voix/manifest.json\`.
Relancer ensuite \`npm run voix:manquantes\` : la liste doit être vide.

Les phrases marquées **(anglais)** commencent par \`en|\` dans le code : le script les génère
avec la voix anglaise \`en-GB-Chirp3-HD-Leda\` (variable \`VOIX_EN\` pour en changer), sans le préfixe.

- Phrases que l'appli peut dire : ${phrases.length}
- **Phrases sans fichier audio : ${manquantes.length}**
- Fichiers audio qui ne servent plus (phrases retirées ou réécrites) : ${inutiles.length}

## Phrases sans fichier audio

${manquantes.length ? manquantes.map((p) => `- \`${cleVoix(p)}\` ${p.startsWith("en|") ? `**(anglais)** ${p.slice(3)}` : p}`).join("\n") : "Aucune : tout est généré."}

## Fichiers qui ne servent plus

Ils peuvent être supprimés de \`public/voix/\` (puis relancer \`npm run voix\` pour refaire le manifeste).

${inutiles.length ? inutiles.map((f) => `- ${f}`).join("\n") : "Aucun."}
`;
writeFileSync("docs/voix-a-generer.md", md);
console.log(`${manquantes.length} phrases à générer, ${inutiles.length} fichiers inutiles → docs/voix-a-generer.md`);
