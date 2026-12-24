import type { CSSProperties } from "vue";

export type Photo = {
  src: string;
  /** a smaller file for the rows and the filmstrip */
  thumb?: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  place?: string;
  /** photos with a series can be filtered by it */
  series?: string;
  note?: string;
  /** rows for the details panel, such as ["Lens", "35 mm"] */
  details?: [label: string, value: string][];
};

export const TEXT = {
  all: "All",
  filter: "Filter by series",
  viewer: "Photo viewer",
  of: "{i} of {n}",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset zoom",
  info: "Photo details",
  close: "Close viewer",
  previous: "Previous photo",
  next: "Next photo",
  filmstrip: "Filmstrip",
  copy: "Copy link to this photo",
  copied: "Link copied",
  failed: "Couldn't copy the link",
};

export type Text = typeof TEXT;

export const MAX = 6,
  EASE = "cubic-bezier(.2,.75,.2,1)";

/** The transform that lays the photo in the viewer exactly over its thumbnail. */
export function over(stage: HTMLElement, thumb: HTMLElement) {
  const a = stage.getBoundingClientRect(),
    b = thumb.getBoundingClientRect();
  return `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / picture(stage).offsetWidth})`;
}

export const picture = (stage: HTMLElement) => stage.querySelector<HTMLElement>("[data-now] img")!;

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const ratio = (p: Photo) => ({ "--r": p.width / p.height }) as CSSProperties;
