import records from "@/content/craft.json";
import type { Archetype, Item, Source } from "./data";
import type { Palette } from "./palettes";

/**
 * Uiverse Originals: interactive pieces made here — widgets, loaders, generative backgrounds,
 * hero templates. Each is one self-contained HTML file in public/craft/ (no requests, no
 * dependencies), shown running in a sandboxed frame, and its source is the code you copy. They
 * are first-party, so unlike captures they carry code (docs/07 §5.1).
 *
 * `npm run craft:posters` renders the still a feed card shows before the piece runs.
 */

export type Live = {
  /** the piece itself, served from public/ */
  src: string;
  /** the still for feed cards: a JPEG of the piece at `w` × `h`, `scale` times as many pixels */
  poster: string;
  /** a desktop page's still for portrait cards, and the width the page is laid out at in one */
  tall?: { src: string; w: number; h: number; at: number };
  w: number;
  h: number;
  scale: number;
  titleAr: string;
  about: string;
  aboutAr: string;
  dir: "ltr" | "rtl";
  /** its React version, as the shadcn registry item served from public/ (lib/registry.ts) */
  react?: string;
  /** its Vue and Svelte versions, for shadcn-vue and shadcn-svelte */
  vue?: string;
  svelte?: string;
  /** a whole website of several pages: listed on the Complete websites page */
  complete?: boolean;
};

type CraftRecord = {
  slug: string;
  kind: "component" | "screen";
  /**
   * An app screen, filed under Apps: a phone's (390 × 844), an iPad's in landscape (1194 × 834), or
   * an Apple Watch's (the 208 × 248 screen in its case on a backdrop, 400 × 480). Otherwise a desktop page.
   */
  device?: "mobile" | "tablet" | "watch";
  /** "macos" files a desktop app window under Apps rather than Web */
  platform?: "macos";
  componentType?: string;
  archetype?: string;
  category: string;
  industry: string;
  style: string;
  /** files it on the Looks page, under one of taxonomy's LOOKS */
  look?: string;
  /** files it on the Lifestyle page, under one of taxonomy's LIFESTYLE */
  life?: string;
  dir?: string;
  /** drawn in 3D (WebGL or CSS): also listed on the 3D page */
  has3d?: boolean;
  /** has a React version in src/registry/ */
  react?: boolean;
  /** has a Vue and a Svelte version in ports/ */
  ports?: boolean;
  /** a whole website of several pages, not one page of one */
  complete?: boolean;
  title: string;
  titleAr: string;
  about: string;
  aboutAr: string;
  palette: Pick<Palette, "bg" | "surface" | "text" | "muted" | "accent" | "dark">;
  /**
   * how the poster is taken: wait (ms), then hover / click / type into the page. `tallAt` lays the
   * portrait card's still out at that width, for a page that fills the window with one scene
   */
  poster: { wait?: number; hover?: string; click?: string; type?: string; viewport?: [number, number]; tallAt?: number };
  days: number;
  weight: number;
};

export const CRAFT_RECORDS = records as CraftRecord[];

export const ORIGINALS: Source = {
  slug: "uiverse-originals",
  name: "Uiverse Originals",
  domain: "uiverse.tech",
  industry: "saas",
  style: "minimal",
  tech: ["html"],
  palette: "craft",
  tagline: "Made here, free to use",
  about: "Interactive pieces made by Uiverse: one HTML file each, no dependencies, free to use and adapt under MIT.",
};

const DEVICE_FRAME = { mobile: [390, 844], tablet: [1194, 834], watch: [400, 480] } satisfies Record<string, [number, number]>;
const PLATFORM = { mobile: "ios", tablet: "ipad", watch: "watchos" };

/* a hero is drawn at a laptop's width, an app at its device's; a widget in a frame its size */
export const craftViewport = (r: CraftRecord): [number, number] =>
  r.poster.viewport ?? (r.kind === "component" ? [800, 600] : r.device ? DEVICE_FRAME[r.device] : [1440, 900]);
/* a portrait card (3:4) shows a desktop page's top 1920px, as a capture's card shows its page's top */
export const TALL_H = 1920;
/* web pages only: an app screen (a desktop app's window too) is one screen, not a page to scroll */
export const hasTall = (r: CraftRecord) => r.kind === "screen" && !r.device && !r.platform && !r.poster.viewport;
/* the window a portrait card's still is taken in, always 3:4 */
export const tallViewport = (r: CraftRecord): [number, number] => {
  const w = r.poster.tallAt ?? craftViewport(r)[0];
  return [w, Math.round((w * TALL_H) / 1440)];
};
/* posters are sharp at a card's width: small frames are taken at 1.5×, a phone's at 2× */
export const craftScale = (r: CraftRecord) => {
  const w = craftViewport(r)[0];
  return w >= 1200 ? 1 : w <= 480 ? 2 : 1.5;
};

export function craftItems(): Item[] {
  return CRAFT_RECORDS.map((r) => {
    const [w, h] = craftViewport(r);
    const p = r.palette;
    const palette: Palette = {
      key: `craft-${r.slug}`,
      name: r.title,
      bg: p.bg, surface: p.surface, raised: p.surface, text: p.text, muted: p.muted,
      accent: p.accent, accentFg: p.dark ? p.bg : "#ffffff", border: p.muted,
      chart: [p.accent, p.text, p.muted, p.surface], dark: p.dark,
    };
    const id = `o-${r.slug}`;
    return {
      id,
      slug: id,
      kind: r.kind,
      title: r.title,
      archetype: (r.archetype ?? "saas-landing") as Archetype,
      source: ORIGINALS,
      palette,
      aspect: w / h,
      category: r.category,
      industry: r.industry,
      style: r.style,
      platform: r.device ? PLATFORM[r.device] : (r.platform ?? "web"),
      device: r.device ?? "desktop",
      tech: [...(r.react ? ["react"] : []), ...(r.ports ? ["vue", "svelte"] : []), "html"],
      componentType: r.componentType,
      look: r.look,
      life: r.life,
      blocks: [],
      hasCode: true,
      tier: "free",
      responsive: true,
      has3d: r.has3d ?? false,
      weight: r.weight,
      daysAgo: r.days,
      colors: [p.bg, p.surface, p.accent, p.text, p.muted],
      live: {
        src: `/craft/${r.slug}.html`,
        poster: `/craft/posters/${r.slug}.jpg`,
        ...(hasTall(r) ? { tall: { src: `/craft/posters/${r.slug}-tall.jpg`, w: 900, h: 1200, at: tallViewport(r)[0] } } : {}),
        w,
        h,
        scale: craftScale(r),
        titleAr: r.titleAr,
        about: r.about,
        aboutAr: r.aboutAr,
        dir: r.dir === "rtl" ? "rtl" : "ltr",
        ...(r.react ? { react: `/r/${r.slug}.json` } : {}),
        ...(r.ports ? { vue: `/r/vue/${r.slug}.json`, svelte: `/r/svelte/${r.slug}.json` } : {}),
        ...(r.complete ? { complete: true } : {}),
      },
    } satisfies Item;
  });
}
