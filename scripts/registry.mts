/**
 * Writes public/r/<slug>.json for every React version in src/registry, a component's file or a
 * website's folder: a shadcn registry item with the source inline. The site's code panel reads the same file, so what you copy is what installs.
 *
 *   npm run registry
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { REGISTRY_DIR, REGISTRY_OUT, registryJson, registrySlugs } from "../src/lib/registry";
import { registryFiles } from "../src/lib/registry-read";

const slugs = registrySlugs(readdirSync(REGISTRY_DIR));
mkdirSync(REGISTRY_OUT, { recursive: true });
for (const old of readdirSync(REGISTRY_OUT)) if (!slugs.includes(old.replace(/\.json$/, ""))) rmSync(`${REGISTRY_OUT}/${old}`);
for (const slug of slugs) writeFileSync(`${REGISTRY_OUT}/${slug}.json`, registryJson(slug, registryFiles(slug)));
console.log(`${slugs.length} React versions → ${REGISTRY_OUT}`);
