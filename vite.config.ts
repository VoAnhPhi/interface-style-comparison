import react from "@vitejs/plugin-react";
import { researchAiDevServer } from "./server/ai/devServer";
import { configDefaults, defineConfig } from "vitest/config";

function chunkFor(id: string): string | undefined {
  const path = id.replace(/\\/g, "/");

  if (/\/node_modules\/(react|react-dom|scheduler|react-router)\//.test(path)) return "react";
  if (/\/node_modules\/(gsap|@gsap)\//.test(path)) return "gsap";
  // Icons are shared by the entry and lazy chunks; their own chunk keeps lazy chunks
  // from listing the entry as a dependency to preload again.
  if (path.includes("/src/components/icons/") || path.includes("/src/assets/icons/")) return "icons";
  // Normalized research records: shared by every route, versioned apart from UI code.
  // One chunk per data file keeps each under the 500 kB budget as research grows,
  // and a change to one style's record leaves the other records cached.
  const researchData = path.match(/\/src\/domain\/research\/data\/(?:styles\/)?([\w-]+)\.ts$/);
  if (researchData) return `research-${researchData[1]}`;

  return undefined;
}

export default defineConfig({
  plugins: [react(), researchAiDevServer()],
  server: {
    watch: {
      // vendor/ holds the extracted Font Awesome kit (about 62,000 files); watching it
      // keeps a fresh dev server busy for minutes before it answers a request.
      ignored: ["**/vendor/**", "**/dist/**", "**/.codebase-memory/**"],
    },
  },
  optimizeDeps: {
    entries: ["index.html"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: chunkFor,
      },
    },
  },
  test: {
    // Browser end-to-end specs run under Playwright (`npm run test:e2e`), not Vitest.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
