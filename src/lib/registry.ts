import { CRAFT_RECORDS } from "./craft";

/**
 * React versions of Uiverse Originals. A component is one file, src/registry/<slug>.tsx; a complete website is a
 * folder, src/registry/site-<name>/, with a file per page and its Next.js routes in app/. `npm run registry` packs
 * each into public/r/<slug>.json, which `npx shadcn add` installs and the code panel shows.
 *
 * Vue and Svelte versions are a folder each, ports/<vue|svelte>/<slug>/, packed into public/r/<vue|svelte>/<slug>.json
 * for `npx shadcn-vue add` and `npx shadcn-svelte add`. They're outside src/ because this app can't compile them.
 */
export const REGISTRY_DIR = "src/registry";
export const REGISTRY_OUT = "public/r";
export const PORTS_DIR = "ports";

export const PORTS = {
  vue: { ext: ".vue", schema: "https://shadcn-vue.com/schema/registry-item.json" },
  svelte: { ext: ".svelte", schema: "https://shadcn-svelte.com/schema/registry-item.json" },
};
export type Port = keyof typeof PORTS;
export const PORT_NAMES = Object.keys(PORTS) as Port[];

/** What's in the registry, from the names in src/registry. `_site` holds what the websites share. */
export const registrySlugs = (names: string[]) => names.filter((f) => f.endsWith(".tsx") || f.startsWith("site-")).map((f) => f.replace(/\.tsx$/, ""));

export const portSlugs = (names: string[]) => names.filter((f) => !f.startsWith("."));

export type RegistryFile = { path: string; type: string; target?: string; content: string };

export const componentFile = (slug: string, content: string): RegistryFile[] => [{ path: `${slug}.tsx`, type: "registry:component", content }];

/**
 * A website's files, given everything in its folder and in `_site` by relative path. They install into
 * components/<name>/, with the routes in app/<name>/: the CLI adds those (registry:page) only to a Next.js app.
 */
export function siteFiles(slug: string, own: Record<string, string>, shared: Record<string, string>): RegistryFile[] {
  const name = slug.replace(/^site-/, "");
  const file = (at: string, content: string): RegistryFile =>
    at.startsWith("app/")
      ? { path: `${name}/${at}`, type: "registry:page", target: at.replace("app/", `app/${name}/`), content: content.replaceAll("@/registry/_site/next-routes", "./routes").replaceAll("@/registry/_site/", `@/components/${name}/`).replaceAll(`@/registry/${slug}/`, `@/components/${name}/`) }
      : { path: `${name}/${at}`, type: at.endsWith(".css") ? "registry:file" : "registry:component", target: `@components/${name}/${at}`, content: content.replaceAll('"../_site/', '"./') };
  const rank = (at: string) => (at === "site.tsx" ? 0 : at === "layout.tsx" ? 1 : at.startsWith("app/") ? 4 : at.endsWith(".css") ? 3 : Object.hasOwn(shared, at) ? 2.5 : 2);
  /* the router always, a helper only when a page uses it */
  const used = Object.entries(shared).filter(([at]) => at === "router.tsx" || Object.values(own).some((c) => c.includes(`"../_site/${at.replace(/\.tsx?$/, "")}"`)));
  return Object.entries({ ...own, ...Object.fromEntries(used), "app/routes.tsx": shared["next-routes.tsx"] })
    .sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : 1))
    .map(([at, content]) => file(at, content));
}

/**
 * A Vue or Svelte version's files, given its folder: the component with the usage notes first, then the example. Each
 * CLI keeps the folder in its own way: shadcn-vue by `path`, and shadcn-svelte by `target`, under $lib/components.
 */
export function portFiles(port: Port, slug: string, own: Record<string, string>): RegistryFile[] {
  const { ext } = PORTS[port];
  const rank = (at: string) => (own[at].includes("Uiverse Originals") ? 0 : at.endsWith(`Example${ext}`) ? 1 : at.endsWith(ext) ? 2 : at.endsWith(".ts") ? 3 : 4);
  return Object.keys(own)
    .sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))
    .map((at) => {
      const file = { path: `${slug}/${at}`, type: "registry:component", content: own[at] };
      return port === "vue" ? file : { ...file, type: at.endsWith(".css") ? "registry:file" : file.type, target: file.path };
    });
}

export function registryJson(slug: string, files: RegistryFile[], port?: Port) {
  const r = CRAFT_RECORDS.find((x) => x.slug === slug);
  if (!r) throw new Error(`${port ? `${PORTS_DIR}/${port}` : REGISTRY_DIR} has ${slug}, which has no record in craft.json`);
  return `${JSON.stringify(
    {
      $schema: port ? PORTS[port].schema : "https://ui.shadcn.com/schema/registry-item.json",
      name: slug,
      type: files.length > 1 ? "registry:block" : "registry:component",
      title: r.title,
      description: r.about,
      author: "Uiverse Originals (MIT)",
      files,
    },
    null,
    2,
  )}\n`;
}
