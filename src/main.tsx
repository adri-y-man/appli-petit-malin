import { render } from "preact";
import { App } from "./app";
import { chargerVoix } from "./audio/voix";
import "./ui/styles.css";

void chargerVoix();
render(<App />, document.getElementById("app")!);
