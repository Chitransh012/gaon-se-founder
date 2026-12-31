import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("./", import.meta.url));

export default defineConfig(({ mode }) => ({
  resolve: {
    alias: [
      // Same "@/..." imports as the app (tsconfig "paths").
      { find: /^@\//, replacement: root },
      // "server-only" throws outside Next.js's server build; tests run in plain
      // Node, so swap in an empty stand-in. The real guard still applies in the app.
      { find: /^server-only$/, replacement: `${root}test/server-only-stub.ts` },
    ],
  },
  test:
    mode === "preview"
      ? // npm run check:students / check:rooms: use the PREVIEW backend, so they need internet and AWS sign-in.
        { include: ["lib/**/*.preview.ts"], testTimeout: 60_000, hookTimeout: 60_000, maxConcurrency: 6 }
      : // npm test: needs neither.
        { include: ["**/*.test.ts"], exclude: ["node_modules/**", ".next/**", ".amplify/**"] },
}));
