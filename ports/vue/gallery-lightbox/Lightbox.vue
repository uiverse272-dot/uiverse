<script setup lang="ts">
import { computed, ref, useTemplateRef, type CSSProperties } from "vue";
import { calm, EASE, MAX, over, type Photo, picture, ratio, type Text } from "./gallery-lightbox";
import { useEffect } from "./effect";
import CopyLink from "./CopyLink.vue";
import Filmstrip from "./Filmstrip.vue";
import Histogram from "./Histogram.vue";
import Icon from "./Icon.vue";
import "./gallery-lightbox.css";

const { photos, start, from, thumbOf, onClose, linkFor, text } = defineProps<{
  photos: Photo[];
  start: number;
  from: HTMLElement;
  thumbOf: (p: Photo) => HTMLElement;
  onClose: (last: Photo) => void;
  linkFor?: (p: Photo) => string;
  text: Text;
}>();

const n = computed(() => photos.length);
/* counts on past the ends, so the last photo and the first are neighbours like any others */
const pos = ref(start);
const photoAt = (k: number) => photos[((k % n.value) + n.value) % n.value];
const index = computed(() => ((pos.value % n.value) + n.value) % n.value);
const photo = computed(() => photos[index.value]);
const zoom = ref(1);
const info = ref(innerWidth >= 900);
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const shade = useTemplateRef<HTMLDivElement>("shade");
const stage = useTemplateRef<HTMLDivElement>("stage");
const track = useTemplateRef<HTMLDivElement>("track");
let view = { s: 1, x: 0, y: 0 };
let entry = null as number | "fade" | null;
const points = new Map<number, { x: number; y: number }>();
let grip: { mode: "" | "pan" | "swipe" | "down" | "pinch"; x: number; y: number; ox: number; oy: number; time: number; photo: boolean } | null = null;
let lastTap = 0;

