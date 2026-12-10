import { defineConfig } from "vitest/config";
import preact from "@preact/preset-vite";

// base "./" : les chemins restent relatifs, pour que l'appli fonctionne aussi bien
// sur un site de test que dans l'appli Android ou iPhone (Capacitor).
export default defineConfig({
  base: "./",
  plugins: [preact()],
  test: {
    globals: true,
    environment: "jsdom",
  },
});
