<script setup lang="ts">
/**
 * File drop with a queue. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FileDropzone title="Drop your drawings here" :accept="['png', 'jpg', 'pdf']" :max-size="10e6"
 *     :upload="(file, progress, signal) => sendFile(file, progress, signal)" />
 *
 * You write `upload`: call progress(0 … 1) as it goes, resolve when done, reject to offer a retry,
 * and listen to `signal`, which aborts when the file is removed. Drop, browse and paste all work;
 * files that are too big or the wrong type say why and never reach you.
 */
import { computed, onBeforeUnmount, ref, shallowRef, useTemplateRef } from "vue";
import { type Entry, sizeOf, typeOf, type Upload } from "./file-dropzone";
import { useEffect } from "./effect";
import "./file-dropzone.css";

const {
  title,
  upload,
  accept,
  maxSize = Infinity,
  onDone,
} = defineProps<{
  title: string;
  upload: Upload;
  /** file endings, such as ["png", "pdf"] */ accept?: string[];
  /** in bytes */ maxSize?: number;
  onDone?: (file: File) => void;
}>();

const files = shallowRef<Entry[]>([]);
const over = ref(false);
const input = useTemplateRef<HTMLInputElement>("input");
let next = 0;
let current = files.value;
useEffect(() => {
  current = files.value;
}, [files]);
/* leaving the page stops what is still on its way and frees the pictures */
onBeforeUnmount(() =>
  current.forEach((f) => {
    f.stop?.abort();
    if (f.picture) URL.revokeObjectURL(f.picture);
  }),
);

const change = (id: number, to: Partial<Entry>) => (files.value = files.value.map((f) => (f.id === id ? { ...f, ...to } : f)));

async function send(id: number, file: File, stop: AbortController) {
  try {
    await upload(
      file,
      (share) => {
        if (!stop.signal.aborted) change(id, { got: Math.min(1, share) });
      },
      stop.signal,
    );
    if (stop.signal.aborted) return;
    change(id, { state: "done", got: 1 });
    onDone?.(file);
  } catch (e) {
    if (!stop.signal.aborted) change(id, { state: "failed", retry: true, why: e instanceof Error && e.message ? e.message : "The upload stopped" });
  }
}
function add(list: FileList) {
  const added = [...list].map((file): Entry => {
    const id = next++;
    const why =
      accept && !accept.includes(typeOf(file.name))
        ? "That type isn't accepted here"
        : file.size > maxSize
          ? `${sizeOf(file.size)} is over the ${sizeOf(maxSize)} limit`
          : undefined;
    if (why) return { id, file, got: 0, state: "failed", why };
    return {
      id,
      file,
      got: 0,
      state: "going",
      stop: new AbortController(),
      picture: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    };
  });
  files.value = [...added, ...files.value];
  for (const f of added) if (f.stop) void send(f.id, f.file, f.stop);
}
function remove(gone: Entry[]) {
  for (const f of gone) {
    f.stop?.abort();
    if (f.picture) URL.revokeObjectURL(f.picture);
  }
  files.value = files.value.filter((f) => !gone.some((g) => g.id === f.id));
}
function again(f: Entry) {
  const stop = new AbortController();
  change(f.id, { state: "going", got: 0, why: undefined, stop });
  void send(f.id, f.file, stop);
}
const done = computed(() => files.value.filter((f) => f.state === "done"));
const going = computed(() => files.value.filter((f) => f.state === "going").length);

const onDragover = (e: DragEvent) => {
  if (!e.dataTransfer!.types.includes("Files")) return;
  e.preventDefault();
  over.value = true;
};
const onDrop = (e: DragEvent) => {
  e.preventDefault();
  over.value = false;
  add(e.dataTransfer!.files);
};
</script>

<template>
  <div
    class="uv-drop"
    :data-over="over || undefined"
    @dragover="onDragover"
    @dragleave="(e) => !(e.currentTarget as HTMLDivElement).contains(e.relatedTarget as Node) && (over = false)"
    @drop="onDrop"
    @paste="(e) => e.clipboardData!.files.length && add(e.clipboardData!.files)"
  >
    <div class="uv-drop-zone">
      <div>
        <h2>{{ title }}</h2>
        <p>{{ [accept?.join(", ").toUpperCase(), maxSize < Infinity ? `up to ${sizeOf(maxSize)} each` : ""].filter(Boolean).join(", ") }}</p>
        <button type="button" class="uv-drop-browse" @click="input!.click()">Browse files</button
        ><input
          ref="input"
          type="file"
          multiple
          hidden
          aria-label="Files"
          :accept="accept?.map((a) => `.${a}`).join(',')"
          @change="
            (e) => {
              add((e.target as HTMLInputElement).files!);
              (e.target as HTMLInputElement).value = '';
            }
          "
        />
      </div>
      <svg viewBox="0 0 160 124" aria-hidden="true">
        <path d="M18 114V22h40l10 12h70v14" />
        <g>
          <path d="M46 8h52l18 18v74H46Z" />
          <path d="M98 8v18h18M58 44h44M58 56h44M58 68h28" fill="none" />
        </g>
        <path class="uv-drop-lid" d="M18 114 34 54h120l-16 60Z" />
      </svg>
    </div>
    <div class="uv-drop-top">
      <span role="status">{{
        files.length ? `${done.length} of ${files.length} uploaded${going ? `, ${going} on the way` : ""}` : "Nothing here yet"
      }}</span
      ><button v-if="done.length" type="button" @click="remove(done)">Clear finished</button>
    </div>
    <ul>
      <li v-for="f in files" :key="f.id" :data-state="f.state">
        <span :style="f.picture ? { backgroundImage: `url(&quot;${f.picture}&quot;)` } : undefined"
          ><template v-if="!f.picture">{{ typeOf(f.file.name).slice(0, 4).toUpperCase() }}</template></span
        >
        <div>
          <b :title="f.file.name">{{ f.file.name }}</b
          ><small>{{
            f.state === "failed"
              ? f.why
              : f.state === "done"
                ? `${sizeOf(f.file.size)}, uploaded`
                : `${sizeOf(f.file.size * f.got)} of ${sizeOf(f.file.size)}`
          }}</small
          ><progress v-if="f.state === 'going'" :value="f.got" :aria-label="f.file.name"></progress>
        </div>
        <div>
          <button v-if="f.state === 'failed' && f.retry" type="button" :aria-label="`Try ${f.file.name} again`" @click="again(f)">
            <svg viewBox="0 0 24 24"><path d="M19 8A8 8 0 1 0 20 13M20 4v5h-5" /></svg></button
          ><button type="button" :aria-label="`Remove ${f.file.name}`" @click="remove([f])">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>
