import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { PORTS_DIR, REGISTRY_DIR, componentFile, portFiles, siteFiles, type Port, type RegistryFile } from "./registry";

/** Every file under a folder, by its path in there. */
const folder = (dir: string) =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && !f.name.startsWith("."))
      .map((f) => path.join(f.parentPath, f.name))
      .map((f) => [path.relative(dir, f).split(path.sep).join("/"), readFileSync(f, "utf8")]),
  );

/** A registry item's files, from src/registry. Node only: the pack script and its test. */
export function registryFiles(slug: string): RegistryFile[] {
  const one = path.join(REGISTRY_DIR, `${slug}.tsx`);
  return existsSync(one) ? componentFile(slug, readFileSync(one, "utf8")) : siteFiles(slug, folder(path.join(REGISTRY_DIR, slug)), folder(path.join(REGISTRY_DIR, "_site")));
}

/** The same for its Vue or Svelte version, from ports/. */
export const readPort = (port: Port, slug: string) => portFiles(port, slug, folder(path.join(PORTS_DIR, port, slug)));
