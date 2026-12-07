import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "chainwatch-card.js",
    },
    // Built file lands at the repository root so HACS can resolve it via hacs.json.
    outDir: ".",
    emptyOutDir: false,
    target: "es2021",
    minify: true,
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
  server: { port: 5173, open: "/demo/" },
});
