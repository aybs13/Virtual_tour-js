import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Pages load their data in effects on mount; this is intended here.
      "react-hooks/set-state-in-effect": "off",
      // Admin previews show user uploads of unknown size; plain <img> is fine.
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "node_modules/**", "public/**", "next-env.d.ts"]),
]);
