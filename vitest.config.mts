import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("./", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // Same "@/..." imports as the app (tsconfig "paths").
      { find: /^@\//, replacement: root },
      // "server-only" throws outside Next.js's server build; tests run in plain
      // Node, so swap in an empty stand-in. The real guard still applies in the app.
      { find: /^server-only$/, replacement: `${root}test/server-only-stub.ts` },
    ],
  },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", ".amplify/**"],
  },
});
