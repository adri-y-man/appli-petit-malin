import { render } from "preact";
import { App } from "./app";
import { chargerVoix } from "./audio/voix";
import { typographieFrancaise } from "./ui/typographie";
// Polices embarquées dans l'appli (alphabet latin seulement) : pas d'appel à un
// service extérieur, et l'appli fonctionne hors ligne.
import "@fontsource/grandstander/latin-700.css";
import "@fontsource/grandstander/latin-900.css";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/nunito/latin-900.css";
import "@fontsource/sora/latin-600.css";
import "@fontsource/sora/latin-700.css";
import "@fontsource/sora/latin-800.css";
import "@fontsource/andika/latin-400.css";
import "@fontsource/andika/latin-700.css";
import "./ui/styles.css";

void chargerVoix();
render(<App />, document.getElementById("app")!);
typographieFrancaise(document.getElementById("app")!);
