import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ITEMS, bySlug } from "./data";
import { CRAFT_RECORDS } from "./craft";
import { applyFilters, SCOPES } from "./query";
import { CATEGORIES, COMPONENT_TYPES, INDUSTRIES, LIFESTYLE, LOOKS, SECTIONS, STYLES } from "./taxonomy";

const pub = (src: string) => path.join(process.cwd(), "public", src);
const originals = ITEMS.filter((i) => i.live);
const arabic = /[؀-ۿ]/;

describe("Uiverse Originals", () => {
  it("are all in the catalogue, under their own source", () => {
    expect(originals.length).toBe(CRAFT_RECORDS.length);
    for (const i of originals) {
      expect(bySlug(i.slug)).toBe(i);
      expect(i.source.slug).toBe("uiverse-originals");
      expect(i.hasCode).toBe(true);
    }
  });

  it("have their piece and its poster on disk (npm run craft:posters)", () => {
    for (const i of originals) {
      expect(existsSync(pub(i.live!.src)), i.live!.src).toBe(true);
      expect(existsSync(pub(i.live!.poster)), `${i.live!.poster} — run npm run craft:posters`).toBe(true);
      if (i.live!.tall) expect(existsSync(pub(i.live!.tall.src)), `${i.live!.tall.src} — run npm run craft:posters`).toBe(true);
    }
  });

  it("file under terms the filters know", () => {
    const has = (list: readonly { slug: string }[], slug?: string) => list.some((t) => t.slug === slug);
    for (const r of CRAFT_RECORDS) {
      expect(has(CATEGORIES, r.category), `${r.slug}: ${r.category}`).toBe(true);
      expect(has(INDUSTRIES, r.industry), `${r.slug}: ${r.industry}`).toBe(true);
      expect(has(STYLES, r.style), `${r.slug}: ${r.style}`).toBe(true);
      if (r.kind === "component") expect(has(COMPONENT_TYPES, r.componentType), `${r.slug}: ${r.componentType}`).toBe(true);
    }
  });

  it("file phone apps under Apps, drawn at a phone's size", () => {
    for (const i of originals.filter((i) => i.device === "mobile")) {
      expect(i.kind, i.slug).toBe("screen");
      expect(i.platform, i.slug).not.toBe("web");
      expect([i.live!.w, i.live!.h], i.slug).toEqual([390, 844]);
    }
  });

  it("file iPad, watch and desktop apps under Apps too, each at its device's size", () => {
    const apps = new Set(applyFilters(ITEMS, SCOPES.apps.base));
    const web = new Set(applyFilters(ITEMS, SCOPES.web.base));
    const frames = { tablet: [1194, 834, "ipad"], watch: [400, 480, "watchos"] } as const;
    for (const i of originals.filter((i) => i.kind === "screen" && i.platform !== "web")) {
      expect(apps.has(i) && !web.has(i), i.slug).toBe(true);
      expect(i.live!.tall, i.slug).toBeUndefined();
      const f = frames[i.device as keyof typeof frames];
      if (f) expect([i.live!.w, i.live!.h, i.platform], i.slug).toEqual([...f]);
    }
  });

  it("give every web page a tall still, so a portrait card never cuts its sides off", () => {
    for (const i of originals.filter((i) => i.kind === "screen" && i.platform === "web")) expect(i.live!.tall, i.slug).toBeDefined();
  });

  it("list the 3D pieces on the 3D page", () => {
    const threeD = new Set(applyFilters(ITEMS, { threed: "true" }));
    expect(CRAFT_RECORDS.some((r) => r.has3d)).toBe(true);
    for (const r of CRAFT_RECORDS) expect(threeD.has(bySlug(`o-${r.slug}`)!), r.slug).toBe(!!r.has3d);
  });

  it("file looks the Looks page knows, with enough designs in each to compare", () => {
    for (const r of CRAFT_RECORDS) if (r.look) expect(LOOKS.some((l) => l.slug === r.look), `${r.slug}: ${r.look}`).toBe(true);
    for (const l of LOOKS) {
      const items = applyFilters(ITEMS, { look: l.slug });
      expect(items.length, l.slug).toBeGreaterThanOrEqual(3);
      /* what the filter returns is what was filed */
      expect(items.every((i) => i.look === l.slug), l.slug).toBe(true);
      expect(arabic.test(l.ar) && arabic.test(l.aboutAr), l.slug).toBe(true);
    }
    expect(applyFilters(ITEMS, { look: "any" }).length).toBe(CRAFT_RECORDS.filter((r) => r.look).length);
  });

  it("file lifestyle topics the Lifestyle page knows, with enough designs in each to compare", () => {
    for (const r of CRAFT_RECORDS) if (r.life) expect(LIFESTYLE.some((l) => l.slug === r.life), `${r.slug}: ${r.life}`).toBe(true);
    for (const l of LIFESTYLE) {
      const items = applyFilters(ITEMS, { life: l.slug });
      expect(items.length, l.slug).toBeGreaterThanOrEqual(3);
      expect(items.every((i) => i.life === l.slug), l.slug).toBe(true);
      expect(arabic.test(l.ar) && arabic.test(l.aboutAr), l.slug).toBe(true);
    }
    expect(applyFilters(ITEMS, { life: "any" }).length).toBe(CRAFT_RECORDS.filter((r) => r.life).length);
  });

  it("have an original for every tile on the Sections page, and nothing there that isn't a section", () => {
    const all = applyFilters(ITEMS, { kind: "component", section: "true" });
    for (const s of SECTIONS) expect(all.some((i) => i.live && i.componentType === s.slug), s.slug).toBe(true);
    expect(all.every((i) => SECTIONS.some((s) => s.slug === i.componentType))).toBe(true);
  });

  it("list whole websites on the Complete websites page: web pages that move between pages of their own", () => {
    const sites = originals.filter((i) => i.live!.complete);
    expect(sites.length).toBeGreaterThan(0);
    for (const i of sites) {
      expect([i.kind, i.platform], i.slug).toEqual(["screen", "web"]);
      expect(readFileSync(pub(i.live!.src), "utf8"), i.slug).toMatch(/hashchange/);
    }
  });

  it("say what they are in Arabic too", () => {
    for (const r of CRAFT_RECORDS) {
      expect(arabic.test(r.titleAr), r.slug).toBe(true);
      expect(arabic.test(r.aboutAr), r.slug).toBe(true);
    }
  });

  /* the frame's policy (next.config.ts) blocks every request, so a piece that needs one is broken */
  it("are self-contained: no outside requests, no inline handlers, a licence line, reduced motion respected", () => {
    for (const i of originals) {
      const html = readFileSync(pub(i.live!.src), "utf8");
      const urls = [...html.matchAll(/(?:src|href)="((?:https?:)?\/\/[^"]+)"|url\(["']?((?:https?:)?\/\/[^)"']+)/g)].map((m) => m[1] ?? m[2]);
      expect(urls, i.slug).toEqual([]);
      expect(html, i.slug).not.toMatch(/\son[a-z]+="/);
      expect(html, i.slug).toMatch(/Uiverse Originals\. Free to use and adapt \(MIT\)/);
      if (/@keyframes|requestAnimationFrame|transition:/.test(html)) expect(html, i.slug).toMatch(/prefers-reduced-motion/);
    }
  });
});
