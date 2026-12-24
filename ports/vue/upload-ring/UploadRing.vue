<script setup lang="ts">
/**
 * Upload progress ring. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <UploadRing :name="file.name" :size="file.size" :progress="sent" :status="status" :error="error" @cancel="() => xhr.abort()" @retry="start" />
 *
 * `progress` is the real share sent, 0 to 1: `e.loaded / e.total` from `xhr.upload.onprogress` (fetch cannot report it).
 * At 1 it reads "Finishing" until you set `status` to "done", because the server may still refuse the file.
 * Screen readers can read the percentage at any time, and hear only how the upload ends.
 */
import { computed, useId, useTemplateRef } from "vue";
import { LABELS, MARKS, ROUND, type UploadStatus } from "./upload-ring";
import { left } from "./left";
import { useEffect } from "./effect";
import "./upload-ring.css";

const { name, progress, status, size, error, onCancel, onRetry, labels } = defineProps<{
  name: string;
  /** 0 to 1 */
  progress: number;
  status: UploadStatus;
  /** in bytes; adds "11.4 of 24.6 MB" */
  size?: number;
  /** why it failed, shown in place of "Upload failed" */
  error?: string;
  /** shows a cancel button while it uploads */
  onCancel?: () => void;
  /** shows a retry button after it failed or was cancelled */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
}>();

const id = useId();
const root = useTemplateRef<HTMLDivElement>("root");
let onButton = false as boolean;
const t = computed(() => ({ ...LABELS, ...labels }));
const share = computed(() => (status === "done" ? 1 : Math.min(1, Math.max(0, progress || 0))));
const percent = computed(() => Math.floor(share.value * 100));
const made = computed(() => ((size ?? 0) < 1e6 ? ["KB", 1e3] : (size ?? 0) < 1e9 ? ["MB", 1e6] : ["GB", 1e9]) as [string, number]);
const unit = computed(() => made.value[0]);
const by = computed(() => made.value[1]);
const amount = (bytes: number) => (bytes / by.value).toFixed(size! / by.value < 100 ? 1 : 0);
const total = computed(() => (size === undefined ? "" : `${amount(size)}\u00a0${unit.value}`));
const sent = computed(() => (size === undefined ? "" : `${amount(size * share.value)} of ${total.value}`));
const line = computed(() =>
  ({
    uploading: [share.value < 1 ? t.value.uploading : t.value.finishing, share.value < 1 ? sent.value : total.value],
    done: [t.value.done, total.value],
    failed: [error || t.value.failed],
    cancelled: [t.value.cancelled],
  })[status]
    .filter(Boolean)
    .join(" · "),
);
const uploading = computed(() => status === "uploading");
const action = computed(() => (uploading.value ? onCancel : status === "done" ? undefined : onRetry));

/* the upload can end while its cancel button has the focus: keep the place in the page */
useEffect(() => {
  if (!action.value && onButton) {
    onButton = false;
    root.value!.focus({ preventScroll: true });
  }
}, [action]);
</script>

<template>
  <div class="uv-ring" :data-status="status" ref="root" role="group" :aria-label="name" :tabindex="-1">
    <div
      class="uv-ring-dial"
      role="progressbar"
      :aria-label="name"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="percent"
      :aria-valuetext="`${percent}%, ${line}`"
    >
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <defs>
          <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
            <stop style="stop-color: var(--_a)" />
            <stop offset="1" stop-color="#22c55e" />
          </linearGradient>
        </defs>
        <circle class="uv-ring-track" cx="36" cy="36" r="31" />
        <circle
          class="uv-ring-bar"
          :data-empty="share === 0 || undefined"
          cx="36"
          cy="36"
          r="31"
          :stroke="`url(#${id})`"
          :stroke-dasharray="ROUND"
          :stroke-dashoffset="ROUND * (1 - share)"
        /></svg
      ><span class="uv-ring-fill"></span><span class="uv-ring-pct">{{ percent }}%</span
      ><span class="uv-ring-mark"
        ><svg viewBox="0 0 30 30" aria-hidden="true"><path :key="status" :d="MARKS[status]" /></svg
      ></span>
    </div>
    <div class="uv-ring-text">
      <b>{{ name }}</b
      ><span>{{ line }}</span>
    </div>
    <span class="uv-ring-sr" role="status"
      ><template v-if="!uploading">{{ `${name}: ${line}` }}</template></span
    ><button
      v-if="action"
      type="button"
      :aria-label="`${uploading ? t.cancel : t.retry}: ${name}`"
      :title="uploading ? t.cancel : t.retry"
      @click="action"
      @focusin="
        () => {
          onButton = true;
        }
      "
      @focusout="
        left($event, () => {
          onButton = false;
        })
      "
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="uploading ? 'm7 7 10 10M17 7 7 17' : 'M19 12a7 7 0 1 1-2.2-5.1L19 9M19 4v5h-5'" /></svg>
    </button>
  </div>
</template>
