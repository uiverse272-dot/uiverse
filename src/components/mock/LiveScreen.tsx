"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { Item } from "@/lib/data";
import { VIEWPORTS, type Viewport } from "./primitives";
import { fadeIn } from "../motion/fade";

/** Max height budget for the detail preview frame so the full viewport + caption fit on screen, whatever its shape. */
export const DETAIL_MAX_H = "max(min(320px, 100dvh - 40px), 100dvh - 220px)";

/**
 * Logical CSS pixel size a Uiverse Original runs at inside the detail preview frame.
 * Screens run at the selected device's real dimensions (so Laptop renders at a full 1440 × 900
 * rather than collapsing to the modal column's width, iPad apps open in landscape 1194 × 834,
 * and watch apps open in their 400 × 480 case frame). Components run at their designed frame on
 * desktop and the chosen viewport width on tablet/mobile.
 */
export function liveFrameSize(item: Item, viewport: Viewport): { w: number; h: number } {
  const live = item.live!;
  if (item.kind === "screen") {
    if (viewport === "tablet" && item.device === "tablet") return { w: live.w, h: live.h };
    if (viewport === "mobile" && item.device === "watch") return { w: live.w, h: live.h };
    return { w: VIEWPORTS[viewport].w, h: VIEWPORTS[viewport].h };
  }
  const h = Math.max(live.h, 520);
  if (viewport === "desktop") return { w: Math.max(live.w, 800), h };
  return { w: VIEWPORTS[viewport].w, h };
}

/**
 * A Uiverse Original (lib/craft.ts). Same contract as MockScreen: without `viewport` it fills a
 * frame of `item.aspect` — its poster, which comes alive while a mouse rests on it — and with one
 * it's the piece itself, running at that device's real dimensions and scaled cleanly to fit.
 *
 * The piece runs in a sandboxed frame (scripts and forms that send nothing: no cookies, storage or navigation
 * of this page), from a file that makes no requests of its own.
 */
export function LiveScreen({ item, viewport, eager = false }: { item: Item; viewport?: Viewport; eager?: boolean }) {
  if (viewport) return <LiveFrame item={item} viewport={viewport} eager={eager} />;
  return <Poster item={item} eager={eager} />;
}

function LiveFrame({ item, viewport, eager }: { item: Item; viewport: Viewport; eager: boolean }) {
  const live = item.live!;
  const { w, h } = liveFrameSize(item, viewport);
  const boxRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const frame = iframeRef.current;
    if (!box || !frame) return;
    const fit = () => {
      const cw = box.clientWidth;
      if (!cw) return;
      const scale = cw / w;
      frame.style.transform = `scale(${scale})`;
      frame.style.visibility = "visible";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div
      ref={boxRef}
      dir="ltr"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${w} / ${h}`,
        overflow: "hidden",
        background: item.palette.bg,
      }}
    >
      <iframe
        ref={iframeRef}
        src={live.src}
        title={item.title}
        sandbox="allow-scripts allow-forms"
        loading={eager ? "eager" : "lazy"}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: w,
          height: h,
          border: 0,
          transformOrigin: "0 0",
          visibility: "hidden",
          background: item.palette.bg,
        }}
      />
    </div>
  );
}

function Poster({ item, eager }: { item: Item; eager: boolean }) {
  const live = item.live!;
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [play, setPlay] = useState<{ scale: number; x: number; y: number; w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);
  /*
   * Fitting the still to a card of another shape: a portrait card shows a desktop page's tall still
   * (its top, edge to edge); a widget sits whole on its own background; a phone screen keeps its top.
   */
  const pa = live.w / live.h;
  const portrait = item.aspect < pa * 0.9;
  const tall = portrait && live.tall ? live.tall : null;
  const fit = item.kind === "component" ? "contain" : "cover";
  const anchor = tall || item.kind === "screen" ? "top" : "center";

  /* only a mouse that stays a moment: a fly-over or a touch scroll shouldn't start dozens of frames */
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      /* cover the card, as the poster does, when a card's frame isn't the piece's shape */
      /* the running piece takes the place of the still, framed the same way */
      if (tall) { const k = r.width / tall.at; setPlay({ scale: k, x: 0, y: 0, w: tall.at, h: r.height / k }); return; }
      const scale = (fit === "contain" ? Math.min : Math.max)(r.width / live.w, r.height / live.h);
      setPlay({ scale, x: (r.width - live.w * scale) / 2, y: anchor === "top" ? 0 : (r.height - live.h * scale) / 2, w: live.w, h: live.h });
    }, 220);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setPlay(null);
    setReady(false);
  };

  return (
    <div
      ref={ref}
      onPointerEnter={enter}
      onPointerLeave={leave}
      style={{ position: "relative", aspectRatio: String(item.aspect), width: "100%", overflow: "hidden", background: item.palette.bg }}
    >
      <Image
        src={tall ? tall.src : live.poster}
        width={tall ? tall.w : live.w * live.scale}
        height={tall ? tall.h : live.h * live.scale}
        sizes="(max-width: 768px) 50vw, 340px"
        alt={item.title}
        draggable={false}
        data-fade
        onLoad={fadeIn}
        {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
        style={{ display: "block", width: "100%", height: "100%", objectFit: fit, objectPosition: anchor }}
      />
      {play ? (
        <iframe
          src={live.src}
          title={item.title}
          sandbox="allow-scripts allow-forms"
          tabIndex={-1}
          aria-hidden
          onLoad={() => setReady(true)}
          style={{
            position: "absolute",
            left: play.x,
            top: play.y,
            width: play.w,
            height: play.h,
            border: 0,
            transform: `scale(${play.scale})`,
            transformOrigin: "0 0",
            /* the card is a link: clicks go through to it */
            pointerEvents: "none",
            opacity: ready ? 1 : 0,
            transition: "opacity .2s",
          }}
        />
      ) : null}
    </div>
  );
}