const side = () => (getComputedStyle(stage.value!).direction === "rtl" ? -1 : 1);
/* written straight to the element: a pan should not render the filmstrip sixty times a second */
const paint = (smooth: boolean) => {
  const box = stage.value!,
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
  zoom.value = v.s;
};
/** Zooms to `s` and keeps the point under the pointer still. */
const zoomTo = (s: number, smooth: boolean, clientX?: number, clientY?: number) => {
  const box = stage.value!.getBoundingClientRect(),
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
useEffect(() => {
  const box = stage.value!;
  if (!dialog.value!.open) dialog.value!.showModal();
  box.focus({ preventScroll: true });
  if (calm()) return;
  box.dataset.fly = "";
  const flight = picture(box).animate({ transform: [over(box, from), "none"] }, { duration: 360, easing: EASE });
  flight.onfinish = () => {
    delete box.dataset.fly;
  };
  return () => flight.cancel();
}, [() => from]);
/* and leaves a gap there while it is away */
useEffect(() => {
  const thumb = thumbOf(photo.value);
  thumb.style.opacity = "0";
  return () => {
    thumb.style.opacity = "";
  };
}, [photo, () => thumbOf]);
useEffect(() => {
  const start = entry;
  entry = null;
  track.value!.style.transform = "";
  if (start === null || calm()) return;
  track.value!.animate(start === "fade" ? { opacity: [0.2, 1] } : { transform: [`translateX(${start}px)`, "none"] }, { duration: 300, easing: EASE });
}, [pos]);
useEffect(() => {
  const box = stage.value!;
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
}, [() => paint, () => zoomTo]);

function show(to: number, from: number | "fade") {
  view = { s: 1, x: 0, y: 0 };
  paint(false);
  entry = from;
  pos.value = to;
}
function go(d: number) {
  if (n.value < 2) return;
  /* starts from wherever a swipe, or the slide before it, has got to */
  const now = new DOMMatrix(getComputedStyle(track.value!).transform).m41;
  show(pos.value + d, now + d * side() * (stage.value!.clientWidth + 40));
}
const jump = (k: number) => {
  if (k !== index.value) show(pos.value + k - index.value, "fade");
};
function settle() {
  const from = getComputedStyle(track.value!).transform;
  track.value!.style.transform = shade.value!.style.opacity = "";
  if (!calm()) track.value!.animate({ transform: [from, "none"] }, { duration: 240, easing: EASE });
}
function close(pulled = 0) {
  const box = dialog.value!,
    v = view;
  if (box.dataset.closing !== undefined) return;
  if (calm()) return box.close();
  box.dataset.closing = stage.value!.dataset.fly = track.value!.style.transform = "";
  thumbOf(photo.value).scrollIntoView({ block: "nearest" });
  picture(stage.value!).animate(
    { transform: [`translate(${v.x}px, ${v.y + pulled}px) scale(${v.s})`, over(stage.value!, thumbOf(photo.value))] },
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
  if (g.mode === "swipe") track.value!.style.transform = `translateX(${n.value > 1 ? dx : dx / 4}px)`;
  if (g.mode === "down") {
    track.value!.style.transform = `translateY(${dy}px)`;
    shade.value!.style.opacity = String(Math.max(0.3, 1 - Math.abs(dy) / 420));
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
    if (ended && far && n.value > 1) go(dx < 0 ? side() : -side());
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
  else if (e.key.toLowerCase() === "i") info.value = !info.value;
  else if (e.key === "Home") jump(0);
  else if (e.key === "End") jump(n.value - 1);
  else return;
  e.preventDefault();
}

const count = computed(() => text.of.replace("{i}", String(index.value + 1)).replace("{n}", String(n.value)));

const pOf = (d: number) => photoAt(pos.value + d);
const onCancel = (e: Event) => {
  e.preventDefault();
  if (info.value && innerWidth < 900) info.value = false;
  else close();
};
</script>

<template>
  <dialog ref="dialog" class="uv-gal-box" :aria-label="text.viewer" @keydown="key" @close="onClose(photo)" @cancel="onCancel">
    <div class="uv-gal-shade" ref="shade"></div>
    <div class="uv-gal-bar">
      <p>
        <b
          ><bdi>{{ count }}</bdi></b
        ><span>{{ photo.series }}</span>
      </p>
      <button type="button" :aria-label="text.zoomOut" :disabled="zoom <= 1" @click="zoomTo(view.s / 1.6, true)"><Icon d="M5 12h14" /></button
      ><button type="button" :aria-label="text.reset" data-reset="true" @click="zoomTo(1, true)">{{ Math.round(zoom * 100) }}%</button
      ><button type="button" :aria-label="text.zoomIn" :disabled="zoom >= MAX" @click="zoomTo(view.s * 1.6, true)">
        <Icon d="M12 5v14M5 12h14" /></button
      ><button type="button" :aria-label="text.info" :aria-pressed="info" @click="info = !info">
        <Icon d="M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 11v5.5M12 7.8v.2" /></button
      ><button type="button" :aria-label="text.close" @click="close()"><Icon d="M6 6l12 12M18 6 6 18" /></button>
    </div>
    <div
      class="uv-gal-stage"
      ref="stage"
      :tabindex="-1"
      role="group"
      :aria-label="photo.title"
      :data-zoomed="zoom > 1 || undefined"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
    >
      <div class="uv-gal-track" ref="track">
        <div
          v-for="d in n > 1 ? [-1, 0, 1] : [0]"
          :key="pos + d"
          class="uv-gal-slide"
          :data-now="d === 0 || undefined"
          :aria-hidden="d !== 0"
          :style="{ '--d': d, ...ratio(pOf(d)) } as CSSProperties"
        >
          <img
            :src="pOf(d).src"
            :alt="pOf(d).alt"
            :draggable="false"
            :style="{ backgroundImage: `url(${JSON.stringify(pOf(d).thumb ?? pOf(d).src)})` }"
          />
        </div>
      </div>
      <template v-if="n > 1"
        ><button type="button" class="uv-gal-turn" :aria-label="text.previous" @click="go(-1)"><Icon d="m15 5-7 7 7 7" /></button
        ><button type="button" class="uv-gal-turn" :aria-label="text.next" @click="go(1)"><Icon d="m9 5 7 7-7 7" /></button
      ></template>
    </div>
    <Filmstrip :photos="photos" :index="index" :label="text.filmstrip" @pick="jump" />
    <aside v-if="info" class="uv-gal-panel" :aria-label="text.info">
      <h3>{{ photo.title }}</h3>
      <p v-if="photo.place">{{ photo.place }}</p>
      <p v-if="photo.note">{{ photo.note }}</p>
      <Histogram :key="photo.src" :photo="photo" />
      <dl v-if="photo.details">
        <div v-for="[k, v] in photo.details" :key="k">
          <dt>{{ k }}</dt>
          <dd>
            <bdi>{{ v }}</bdi>
          </dd>
        </div>
      </dl>
      <CopyLink v-if="linkFor" :key="photo.title" :url="linkFor(photo)" :text="text" />
    </aside>
    <p class="uv-gal-say" aria-live="polite">{{ count }}: {{ photo.title }}</p>
  </dialog>
</template>
