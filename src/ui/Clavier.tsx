import { useEffect } from "preact/hooks";

/** Pavé numérique tactile, utilisable aussi au clavier de l'ordinateur. */
export function Clavier({ valeur, onChange, onValider, desactive = false }: { valeur: string; onChange: (v: string) => void; onValider: () => void; desactive?: boolean }) {
  const ajouter = (c: string) => {
    if (!desactive && valeur.length < 3) onChange(valeur + c);
  };
  const effacer = () => !desactive && onChange(valeur.slice(0, -1));
  const valider = () => !desactive && valeur !== "" && onValider();

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) ajouter(e.key);
      else if (e.key === "Backspace") effacer();
      else if (e.key === "Enter") valider();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  return (
    <div class="clavier">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((c) => (
        <button type="button" key={c} class="touche" onClick={() => ajouter(c)} disabled={desactive}>
          {c}
        </button>
      ))}
      <button type="button" class="touche" onClick={effacer} aria-label="Effacer" disabled={desactive}>
        ⌫
      </button>
      <button type="button" class="touche" onClick={() => ajouter("0")} disabled={desactive}>
        0
      </button>
      <button type="button" class="touche ok" onClick={valider} disabled={desactive || valeur === ""}>
        OK
      </button>
    </div>
  );
}
