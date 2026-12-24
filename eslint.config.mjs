import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The real folders behind the .next and node_modules symlinks (see .gitignore)
    ".next.nosync/**",
    "node_modules.nosync/**",
    // Vue and Svelte versions: checked with their own tools (docs/14)
    "ports/**",
    "scripts/ports/**",
    ".ports.nosync/**",
  ]),
  /* these files are installed into other people's React apps, where next/image may not exist */
  { files: ["src/registry/**"], rules: { "@next/next/no-img-element": "off" } },
]);

export default eslintConfig;
