import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Reads the language setup from i18n/request.ts.
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // The backend URL and publishable key, built into browser code so sign-in pages can call
  // the backend. Both are public by design (the key only grants signed-out access; row-level
  // security protects the data). Nothing that grants service_role ever goes here.
  env: {
    AMPLIFY_BACKEND_URL: process.env.AMPLIFY_BACKEND_URL,
    AMPLIFY_BACKEND_PUBLISHABLE_KEY: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
