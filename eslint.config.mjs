import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    ".next-static/**",
    ".cms-test-export/**",
    ".cache/**",
    "out/**",
    "artifacts/**",
    "test-results/**",
    "playwright-report/**",
    "public/admin/**",
    "next-env.d.ts",
    "studio/**",
  ]),
]);
