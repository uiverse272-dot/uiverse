<script lang="ts">
  import { untrack } from "svelte";
  import { calm, EASE, MAX, over, type Photo, picture, ratio, type Text } from "./gallery-lightbox";
  import { toCss } from "./style";
  import CopyLink from "./CopyLink.svelte";
  import Filmstrip from "./Filmstrip.svelte";
  import Histogram from "./Histogram.svelte";
  import Icon from "./Icon.svelte";
  import "./gallery-lightbox.css";

  let {
    photos,
    start,
    from,
    thumbOf,
    onClose,
    linkFor,
    text,
  }: {
    photos: Photo[];
    start: number;
    from: HTMLElement;
    thumbOf: (p: Photo) => HTMLElement;
    onClose: (last: Photo) => void;
    linkFor?: (p: Photo) => string;
    text: Text;
  } = $props();

  const n = $derived(photos.length);
  /* counts on past the ends, so the last photo and the first are neighbours like any others */
  let pos = $state(untrack(() => start));
  const photoAt = (k: number) => photos[((k % n) + n) % n];
  const index = $derived(((pos % n) + n) % n);
  const photo = $derived(photos[index]);
  let zoom = $state(1);
  let info = $state(innerWidth >= 900);
  let dialog = $state<HTMLDialogElement>();
  let shade = $state<HTMLDivElement>();
  let stage = $state<HTMLDivElement>();
  let track = $state<HTMLDivElement>();
  let view = { s: 1, x: 0, y: 0 };
  let entry = null as number | "fade" | null;
  const points = new Map<number, { x: number; y: number }>();
  let grip: { mode: "" | "pan" | "swipe" | "down" | "pinch"; x: number; y: number; ox: number; oy: number; time: number; photo: boolean } | null =
    null;
  let lastTap = 0;

  const side = () => (getComputedStyle(stage!).direction === "rtl" ? -1 : 1);
  /* written straight to the element: a pan should not render the filmstrip sixty times a second */
  const paint = (smooth: boolean) => {
    const box = stage!,
      img = picture(box),
      v = view;
    const keep = (at: number, size: number, room: number) => {
      const most = Math.max(0, (size * v.s - room) / 2);
      return Math.max(-most, Math.min(most, at));
    };
    v.x = keep(v.x, img.offsetWidth, box.clientWidth);
    v.y = keep(v.y, img.offsetHeight, box.clientHeight);
    img.style.transition = smooth && !calm() ? `transform .22s ${EASE}` : "none";
    img.style.transform = v.s === 1 ? "" : `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    zoom = v.s;
  };
  /** Zooms to `s` and keeps the point under the pointer still. */
  const zoomTo = (s: number, smooth: boolean, clientX?: number, clientY?: number) => {
    const box = stage!.getBoundingClientRect(),
      v = view,
      next = Math.max(1, Math.min(MAX, s));
    const x = clientX === undefined ? 0 : clientX - box.x - box.width / 2,
      y = clientY === undefined ? 0 : clientY - box.y - box.height / 2;
    v.x = x - ((x - v.x) * next) / v.s;
    v.y = y - ((y - v.y) * next) / v.s;
    v.s = next;
    paint(smooth);
  };

  /* the photo flies here from its own place in the rows */
  $effect(() => {
    const box = stage!;
    if (!dialog!.open) dialog!.showModal();
    box.focus({ preventScroll: true });
    if (calm()) return;
    box.dataset.fly = "";
    const flight = picture(box).animate({ transform: [over(box, from), "none"] }, { duration: 360, easing: EASE });
    flight.onfinish = () => {
      delete box.dataset.fly;
    };
    return () => flight.cancel();
  });
  /* and leaves a gap there while it is away */
  $effect(() => {
    const thumb = thumbOf(photo);
    thumb.style.opacity = "0";
    return () => {
      thumb.style.opacity = "";
    };
  });
  $effect(() => {
    void pos;
    const start = entry;
    entry = null;
    track!.style.transform = "";
    if (start === null || calm()) return;
    track!.animate(start === "fade" ? { opacity: [0.2, 1] } : { transform: [`translateX(${start}px)`, "none"] }, { duration: 300, easing: EASE });
  });
  $effect(() => {
    void [paint, zoomTo];
    const box = stage!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomTo(view.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0028)), false, e.clientX, e.clientY);
    };
    const size = new ResizeObserver(() => paint(false));
    box.addEventListener("wheel", wheel, { passive: false }); /* React's own wheel listener can't stop the page scrolling */
    size.observe(box);
    return () => {
      box.removeEventListener("wheel", wheel);
      size.disconnect();
    };
  });

  function show(to: number, from: number | "fade") {
    view = { s: 1, x: 0, y: 0 };
    paint(false);
    entry = from;
    pos = to;
  }
  function go(d: number) {
    if (n < 2) return;
    /* starts from wherever a swipe, or the slide before it, has got to */
    const now = new DOMMatrix(getComputedStyle(track!).transform).m41;
    show(pos + d, now + d * side() * (stage!.clientWidth + 40));
  }
  const jump = (k: number) => {
    if (k !== index) show(pos + k - index, "fade");
  };
  function settle() {
    const from = getComputedStyle(track!).transform;
    track!.style.transform = shade!.style.opacity = "";
    if (!calm()) track!.animate({ transform: [from, "none"] }, { duration: 240, easing: EASE });
  }
  function close(pulled = 0) {
    const box = dialog!,
      v = view;
    if (box.dataset.closing !== undefined) return;
    if (calm()) return box.close();
    box.dataset.closing = stage!.dataset.fly = track!.style.transform = "";
    thumbOf(photo).scrollIntoView({ block: "nearest" });
    picture(stage!).animate(
      { transform: [`translate(${v.x}px, ${v.y + pulled}px) scale(${v.s})`, over(stage!, thumbOf(photo))] },
      { duration: 300, easing: EASE, fill: "forwards" },
    ).onfinish = () => box.close();
  }

  function down(e: PointerEvent) {
    if (e.button || (e.target as Element).closest("button")) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    grip = {
      mode: points.size > 1 ? "pinch" : "",
      x: e.clientX,
      y: e.clientY,
      ox: view.x,
      oy: view.y,
      time: e.timeStamp,
      photo: e.target instanceof HTMLImageElement,
    };
    if (points.size > 1) settle();
  }
  function move(e: PointerEvent) {
    const g = grip,
      was = points.get(e.pointerId),
      v = view;
    if (!g || !was) return;
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.mode === "pinch") {
      const other = [...points].find(([id]) => id !== e.pointerId)?.[1];
      if (!other) return;
      v.x += (e.clientX - was.x) / 2;
      v.y += (e.clientY - was.y) / 2;
      zoomTo(
        (v.s * Math.hypot(e.clientX - other.x, e.clientY - other.y)) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y)),
        false,
        (e.clientX + other.x) / 2,
        (e.clientY + other.y) / 2,
      );
      return;
    }
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.mode && Math.hypot(dx, dy) > 6) g.mode = v.s > 1 ? "pan" : Math.abs(dx) >= Math.abs(dy) ? "swipe" : "down";
    if (g.mode === "pan") {
      v.x = g.ox + dx;
      v.y = g.oy + dy;
      paint(false);
    }
    if (g.mode === "swipe") track!.style.transform = `translateX(${n > 1 ? dx : dx / 4}px)`;
    if (g.mode === "down") {
      track!.style.transform = `translateY(${dy}px)`;
      shade!.style.opacity = String(Math.max(0.3, 1 - Math.abs(dy) / 420));
    }
  }
  function up(e: PointerEvent) {
    const g = grip;
    if (!points.delete(e.pointerId) || !g || points.size) return;
    grip = null;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y,
      ended = e.type === "pointerup";
    if (!g.mode && ended) {
      if (e.timeStamp - lastTap < 300) zoomTo(view.s > 1 ? 1 : 2.5, true, e.clientX, e.clientY);
      else if (!g.photo) close();
      lastTap = e.timeStamp;
    } else if (g.mode === "swipe") {
      const far = Math.abs(dx) > Math.min(120, innerWidth * 0.2) || (Math.abs(dx) > 30 && e.timeStamp - g.time < 240);
      if (ended && far && n > 1) go(dx < 0 ? side() : -side());
      else settle();
    } else if (g.mode === "down") {
      if (ended && Math.abs(dy) > 120) close(dy);
      else settle();
    }
  }
  function key(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const v = view,
      arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (arrow && v.s > 1) {
      v.x -= arrow[0] * 80;
      v.y -= arrow[1] * 80;
      paint(true);
    } else if (arrow?.[0]) go(arrow[0] * side());
    else if (e.key === "+" || e.key === "=") zoomTo(v.s * 1.6, true);
    else if (e.key === "-") zoomTo(v.s / 1.6, true);
    else if (e.key === "0") zoomTo(1, true);
    else if (e.key.toLowerCase() === "i") info = !info;
    else if (e.key === "Home") jump(0);
    else if (e.key === "End") jump(n - 1);
    else return;
    e.preventDefault();
  }

  const count = $derived(text.of.replace("{i}", String(index + 1)).replace("{n}", String(n)));
</script>

<dialog
  bind:this={dialog}
  class="uv-gal-box"
  aria-label={text.viewer}
  onkeydown={key}
  onclose={() => onClose(photo)}
  oncancel={(e) => {
    e.preventDefault();
    if (info && innerWidth < 900) info = false;
    else close();
  }}
>
  <div class="uv-gal-shade" bind:this={shade}></div>
  <div class="uv-gal-bar">
    <p><b><bdi>{count}</bdi></b><span>{photo.series}</span></p>
    <button type="button" aria-label={text.zoomOut} disabled={zoom <= 1} onclick={() => zoomTo(view.s / 1.6, true)}>
      <Icon d="M5 12h14" />
    </button><button type="button" aria-label={text.reset} data-reset="true" onclick={() => zoomTo(1, true)}>{Math.round(zoom * 100)}%</button><button
      type="button"
      aria-label={text.zoomIn}
      disabled={zoom >= MAX}
      onclick={() => zoomTo(view.s * 1.6, true)}
    >
      <Icon d="M12 5v14M5 12h14" />
    </button><button type="button" aria-label={text.info} aria-pressed={info} onclick={() => (info = !info)}>
      <Icon d="M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 11v5.5M12 7.8v.2" />
    </button><button type="button" aria-label={text.close} onclick={() => close()}><Icon d="M6 6l12 12M18 6 6 18" /></button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="uv-gal-stage"
    bind:this={stage}
    tabindex={-1}
    role="group"
    aria-label={photo.title}
    data-zoomed={zoom > 1 || undefined}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
  >
    <div class="uv-gal-track" bind:this={track}>
      {#each n > 1 ? [-1, 0, 1] : [0] as d (pos + d)}{const p = $derived(photoAt(pos + d))}
        <div
          class="uv-gal-slide"
          data-now={d === 0 || undefined}
          aria-hidden={d !== 0}
          style={toCss({ "--d": d, ...ratio(p) } as Record<string, string | number>)}
        >
          <img src={p.src} alt={p.alt} draggable={false} style:background-image={`url(${JSON.stringify(p.thumb ?? p.src)})`} />
        </div>{/each}
    </div>
    {#if n > 1}<button type="button" class="uv-gal-turn" aria-label={text.previous} onclick={() => go(-1)}><Icon d="m15 5-7 7 7 7" /></button><button
        type="button"
        class="uv-gal-turn"
        aria-label={text.next}
        onclick={() => go(1)}
      >
        <Icon d="m9 5 7 7-7 7" />
      </button>{/if}
  </div>
  <Filmstrip {photos} {index} label={text.filmstrip} onPick={jump} />{#if info}<aside class="uv-gal-panel" aria-label={text.info}>
      <h3>{photo.title}</h3>
      {#if photo.place}<p>{photo.place}</p>{/if}{#if photo.note}<p>{photo.note}</p>{/if}{#key photo.src}<Histogram
          {photo}
        />{/key}{#if photo.details}<dl>
          {#each photo.details as [k, v] (k)}<div>
              <dt>{k}</dt>
              <dd><bdi>{v}</bdi></dd>
            </div>{/each}
        </dl>{/if}{#if linkFor}{#key photo.title}<CopyLink url={linkFor(photo)} {text} />{/key}{/if}
    </aside>{/if}
  <p class="uv-gal-say" aria-live="polite">{count}: {photo.title}</p>
</dialog>
