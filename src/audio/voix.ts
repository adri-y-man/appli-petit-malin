// La voix du renard.
// Chaque phrase a une clé stable (empreinte du texte). Si le fichier audio
// généré existe (public/voix/<clé>.mp3, listé dans public/voix/manifest.json),
// on le joue. Sinon, on se rabat sur la voix du téléphone : pratique pour
// développer, avant que les fichiers soient générés.

/** Empreinte FNV-1a 32 bits du texte normalisé, en hexadécimal. */
export function cleVoix(texte: string): string {
  const t = texte.normalize("NFC").trim().replace(/\s+/g, " ");
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/**
 * Une phrase en anglais commence par « en| » : elle est générée avec une voix
 * anglaise (scripts/generer-voix.ts) et, en secours, dite par la voix anglaise
 * du téléphone. Le préfixe ne s'affiche jamais.
 */
export const EN = "en|";
export const estAnglais = (texte: string) => texte.startsWith(EN);
export const sansLangue = (texte: string) => (estAnglais(texte) ? texte.slice(EN.length) : texte);

let disponibles: Set<string> = new Set();
let audioEnCours: HTMLAudioElement | null = null;
let muet = false;

let chargement: Promise<void> | null = null;
let charge = false;

/** Charge la liste des fichiers générés. Sans manifeste, la voix du téléphone prend le relais. */
export function chargerVoix(base = "voix/"): Promise<void> {
  chargement ??= (async () => {
    try {
      const r = await fetch(`${base}manifest.json`);
      if (r.ok) disponibles = new Set((await r.json()) as string[]);
    } catch {
      disponibles = new Set();
    }
    charge = true;
  })();
  return chargement;
}

/** Numéro de la dernière phrase demandée : une phrase en attente est oubliée si une autre arrive. */
let derniere = 0;

export function couperSon(v: boolean) {
  muet = v;
  if (v) taire();
}

export function taire() {
  audioEnCours?.pause();
  audioEnCours = null;
  try {
    globalThis.speechSynthesis?.cancel();
  } catch {
    /* rien */
  }
}

/** Dit une phrase. N'attend pas la fin : l'enfant peut répondre pendant que le renard parle. */
export function dire(texte: string, base = "voix/") {
  if (muet || !texte) return;
  // Au tout début, la liste des fichiers n'est pas encore là : on l'attend (au plus 1,5 s)
  // plutôt que de faire parler la voix du téléphone.
  if (!charge && chargement) {
    const n = ++derniere;
    Promise.race([chargement, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (n === derniere) direMaintenant(texte, base);
    });
    return;
  }
  derniere++;
  direMaintenant(texte, base);
}

function direMaintenant(texte: string, base: string) {
  taire();
  const cle = cleVoix(texte);
  if (disponibles.has(cle)) {
    audioEnCours = new Audio(`${base}${cle}.mp3`);
    audioEnCours.play().catch(() => direAvecLeTelephone(texte));
    return;
  }
  direAvecLeTelephone(texte);
}

function direAvecLeTelephone(texte: string) {
  try {
    const s = globalThis.speechSynthesis;
    if (!s) return;
    const anglais = estAnglais(texte);
    const u = new SpeechSynthesisUtterance(sansLangue(texte));
    u.lang = anglais ? "en-GB" : "fr-FR";
    u.rate = anglais ? 0.85 : 0.95;
    const voix = s.getVoices().find((v) => v.lang.startsWith(anglais ? "en" : "fr"));
    if (voix) u.voice = voix;
    s.speak(u);
  } catch {
    /* pas de synthèse disponible : la consigne reste écrite à l'écran */
  }
}
