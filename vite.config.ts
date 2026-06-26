
import { defineConfig } from "vite";

export default defineConfig({
  root: "frontend",          
  publicDir: false,
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "dist",
  },
});