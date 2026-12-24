/**
 * Writes public/r/<slug>.json for every React version in src/registry, a component's file or a
 * website's folder: a shadcn registry item with the source inline. The site's code panel reads the same file, so what you copy is what installs.
 * Vue and Svelte versions, in ports/, go to public/r/vue/ and public/r/svelte/.
 *
 *   npm run registry
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { PORTS_DIR, PORT_NAMES, REGISTRY_DIR, REGISTRY_OUT, portSlugs, registryJson, registrySlugs } from "../src/lib/registry";
import { readPort, registryFiles } from "../src/lib/registry-read";

/** Fills a folder with one JSON file per slug, and clears out the ones that are gone. */
function pack(out: string, slugs: string[], json: (slug: string) => string) {
  mkdirSync(out, { recursive: true });
  for (const old of readdirSync(out)) if (old.endsWith(".json") && !slugs.includes(old.replace(/\.json$/, ""))) rmSync(`${out}/${old}`);
  for (const slug of slugs) writeFileSync(`${out}/${slug}.json`, json(slug));
  console.log(`${slugs.length} → ${out}`);
}

pack(REGISTRY_OUT, registrySlugs(readdirSync(REGISTRY_DIR)), (slug) => registryJson(slug, registryFiles(slug)));
for (const port of PORT_NAMES) pack(`${REGISTRY_OUT}/${port}`, portSlugs(readdirSync(`${PORTS_DIR}/${port}`)), (slug) => registryJson(slug, readPort(port, slug), port));
