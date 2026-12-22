import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CRAFT_RECORDS } from "./craft";
import { REGISTRY_DIR, REGISTRY_OUT, registryJson, registrySlugs } from "./registry";

const at = (...p: string[]) => path.join(process.cwd(), ...p);
const slugs = registrySlugs(readdirSync(at(REGISTRY_DIR))).sort();
const source = (slug: string) => readFileSync(at(REGISTRY_DIR, `${slug}.tsx`), "utf8");

describe("React versions of Uiverse Originals", () => {
  it("are flagged in craft.json, all of them and nothing else", () => {
    expect(CRAFT_RECORDS.filter((r) => r.react).map((r) => r.slug).sort()).toEqual(slugs);
  });

  it("are packed as they are written (npm run registry)", () => {
    expect(readdirSync(at(REGISTRY_OUT)).sort()).toEqual(slugs.map((s) => `${s}.json`));
    for (const s of slugs) expect(readFileSync(at(REGISTRY_OUT, `${s}.json`), "utf8") === registryJson(s, source(s)), `${s}: run npm run registry`).toBe(true);
  });

  /* they land in someone else's project: nothing to install, nothing that can clash */
  it("import only React, prefix their classes and respect reduced motion", () => {
    for (const s of slugs) {
      const code = source(s);
      expect([...code.matchAll(/from "([^"]+)"/g)].map((m) => m[1]).filter((m) => m !== "react" && m !== "react-dom"), s).toEqual([]);
      expect(code, s).toMatch(/^"use client";/);
      expect(code, s).toMatch(/Uiverse Originals, MIT: free to use and adapt/);
      expect([...code.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]).filter((k) => !k.startsWith("uv-")), s).toEqual([]);
      if (/@keyframes|transition:/.test(code)) expect(code, s).toMatch(/prefers-reduced-motion/);
    }
  });

  it.each(slugs)("%s renders on a server", async (s) => {
    const mod = (await import(`../registry/${s}.tsx`)) as { default: ComponentType };
    expect(renderToString(createElement(mod.default))).toContain("uv-");
  });
});
