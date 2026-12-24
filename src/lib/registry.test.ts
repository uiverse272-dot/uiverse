import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CRAFT_RECORDS } from "./craft";
import { PORTS_DIR, PORT_NAMES, REGISTRY_DIR, REGISTRY_OUT, portSlugs, registryJson, registrySlugs } from "./registry";
import { readPort, registryFiles } from "./registry-read";

const at = (...p: string[]) => path.join(process.cwd(), ...p);
const slugs = registrySlugs(readdirSync(at(REGISTRY_DIR))).sort();

describe("React versions of Uiverse Originals", () => {
  it("are flagged in craft.json, all of them and nothing else", () => {
    expect(CRAFT_RECORDS.filter((r) => r.react).map((r) => r.slug).sort()).toEqual(slugs);
  });

  it("are packed as they are written (npm run registry)", () => {
    expect(readdirSync(at(REGISTRY_OUT)).filter((f) => !(PORT_NAMES as string[]).includes(f)).sort()).toEqual(slugs.map((s) => `${s}.json`));
    for (const s of slugs) expect(readFileSync(at(REGISTRY_OUT, `${s}.json`), "utf8") === registryJson(s, registryFiles(s)), `${s}: run npm run registry`).toBe(true);
  });

  /* they land in someone else's project: nothing to install, nothing that can clash */
  it("import only React, prefix their classes and respect reduced motion", () => {
    for (const s of slugs) {
      const files = registryFiles(s), all = files.map((f) => f.content).join("\n");
      for (const f of files) {
        const next = f.type === "registry:page" ? /^(next(\/.+)?|@\/components\/[\w-]+\/[\w-]+)$/ : /^$/;
        expect([...f.content.matchAll(/(?:from|import) "([^"]+)"/g)].map((m) => m[1]).filter((m) => m !== "react" && m !== "react-dom" && !next.test(m) && !files.some((x) => path.posix.join(path.posix.dirname(f.path), m) === x.path.replace(/\.tsx?$/, ""))), f.path).toEqual([]);
        expect(f.content, f.path).not.toMatch(/@\/registry|_site/);
      }
      expect(files[0].content, s).toMatch(/^"use client";/);
      expect(files[0].content, s).toMatch(/Uiverse Originals, MIT: free to use and adapt/);
      expect([...all.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]).filter((k) => !k.startsWith("uv-")), s).toEqual([]);
      if (/@keyframes|transition:/.test(all)) expect(all, s).toMatch(/prefers-reduced-motion/);
    }
  });

  /* a website is a page per address in Next.js, and one component anywhere else */
  it.each(slugs.filter((s) => registryFiles(s).length > 1))("%s has a route for every page", (s) => {
    const files = registryFiles(s), name = s.replace("site-", ""), has = (p: string) => files.some((f) => f.target === p);
    const pages = [...files[0].content.match(/const pages = \{([\s\S]*?)\n\};/)![1].matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]);
    expect(pages.length).toBeGreaterThan(3);
    expect(has(`app/${name}/page.tsx`) && has(`app/${name}/layout.tsx`)).toBe(true);
    for (const p of pages.slice(1)) expect(has(`app/${name}/${p}/page.tsx`) || has(`app/${name}/${p}/[item]/page.tsx`), p).toBe(true);
  });

  it.each(slugs)("%s renders on a server", async (s) => {
    const mod = (await (registryFiles(s).length > 1 ? import(`../registry/${s}/site.tsx`) : import(`../registry/${s}.tsx`))) as { default: ComponentType };
    expect(renderToString(createElement(mod.default))).toContain("uv-");
  });
});

describe.each(PORT_NAMES)("%s versions of Uiverse Originals", (port) => {
  const ported = portSlugs(readdirSync(at(PORTS_DIR, port))).sort();

  it("are flagged in craft.json, all of them and nothing else, next to a React version", () => {
    expect(CRAFT_RECORDS.filter((r) => r.ports).map((r) => r.slug).sort()).toEqual(ported);
    expect(ported.filter((s) => !slugs.includes(s))).toEqual([]);
  });

  it("are packed as they are written (npm run registry)", () => {
    expect(readdirSync(at(REGISTRY_OUT, port)).sort()).toEqual(ported.map((s) => `${s}.json`));
    for (const s of ported) expect(readFileSync(at(REGISTRY_OUT, port, `${s}.json`), "utf8") === registryJson(s, readPort(port, s), port), `${s}: run npm run registry`).toBe(true);
  });

  it("import only the framework and their own files, prefix their keyframes and respect reduced motion", () => {
    const framework = port === "vue" ? /^vue$/ : /^svelte(\/[\w-]+)?$/;
    for (const s of ported) {
      const files = readPort(port, s), all = files.map((f) => f.content).join("\n");
      for (const f of files) {
        expect([...f.content.matchAll(/(?:from|import) "([^"]+)"/g)].map((m) => m[1]).filter((m) => !framework.test(m) && !files.some((x) => [x.path, x.path.replace(/\.ts$/, "")].includes(path.posix.join(path.posix.dirname(f.path), m)))), f.path).toEqual([]);
        expect(f.content, f.path).not.toMatch(/className=|from "react/);
      }
      expect(files[0].content, s).toMatch(/Uiverse Originals, MIT: free to use and adapt\.[\s*]+(Vue 3\.5|Svelte 5)/);
      expect(files[1].path, s).toMatch(/Example\.(vue|svelte)$/);
      expect([...all.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]).filter((k) => !k.startsWith("uv-")), s).toEqual([]);
      if (/@keyframes|transition:/.test(all)) expect(all, s).toMatch(/prefers-reduced-motion/);
    }
  });
});
