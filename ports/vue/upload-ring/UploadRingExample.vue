<script setup lang="ts">
import { shallowRef } from "vue";
import { type UploadStatus } from "./upload-ring";
import { useEffect } from "./effect";
import UploadRing from "./UploadRing.vue";
import "./upload-ring.css";

/* Stands in for a real upload: uneven steps like a network, and one that drops the first time. Yours sets the same two values from xhr events. */
type Upload = { progress: number; status: UploadStatus; tries: number };
const START: Upload = { progress: 0, status: "uploading", tries: 0 };
function fakeUpload(show: (upload: Upload) => void, failsAt?: number) {
  let now = START,
    timer: ReturnType<typeof setInterval> | undefined;
  const set = (next: Upload) => {
    now = next;
    show(now);
    if (now.status !== "uploading") clearInterval(timer);
  };
  const start = () => {
    clearInterval(timer);
    timer = setInterval(() => {
      const luck = Math.random(),
        progress = Math.min(1, now.progress + (luck < 0.25 ? 0 : luck * 0.035));
      if (failsAt && !now.tries && progress >= failsAt) set({ ...now, status: "failed" });
      else set({ ...now, progress, status: progress === 1 ? "done" : now.status });
    }, 60);
  };
  return {
    start,
    stop: () => clearInterval(timer),
    cancel: () => set({ ...now, status: "cancelled" }),
    retry: () => {
      set({ progress: 0, status: "uploading", tries: now.tries + 1 });
      start();
    },
  };
}

const guide = shallowRef(START);
const film = shallowRef(START);
const sending = shallowRef({ guide: fakeUpload((next) => (guide.value = next)), film: fakeUpload((next) => (film.value = next), 0.62) });
useEffect(() => {
  sending.value.guide.start();
  sending.value.film.start();
  return () => {
    sending.value.guide.stop();
    sending.value.film.stop();
  };
});
</script>

<template>
  <div style="display: grid; justify-items: center; gap: 14px; padding: 48px 16px; border-radius: 20px; background: #eef2ff">
    <UploadRing
      name="brand-guidelines.pdf"
      :size="24.6e6"
      :progress="guide.progress"
      :status="guide.status"
      @cancel="sending.guide.cancel"
      @retry="sending.guide.retry"
    /><UploadRing
      name="launch-film.mp4"
      :size="318e6"
      :progress="film.progress"
      :status="film.status"
      error="The connection dropped"
      @cancel="sending.film.cancel"
      @retry="sending.film.retry"
    />
  </div>
</template>
