import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Relative base so dist/ works from any path, including an Appian component
// plug-in's v1/ folder inside Appian's dynamic-content iframe.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    assetsDir: "assets",
    // Keep every asset as a local file; nothing is fetched from a CDN at runtime.
    assetsInlineLimit: 0,
    // No injected inline preload script: strict CSPs block inline scripts.
    modulePreload: { polyfill: false },
    sourcemap: false,
  },
});
