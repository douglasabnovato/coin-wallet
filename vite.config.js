/* Build com Vite (substitui react-scripts 3) e testes com Vitest; publicado na Netlify, na raiz do site */
/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: { outDir: "build" },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/setupTests.js"] },
});
/* Fim de vite.config.js */
