// Génère src/ui/planisphere.ts (continents, France, globe) à partir des données Natural Earth.
// Script ponctuel, hors de l'appli : à lancer depuis un dossier où sont installés
//   npm i world-atlas@2 topojson-client@3 d3-geo@3 polygon-clipping@0.15
// avec : node <chemin>/scripts/generer-planisphere.mjs
import fs from "fs";
import * as topo from "topojson-client";
import { geoNaturalEarth1, geoPath, geoCentroid, geoOrthographic } from "d3-geo";
import pc from "polygon-clipping";
const t = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-110m.json"));
const pays = topo.feature(t, t.objects.countries).features;
function continent(f) {
  const n = f.properties.name; const [lon, lat] = geoCentroid(f);
  if (n === "Antarctica" || lat < -60) return "antarctique";
  if (["Fiji"].includes(n)) return "oceanie";
  if (lon < -25 || n === "Greenland") return "amerique";
  if (["Australia", "New Zealand", "Papua New Guinea", "Solomon Is.", "Vanuatu", "New Caledonia"].includes(n)) return "oceanie";
  if (["Turkey", "Cyprus", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan", "Israel", "Palestine", "Lebanon", "Syria", "Jordan", "Iraq", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar", "Kuwait", "Iran"].includes(n)) return "asie";
  if (n === "Madagascar") return "afrique";
  if (n === "Russia") return "russie";
  if (lat < 36 && lon > -20 && lon < 52) return "afrique";
  if (lon >= -25 && lon < 45 && lat >= 35) return "europe";
  return "asie";
}
const proj = geoNaturalEarth1().fitExtent([[2, 2], [358, 182]], { type: "Sphere" });
// Projection point par point : les contours du fichier sont déjà coupés à l'antiméridien.
const plan = (poly) => poly.map((r) => r.map(([lon, lat]) => proj([Math.max(-179.99, Math.min(179.99, lon)), lat])));
// Un contour qui traverse l'antiméridien (Russie, Fidji) est déroulé puis recoupé à 180°.
const boite = (a, b) => [[[a, -89.9], [b, -89.9], [b, 89.9], [a, 89.9], [a, -89.9]]];
function coupe(p) {
  const saute = p.some((r) => r.some(([lon], i) => i && Math.abs(lon - r[i - 1][0]) > 180));
  if (!saute) return [p];
  const deroule = p.map((r) => r.map(([lon, lat]) => [lon < 0 ? lon + 360 : lon, lat]));
  const ouest = pc.intersection([deroule], boite(-180, 180));
  const est = pc.intersection([deroule], boite(180, 540)).map((q) => q.map((r) => r.map(([lon, lat]) => [lon - 360, lat])));
  return [...ouest, ...est];
}
const groupes = {};
for (const f of pays) {
  const c = continent(f);
  const brut = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const polys = c === "antarctique" ? brut : brut.flatMap(coupe);
  if (c === "russie") {
    // À l'ouest de l'Oural (60° E environ), l'Europe ; à l'est, l'Asie.
    for (const p of polys) {
      for (const [cont, a, b] of [["europe", 0, 60], ["asie", 60, 180], ["asie", -180, 0]]) for (const q of pc.intersection([p], boite(a, b))) (groupes[cont] ??= []).push(plan(q));
    }
    continue;
  }
  // La Guyane fait partie de la France, mais elle est en Amérique.
  for (const p of polys) (groupes[c === "europe" && p[0][0][0] < -30 ? "amerique" : c] ??= []).push(plan(p));
}
const aire = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return s + x * y2 - x2 * y; }, 0) / 2);
const d = (polys) => polys.filter((p) => aire(p[0]) > 0.8).map((p) => p.map((r) => "M" + r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z").join("")).join("");
const out = {};
for (const [c, polys] of Object.entries(groupes)) out[c] = d(pc.union(...polys.map((p) => [p])));
const fr = pays.find((f) => f.properties.name === "France");
out.france = d(fr.geometry.coordinates.filter((p) => p[0][0][0] > -10 && p[0][0][0] < 12).map(plan));
const sphere = geoPath(proj).digits(1)({ type: "Sphere" });
const pt = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v * 10) / 10);
const POINTS = { atlantique: pt(-38, 12), pacifique: pt(-140, -5), indien: pt(78, -22), france: pt(2.5, 46.5), "asie-est": pt(115, 32), "asie-sud": pt(80, 23), europe: pt(12, 50), sahara: pt(10, 23), amazonie: pt(-62, -6), siberie: pt(105, 64), australie: pt(133, -25), antarctique: pt(40, -78), canada: pt(-100, 60),
  // CE1 : une ville très peuplée par continent, les montagnes, les fleuves, les forêts.
  tokyo: pt(139.7, 35.7), "le-caire": pt(31.2, 30), paris: pt(2.35, 48.85), "new-york": pt(-74, 40.7), sydney: pt(151.2, -33.9),
  andes: pt(-70, -22), alpes: pt(10, 46), atlas: pt(-4, 32), himalaya: pt(85, 29), rocheuses: pt(-113, 45),
  "fleuve-amazone": pt(-58, -3), mississippi: pt(-90, 33), nil: pt(31.5, 22), congo: pt(22, -1), indonesie: pt(113, 0) };
/** Les tropiques et les cercles polaires : les limites des trois grandes zones climatiques (ordonnées dans le dessin). */
const PARALLELES = { "tropique-nord": pt(0, 23.44)[1], "tropique-sud": pt(0, -23.44)[1], "polaire-nord": pt(0, 66.56)[1], "polaire-sud": pt(0, -66.56)[1] };

const lt = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json"));
const land = topo.feature(lt, lt.objects.land);
const geom = land.geometry ?? land.features[0].geometry;
const ortho = geoOrthographic().rotate([-15, -25]).fitExtent([[4, 4], [60, 60]], { type: "Sphere" }).precision(1.5);
const gros = { type: "MultiPolygon", coordinates: geom.coordinates.filter((p) => geoPath(ortho).area({ type: "Polygon", coordinates: p }) > 3) };
const globe = geoPath(ortho).digits(1)(gros);
const ts = `// Planisphère généré par un script à partir des données Natural Earth (domaine public, via le paquet
// world-atlas, échelle 1:110 000 000), projection « Natural Earth », cadre 360 × 184.
// Les continents suivent l'usage de l'école française : six continents, l'Amérique d'un seul tenant,
// l'Europe jusqu'à l'Oural. Ne pas modifier à la main.

export const SPHERE = ${JSON.stringify(sphere)};
export const CONTINENTS_SVG = {
${["afrique", "amerique", "antarctique", "asie", "europe", "oceanie"].map((c) => `  ${c}: ${JSON.stringify(out[c])},`).join("\n")}
} as const;
/** Le globe, vu au-dessus de l'Europe et de l'Afrique, dans un carré 64 × 64. */
export const GLOBE_TERRES = ${JSON.stringify(globe)};
export const FRANCE_SVG = ${JSON.stringify(out.france)};
/** Quelques lieux, en coordonnées du dessin. */
export const LIEUX = ${JSON.stringify(POINTS)} as const;
/** Les tropiques et les cercles polaires (ordonnées dans le dessin). */
export const PARALLELES = ${JSON.stringify(PARALLELES)} as const;
`;
fs.writeFileSync(process.env.SORTIE ?? new URL("../src/ui/planisphere.ts", import.meta.url), ts);
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), ts.length);
