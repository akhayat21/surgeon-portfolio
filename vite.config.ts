import { defineConfig } from "vite";

export default defineConfig({
  // Served as a GitHub Pages *project* site at /surgeon-portfolio/, so every
  // built asset URL must carry this prefix. router.ts mirrors it via
  // import.meta.env.BASE_URL. Change this if the repo is renamed (or set to "/"
  // for a root domain / user-site repo).
  base: "/surgeon-portfolio/",
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: "es2020",
    sourcemap: false,
  },
});
