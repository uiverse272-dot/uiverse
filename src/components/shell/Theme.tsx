"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";
import { Moon, Sun } from "../ui/icons";

/** a rail item's word: read out but not drawn where the window is too short for all of them */
export const RAIL_LABEL = "[@media(max-height:764px)]:sr-only";

export const THEME_SCRIPT = `try{var t=localStorage.getItem('uiv.theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;

/* The <html data-theme> attribute is the source of truth; React just observes it. */
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", cb);
  };
}

const read = () =>
  document.documentElement.dataset.theme ??
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

export function ThemeToggle({ rail = false }: { rail?: boolean }) {
  const { t } = useI18n();
  const theme = useSyncExternalStore(subscribe, read, () => "light");

  const next = () => {
    const t = theme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = t;
      try {
        localStorage.setItem("uiv.theme", t);
      } catch {}
    };
    /* the whole page crossfades into the other theme, where the browser can (globals.css) */
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
    else apply();
  };

  const label = theme === "dark" ? t.theme.toLight : t.theme.toDark;

  if (rail) {
    return (
      <button
        onClick={next}
        aria-label={label}
        title={label}
        className="flex flex-col items-center gap-1.5 py-2.5 text-[10.5px] text-text transition-colors hover:text-accent-ink [@media(max-height:1056px)]:gap-1 [@media(min-height:821px)_and_(max-height:1056px)]:py-1.5 [@media(max-height:820px)]:py-1"
      >
        {theme === "dark" ? <Sun size={21} /> : <Moon size={21} />}
        <span className={RAIL_LABEL}>{theme === "dark" ? t.theme.light : t.theme.dark}</span>
      </button>
    );
  }

  return (
    <button
      onClick={next}
      aria-label={label}
      className="flex h-full w-full items-center justify-center text-text transition-colors hover:bg-bg-subtle"
    >
      {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
