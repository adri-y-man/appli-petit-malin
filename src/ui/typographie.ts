// Typographie française dans toute l'appli : une espace insécable avant « ? ! : ; »
// et à l'intérieur des guillemets « », pour qu'aucun signe ne se retrouve seul
// en début de ligne. Appliquée à tous les textes affichés, au fil des changements.

const AVANT_SIGNE = / ([?!:;»])/g;
const APRES_GUILLEMET = /« /g;

function corriger(noeud: Node) {
  if (noeud.nodeType === Node.TEXT_NODE) {
    const t = noeud.nodeValue ?? "";
    if (t.includes(" ") && /[ ]([?!:;»])|« /.test(t)) {
      const c = t.replace(AVANT_SIGNE, " $1").replace(APRES_GUILLEMET, "« ");
      if (c !== t) noeud.nodeValue = c;
    }
    return;
  }
  if (noeud.nodeType !== Node.ELEMENT_NODE) return;
  const nom = (noeud as Element).nodeName;
  if (nom === "SCRIPT" || nom === "STYLE" || nom === "TEXTAREA") return;
  noeud.childNodes.forEach(corriger);
}

export function typographieFrancaise(racine: Node = document.body) {
  corriger(racine);
  new MutationObserver((changements) => {
    for (const c of changements) {
      if (c.type === "characterData") corriger(c.target);
      else c.addedNodes.forEach(corriger);
    }
  }).observe(racine, { subtree: true, childList: true, characterData: true });
}
