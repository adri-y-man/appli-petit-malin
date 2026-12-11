/** Des confettis de la couleur de la ceinture (et quelques touches de couleur en plus). */
export function Confettis({ couleur }: { couleur: string }) {
  const teintes = [couleur, couleur, "#e8743b", "#4a8be8", "#f6c343", "#2f9e6e"];
  return (
    <div class="confettis" aria-hidden="true">
      {Array.from({ length: 36 }, (_, k) => (
        <i key={k} style={{ left: `${(k * 37) % 100}%`, background: teintes[k % teintes.length], animationDelay: `${(k % 9) * 0.12}s`, animationDuration: `${2.2 + (k % 5) * 0.35}s`, transform: `rotate(${k * 29}deg)` }} />
      ))}
    </div>
  );
}
