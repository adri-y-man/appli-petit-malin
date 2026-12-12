// Génère src/ui/carte-france.ts : la France métropolitaine (Natural Earth 1:50 000 000),
// ses voisins (1:110 000 000), les cinq premières agglomérations, les massifs et les grands fleuves.
import fs from "fs";
import * as topo from "topojson-client";
import { geoConicConformal, geoPath } from "d3-geo";
const t50 = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-50m.json"));
const t110 = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-110m.json"));
const pays50 = topo.feature(t50, t50.objects.countries).features;
const pays110 = topo.feature(t110, t110.objects.countries).features;
const fr = pays50.find((f) => f.properties.name === "France");
const metro = { type: "MultiPolygon", coordinates: fr.geometry.coordinates.filter((p) => p[0][0][0] > -6 && p[0][0][0] < 10 && p[0][0][1] > 41) };
const proj = geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[18, 12], [282, 282]], metro);
const chemin = geoPath(proj).digits(1);
const voisins = ["Belgium", "Luxembourg", "Germany", "Switzerland", "Italy", "Spain", "Andorra", "United Kingdom", "Netherlands", "Austria"];
const V = pays50.filter((f) => voisins.includes(f.properties.name)).map((f) => chemin(f)).join("");
const pt = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v * 10) / 10);
const ligne = (pts) => "M" + pts.map(([lo, la]) => pt(lo, la).join(" ")).join("L");
const FLEUVES = {
  seine: ligne([[4.72, 47.48], [4.4, 47.9], [4.07, 48.3], [3.4, 48.48], [2.95, 48.53], [2.35, 48.85], [2.1, 48.95], [1.5, 49.08], [1.1, 49.44], [0.6, 49.4], [0.15, 49.47]]),
  loire: ligne([[4.22, 44.84], [4.05, 45.4], [4.07, 46.04], [3.65, 46.6], [3.16, 46.99], [2.9, 47.4], [2.4, 47.8], [1.9, 47.9], [1.33, 47.59], [0.69, 47.39], [0.0, 47.26], [-0.55, 47.4], [-1.55, 47.22], [-2.2, 47.28]]),
  garonne: ligne([[0.72, 42.85], [0.73, 43.2], [1.2, 43.4], [1.44, 43.6], [1.1, 44.0], [0.62, 44.2], [0.15, 44.45], [-0.58, 44.84], [-0.8, 45.2], [-1.15, 45.6]]),
  rhone: ligne([[6.15, 46.2], [5.8, 46.0], [5.4, 45.9], [4.83, 45.76], [4.8, 45.3], [4.89, 44.93], [4.7, 44.4], [4.8, 43.95], [4.63, 43.68], [4.7, 43.35]]),
  rhin: ligne([[7.59, 47.56], [7.55, 47.9], [7.75, 48.58], [8.23, 48.97]]),
};
const VILLES = { paris: pt(2.35, 48.86), lyon: pt(4.83, 45.76), marseille: pt(5.37, 43.3), lille: pt(3.06, 50.63), toulouse: pt(1.44, 43.6) };
const MASSIFS = { alpes: pt(6.5, 45.2), pyrenees: pt(0.6, 42.75), "massif-central": pt(2.9, 45.3), jura: pt(5.95, 46.65), vosges: pt(7.05, 48.1), corse: pt(9.05, 42.15) };
const DENSITES = { forte: [pt(2.35, 48.86), pt(3.06, 50.63), pt(4.83, 45.76)], faible: [pt(2.3, 46.1), pt(6.3, 44.6), pt(3.4, 44.5)] };
const ts = `// Carte de France générée par un script (scripts/generer-carte-france.mjs) à partir des données
// Natural Earth (domaine public, via world-atlas) : contour au 1:50 000 000, projection conique
// conforme, cadre 300 × 300. Les fleuves sont tracés par leurs villes principales.
// Ne pas modifier à la main.

export const FRANCE_METRO = ${JSON.stringify(chemin(metro))};
export const VOISINS = ${JSON.stringify(V)};
export const FLEUVES_FR = ${JSON.stringify(FLEUVES)} as const;
export const VILLES_FR = ${JSON.stringify(VILLES)} as const;
export const MASSIFS_FR = ${JSON.stringify(MASSIFS)} as const;
export const DENSITES_FR = ${JSON.stringify(DENSITES)} as const;
`;
fs.writeFileSync(process.env.SORTIE ?? new URL("../src/ui/carte-france.ts", import.meta.url), ts);
console.log(ts.length);
