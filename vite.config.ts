import { defineConfig } from "vite";

// Usa caminho relativo por padrão e suporta subdiretório no GitHub Pages automaticamente
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
