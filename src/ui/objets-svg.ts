// Les objets à compter, style « v3 » validé le 10 décembre 2026 : volumes à la
// Fluent Emoji (ombre légère à l'opposé de la lumière, reflet), contour fin,
// couleurs de l'appli. Généré depuis la planche de comparaison ; chaque dessin
// tient dans un carré 64 × 64.

import { OBJETS_LECTURE } from "./objets-lecture";
import { OBJETS_NOUVEAUX } from "./objets-nouveaux";

const E = "#1f2a3c";
const OPA = 0.4; // ombre discrète : l'enfant reconnaît d'abord la forme
const f = `stroke="${E}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const etoile = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5,
      d = k % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

const faire = () => {
  const corps = (d: string, couleur: string, ombre: string, n = "", dessus = "") => `<clipPath id="k-ID${n}"><path d="${d}"/></clipPath><path d="${d}" fill="${couleur}"/><g clip-path="url(#k-ID${n})" opacity="${OPA}">${ombre}</g>${dessus && `<g clip-path="url(#k-ID${n})">${dessus}</g>`}<path d="${d}" fill="none" ${f}/>`;
  const reflet = (x: number, y: number, rx: number, ry: number, a = 25, o = 0.55) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="#fff" opacity="${o}"/>`;
  const ETOILE = etoile(32, 34, 25, 12);
  return {
  pomme: `<path d="M32 21c0-6 1-10 4-13" fill="none" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>${corps("M32 20c-4-4-14-5-19 1-6 7-4 20 2 28 4 6 10 9 17 6 7 3 13 0 17-6 6-8 8-21 2-28-5-6-15-5-19-1z", "#e0453a", `<circle cx="46" cy="50" r="24" fill="#bf342b"/>`)}${reflet(20, 30, 3.5, 7)}<path d="M35 14c5-6 13-6 16-3-3 5-10 7-16 3z" fill="#5cbf60" ${f}/><path d="M37 13c4-1 8-2 11-2" fill="none" stroke="#3a9a46" stroke-width="1.4" stroke-linecap="round"/>`,
  ballon: `<path d="M32 54c-3 3 3 5 0 9" fill="none" ${f}/><path d="M29 50h6l-3 4z" fill="#2f6cc7" ${f}/>${corps("M32 6c-11 0-19 9-19 20 0 12 9 21 19 24 10-3 19-12 19-24 0-11-8-20-19-20z", "#4a8be8", `<circle cx="46" cy="38" r="22" fill="#2f6cc7"/>`)}${reflet(23, 19, 3.5, 7.5)}`,
  poisson: `<path d="M46 32l13-11v22z" fill="#e8743b" ${f}/><path d="M23 23c3-8 11-10 16-6l-3 6z" fill="#f6c343" ${f}/>${corps("M6 32c6-10 18-14 30-10 5 2 9 5 11 10-2 5-6 8-11 10-12 4-24 0-30-10z", "#f29a3a", `<ellipse cx="28" cy="45" rx="26" ry="9" fill="#dc7a22"/>`, "", `<path d="M27 16c-4 9-4 23 0 32M37 18c-3 8-3 20 0 28" fill="none" stroke="#fff" stroke-width="4.5"/>`)}<path d="M13 37c3 1 5 1 7 0" fill="none" ${f}/><circle cx="16" cy="29" r="4.2" fill="#fff" ${f}/><circle cx="16.8" cy="29.5" r="2.4" fill="${E}"/><circle cx="17.6" cy="28.6" r=".8" fill="#fff"/>`,
  etoile: `<polygon points="${ETOILE}" fill="${E}" stroke="${E}" stroke-width="7.6" stroke-linejoin="round"/><polygon points="${ETOILE}" fill="#f6c343" stroke="#f6c343" stroke-width="5" stroke-linejoin="round"/><clipPath id="k-ID"><polygon points="${ETOILE}"/></clipPath><path d="M32 34L60 20V64H0z" fill="#e3a51f" opacity="${OPA}" clip-path="url(#k-ID)"/>${reflet(26, 24, 2.5, 5, 30, 0.6)}`,
  fraise: `${corps("M32 58c-10-4-20-16-20-28 0-8 8-11 20-11s20 3 20 11c0 12-10 24-20 28z", "#e5383b", `<circle cx="48" cy="48" r="22" fill="#c4262b"/>`)}${[[24,30],[32,28],[40,30],[20,38],[28,37],[36,37],[44,38],[26,45],[34,46],[30,53]].map(([x, y]) => `<path d="M${x} ${y - 2}c1.2 1 1.2 3 0 4-1.2-1-1.2-3 0-4z" fill="#ffe08a"/>`).join("")}${reflet(19, 31, 2.5, 5, 20, 0.5)}<path d="M19 21l7-2-2-7 8 5 8-5-2 7 7 2-9 4h-8z" fill="#5cbf60" ${f}/><path d="M32 17v-6" stroke="#3a9a46" stroke-width="2.5" stroke-linecap="round"/>`,
  carotte: `<path d="M46 15c1-6 5-11 11-11-1 5-4 10-9 12z" fill="#5cbf60" ${f}/><path d="M48 18c5-3 11-2 13 1-4 3-9 3-13 0z" fill="#3a9a46" ${f}/>${corps("M47 16c4 4 3 9 0 12L17 57c-2 2-6-1-4-4l21-34c3-4 9-5 13-3z", "#f29a3a", `<path d="M52 22L20 62h20z" fill="#dc7a22"/>`)}<path d="M27 34l4 2.5M21 43l3.5 2M35 23l4 2.5" fill="none" stroke="#c4621a" stroke-width="1.8" stroke-linecap="round"/>${reflet(36, 22, 1.8, 5, 40, 0.5)}`,
  coccinelle: `<path d="M27 9c-2-3-5-4-7-3M37 9c2-3 5-4 7-3" fill="none" ${f}/><circle cx="20" cy="6" r="1.6" fill="${E}"/><circle cx="44" cy="6" r="1.6" fill="${E}"/><circle cx="32" cy="16" r="8" fill="${E}"/>${corps("M32 16a21 21 0 1 0 .01 0z", "#e0453a", `<circle cx="46" cy="50" r="22" fill="#bf342b"/>`)}<path d="M32 16v42" ${f}/><circle cx="22" cy="31" r="4" fill="${E}"/><circle cx="42" cy="31" r="4" fill="${E}"/><circle cx="23" cy="45" r="3.5" fill="${E}"/><circle cx="41" cy="45" r="3.5" fill="${E}"/>${reflet(20, 23, 2.5, 4.5, 40, 0.6)}<circle cx="29" cy="13" r="1.6" fill="#fff"/><circle cx="35" cy="13" r="1.6" fill="#fff"/>`,
  papillon: `<path d="M31 30C24 14 8 10 8 22c0 8 10 12 23 10z" fill="#8c60d6" ${f}/><path d="M29 29C23 18 13 16 13 23c0 5 7 7 16 6z" fill="#9b6fe0"/><path d="M33 30c7-16 23-20 23-8 0 8-10 12-23 10z" fill="#8c60d6" ${f}/><path d="M35 29c6-11 16-13 16-6 0 5-7 7-16 6z" fill="#9b6fe0"/><path d="M31 34c-12 0-18 6-16 13 2 6 10 5 16-7z" fill="#ee9cc0" ${f}/><path d="M29 36c-8 1-11 5-10 9 2 3 6 2 10-5z" fill="#f2a6c8"/><path d="M33 34c12 0 18 6 16 13-2 6-10 5-16-7z" fill="#ee9cc0" ${f}/><path d="M35 36c8 1 11 5 10 9-2 3-6 2-10-5z" fill="#f2a6c8"/><circle cx="18" cy="22" r="2.4" fill="#fff" opacity=".85"/><circle cx="46" cy="22" r="2.4" fill="#fff" opacity=".85"/><rect x="29.6" y="20" width="4.8" height="28" rx="2.4" fill="${E}"/><path d="M31 21c-2-6-5-9-8-10M33 21c2-6 5-9 8-10" fill="none" ${f}/><circle cx="23" cy="11" r="1.6" fill="${E}"/><circle cx="41" cy="11" r="1.6" fill="${E}"/>`,
  champignon: `${corps("M24 38c0 8-1 14 1 18 4 3 10 3 14 0 2-4 1-10 1-18z", "#f6ecd9", `<path d="M34 36h10v24H34z" fill="#e3d3b5"/>`)}${corps("M6 38c0-16 12-28 26-28s26 12 26 28c-8 3-44 3-52 0z", "#e0453a", `<circle cx="52" cy="44" r="26" fill="#bf342b"/>`, "b")}<ellipse cx="20" cy="25" rx="4.5" ry="3.8" fill="#fff"/><ellipse cx="36" cy="18" rx="3.8" ry="3.2" fill="#fff"/><ellipse cx="46" cy="30" rx="4.2" ry="3.6" fill="#fff" opacity=".9"/><ellipse cx="30" cy="31" rx="3.2" ry="2.8" fill="#fff"/>${reflet(14, 28, 1.8, 4, 30, 0.5)}`,
  nounours: `<circle cx="16" cy="17" r="8" fill="#b5794a" ${f}/><circle cx="48" cy="17" r="8" fill="#b5794a" ${f}/><circle cx="16" cy="17" r="3.8" fill="#e2b48a"/><circle cx="48" cy="17" r="3.8" fill="#e2b48a"/>${corps("M32 14a22 22 0 1 0 .01 0z", "#b5794a", `<circle cx="48" cy="52" r="24" fill="#9a6238"/>`)}<ellipse cx="32" cy="44" rx="10" ry="8" fill="#e2b48a"/><ellipse cx="22" cy="42" rx="3.5" ry="2.2" fill="#f2a6a0" opacity=".7"/><ellipse cx="42" cy="42" rx="3.5" ry="2.2" fill="#f2a6a0" opacity=".7"/><ellipse cx="32" cy="40" rx="4" ry="3" fill="${E}"/><ellipse cx="31" cy="39" rx="1.4" ry=".8" fill="#fff" opacity=".8"/><circle cx="24" cy="31" r="2.8" fill="${E}"/><circle cx="40" cy="31" r="2.8" fill="${E}"/><circle cx="25" cy="30" r=".9" fill="#fff"/><circle cx="41" cy="30" r=".9" fill="#fff"/><path d="M28 47c2 2 6 2 8 0" fill="none" ${f}/>${reflet(20, 24, 2.5, 5, 40, 0.35)}`,
};
};

/** Les 10 premiers objets, les 33 de la planche des nouveaux dessins et les 20 de « Dessins pour lire ». */
export const OBJETS_SVG = { ...faire(), ...OBJETS_NOUVEAUX, ...OBJETS_LECTURE };
export type ObjetDessin = keyof typeof OBJETS_SVG;
/** Les 10 premiers objets (des jeux ont un mot ou une syllabe pour chacun). */
export type ObjetDeBase = keyof ReturnType<typeof faire>;

let compteur = 0;
/** Contenu SVG d'un objet, avec des identifiants de masque uniques dans la page. */
export function contenuObjet(id: ObjetDessin): string {
  compteur += 1;
  return OBJETS_SVG[id].replaceAll("k-ID", `obj${compteur}-`);
}
