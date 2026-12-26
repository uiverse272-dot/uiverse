"use client";

import { useEffect, useRef } from "react";

/**
 * A row that scrolls sideways on small screens, brought along so its chosen tile (aria-current) is
 * in view. Only the row moves: scrollIntoView would move the page too.
 */
export function TileRail({ current, label, className, children }: { current?: string; label: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const rail = ref.current;
    const on = rail?.querySelector("[aria-current]");
    if (!rail || !on) return;
    const r = rail.getBoundingClientRect();
    const t = on.getBoundingClientRect();
    if (t.left < r.left || t.right > r.right) rail.scrollBy({ left: t.left + t.width / 2 - (r.left + r.width / 2) });
  }, [current]);
  return (
    <nav ref={ref} aria-label={label} className={className}>
      {children}
    </nav>
  );
}
