<script lang="ts">
  import { onMount } from "svelte";
  import { type UploadStatus } from "./upload-ring";
  import UploadRing from "./UploadRing.svelte";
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

  let guide = $state.raw(START);
  let film = $state.raw(START);
  let sending = $state.raw({ guide: fakeUpload((next) => (guide = next)), film: fakeUpload((next) => (film = next), 0.62) });
  onMount(() => {
    sending.guide.start();
    sending.film.start();
    return () => {
      sending.guide.stop();
      sending.film.stop();
    };
  });
</script>

<div style="display: grid; justify-items: center; gap: 14px; padding: 48px 16px; border-radius: 20px; background: #eef2ff">
  <UploadRing
    name="brand-guidelines.pdf"
    size={24.6e6}
    progress={guide.progress}
    status={guide.status}
    onCancel={sending.guide.cancel}
    onRetry={sending.guide.retry}
  /><UploadRing
    name="launch-film.mp4"
    size={318e6}
    progress={film.progress}
    status={film.status}
    error="The connection dropped"
    onCancel={sending.film.cancel}
    onRetry={sending.film.retry}
  />
</div>
