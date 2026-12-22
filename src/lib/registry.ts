import { CRAFT_RECORDS } from "./craft";

/**
 * React versions of Uiverse Originals: src/registry/<slug>.tsx is the source, and `npm run registry`
 * packs each into public/r/<slug>.json, which `npx shadcn add` installs and the code panel shows.
 */
export const REGISTRY_DIR = "src/registry";
export const REGISTRY_OUT = "public/r";

export const registrySlugs = (files: string[]) => files.filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4));

export function registryJson(slug: string, content: string) {
  const r = CRAFT_RECORDS.find((x) => x.slug === slug);
  if (!r) throw new Error(`src/registry/${slug}.tsx has no record in craft.json`);
  return `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: slug,
      type: "registry:component",
      title: r.title,
      description: r.about,
      author: "Uiverse Originals (MIT)",
      files: [{ path: `${slug}.tsx`, type: "registry:component", content }],
    },
    null,
    2,
  )}\n`;
}
