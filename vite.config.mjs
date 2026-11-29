import { defineConfig } from "vite";

export default defineConfig({
  root: "portfolio-src",
  base: "/portfolio/",
  build: {
    outDir: "../portfolio",
    emptyOutDir: true,
  },
});
