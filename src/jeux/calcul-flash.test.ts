import { describe, expect, it } from "vitest";
import { PROCEDURES, PROCEDURES_CE1, PROCEDURES_PAR_CEINTURE, serie } from "./calcul-flash";

/** Remplace « ? » par la réponse et vérifie que l'égalité est vraie. */
function egaliteVraie(enonce: string, reponse: number): boolean {
  const t = enonce.replace("?", String(reponse)).replace(/−/g, "-");
  let m = t.match(/^le double de (\d+) = (\d+)$/i);
  if (m) return 2 * Number(m[1]) === Number(m[2]);
  m = t.match(/^la moitié de (\d+) = (\d+)$/i);
  if (m) return Number(m[1]) === 2 * Number(m[2]);
  const [g, d] = t.split(" = ");
  const val = (s: string) => {
    const x = s.match(/^(\d+) ([+×-]) (\d+)$/);
    if (!x) return Number(s);
    return x[2] === "+" ? Number(x[1]) + Number(x[3]) : x[2] === "×" ? Number(x[1]) * Number(x[3]) : Number(x[1]) - Number(x[3]);
  };
  return val(g) === val(d);
}

// Générateur pseudo-aléatoire reproductible pour les tests.
function graine(s: number) {
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

describe("Calcul flash", () => {
  it("chaque procédure produit des égalités justes, entre 0 et 100 au CP, 1 000 au CE1 et 10 000 au CE2", () => {
    const r = graine(42);
    const duCP = new Set(Object.values(PROCEDURES_PAR_CEINTURE).flat());
    const avantCE2 = new Set([...duCP, ...Object.values(PROCEDURES_CE1).flat()]);
    for (const [id, p] of Object.entries(PROCEDURES)) {
      for (let i = 0; i < 300; i++) {
        const qn = p.generer(r);
        expect(qn.enonce, id).toContain("?");
        expect(Number.isInteger(qn.reponse), qn.enonce).toBe(true);
        expect(qn.reponse, qn.enonce).toBeGreaterThanOrEqual(0);
        expect(qn.reponse, qn.enonce).toBeLessThanOrEqual(duCP.has(id) ? 100 : avantCE2.has(id) ? 1000 : 10000);
        // Au CE2, les milliers sont séparés par une espace fine (4 635) : on la retire pour vérifier le calcul.
        expect(egaliteVraie(qn.enonce.replace(/\u202f/g, ""), qn.reponse), `${qn.enonce} → ${qn.reponse}`).toBe(true);
      }
    }
  });

  it("« passer la dizaine » franchit vraiment la dizaine", () => {
    const r = graine(7);
    for (let i = 0; i < 300; i++) {
      const qn = PROCEDURES["passer-dizaine"].generer(r);
      const [n, k] = qn.enonce.match(/\d+/g)!.map(Number);
      expect(Math.floor((n + k) / 10)).toBeGreaterThan(Math.floor(n / 10));
    }
  });

  it("une série suit les procédures de la ceinture, sans doublon d'affilée", () => {
    const s = serie("jaune", 30, graine(3));
    expect(s).toHaveLength(30);
    for (const qn of s) expect(PROCEDURES_PAR_CEINTURE.jaune).toContain(qn.procedure);
    for (let i = 1; i < s.length; i++) expect(s[i].enonce).not.toBe(s[i - 1].enonce);
  });
});

describe("variantes du calcul", () => {
  const r = (() => {
    let s = 3;
    return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  })();
  it("équations : le nombre à trouver est un terme, et l'égalité est juste", () => {
    for (const c of ["jaune", "orange", "verte", "bleue", "noire", "rouge"] as const)
      for (const q of serie(c, 30, r, "equations")) {
        expect(egaliteVraie(q.enonce, q.reponse), q.enonce).toBe(true);
        if (/^\d+ [+−] \d+ = \?$/.test(q.enonce)) throw new Error(`pas une équation : ${q.enonce}`);
      }
  });
  it("deux termes : seulement a + b = ? ou a − b = ?", () => {
    for (const c of ["jaune", "orange", "verte", "bleue", "noire"] as const)
      for (const q of serie(c, 30, r, "deux-termes")) expect(q.enonce).toMatch(/^\d+ [+−] \d+ = \?$/);
  });

  it("CE1 : les procédures de chaque ceinture existent, et la série reste au CE1", () => {
    for (const procs of Object.values(PROCEDURES_CE1)) for (const id of procs) expect(PROCEDURES[id], id).toBeDefined();
    const r = graine(7);
    for (const q of serie("orange", 60, r, undefined, "CE1")) expect(PROCEDURES_CE1.orange).toContain(q.procedure);
    for (const q of serie("bleue", 60, r, "equations", "CE1")) expect(egaliteVraie(q.enonce, q.reponse), q.enonce).toBe(true);
  });
});
