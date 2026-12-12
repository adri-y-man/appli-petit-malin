// Génère les fichiers audio de la voix du renard avec Google Cloud Text-to-Speech.
//   npm run voix              → génère les phrases manquantes
//   npm run voix -- --liste   → affiche seulement les phrases et leur clé
//   Les fichiers qui ne correspondent plus à aucune phrase sont supprimés.
// La clé d'API est lue dans la variable d'environnement GOOGLE_TTS_API_KEY.
// Les fichiers vont dans public/voix/<clé>.mp3 et la liste dans public/voix/manifest.json.
import { existsSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { toutesLesPhrases } from "../src/audio/phrases";
import { cleVoix, estAnglais, sansLangue } from "../src/audio/voix";

const DOSSIER = "public/voix";
const VOIX = process.env.VOIX ?? "fr-FR-Chirp3-HD-Leda";
/** Les phrases en anglais (préfixe « en| ») : voix anglaise britannique, un peu plus lente. */
const VOIX_EN = process.env.VOIX_EN ?? "en-GB-Chirp3-HD-Leda";
const URL_API = "https://texttospeech.googleapis.com/v1/text:synthesize";

async function synthetiser(phrase: string): Promise<Buffer> {
  const anglais = estAnglais(phrase);
  const texte = sansLangue(phrase);
  const r = await fetch(URL_API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": process.env.GOOGLE_TTS_API_KEY ?? process.env.GOOGLE_TTS_KEY ?? "" },
    body: JSON.stringify({
      input: { text: texte },
      voice: anglais ? { languageCode: "en-GB", name: VOIX_EN } : { languageCode: "fr-FR", name: VOIX },
      audioConfig: { audioEncoding: "MP3", speakingRate: anglais ? 0.85 : 0.92 },
    }),
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const { audioContent } = (await r.json()) as { audioContent: string };
  return Buffer.from(audioContent, "base64");
}

const phrases = toutesLesPhrases();
if (process.argv.includes("--liste")) {
  for (const p of phrases) console.log(cleVoix(p), p);
  process.exit(0);
}
mkdirSync(DOSSIER, { recursive: true });
let nouvelles = 0;
for (const p of phrases) {
  const fichier = `${DOSSIER}/${cleVoix(p)}.mp3`;
  if (existsSync(fichier)) continue;
  writeFileSync(fichier, await synthetiser(p));
  nouvelles++;
}
// Supprime les fichiers dont la phrase n'existe plus.
const utiles = new Set(phrases.map((p) => cleVoix(p)));
let supprimes = 0;
for (const f of readdirSync(DOSSIER).filter((f) => f.endsWith(".mp3"))) {
  if (!utiles.has(f.slice(0, -4))) {
    unlinkSync(`${DOSSIER}/${f}`);
    supprimes++;
  }
}
const presentes = readdirSync(DOSSIER).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4));
writeFileSync(`${DOSSIER}/manifest.json`, JSON.stringify(presentes.sort()));
console.log(`${phrases.length} phrases, ${nouvelles} nouvelles, ${supprimes} supprimées, ${presentes.length} fichiers.`);
