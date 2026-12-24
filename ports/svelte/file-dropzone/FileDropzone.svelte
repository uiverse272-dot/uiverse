<script lang="ts">
  /**
   * File drop with a queue. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <FileDropzone title="Drop your drawings here" accept={["png", "jpg", "pdf"]} maxSize={10e6}
   *     upload={(file, progress, signal) => sendFile(file, progress, signal)} />
   *
   * You write `upload`: call progress(0 … 1) as it goes, resolve when done, reject to offer a retry,
   * and listen to `signal`, which aborts when the file is removed. Drop, browse and paste all work;
   * files that are too big or the wrong type say why and never reach you.
   */
  import { onMount, untrack } from "svelte";
  import { type Entry, sizeOf, typeOf, type Upload } from "./file-dropzone";
  import { toCss } from "./style";
  import "./file-dropzone.css";

  let {
    title,
    upload,
    accept,
    maxSize = Infinity,
    onDone,
  }: {
    title: string;
    upload: Upload;
    /** file endings, such as ["png", "pdf"] */ accept?: string[];
    /** in bytes */ maxSize?: number;
    onDone?: (file: File) => void;
  } = $props();

  let files = $state.raw<Entry[]>([]);
  let over = $state(false);
  let input = $state<HTMLInputElement>();
  let next = 0;
  let current = untrack(() => files);
  $effect(() => {
    current = files;
  });
  /* leaving the page stops what is still on its way and frees the pictures */
  onMount(
    () => () =>
      current.forEach((f) => {
        f.stop?.abort();
        if (f.picture) URL.revokeObjectURL(f.picture);
      }),
  );

  const change = (id: number, to: Partial<Entry>) => (files = files.map((f) => (f.id === id ? { ...f, ...to } : f)));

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
    files = [...added, ...files];
    for (const f of added) if (f.stop) void send(f.id, f.file, f.stop);
  }
  function remove(gone: Entry[]) {
    for (const f of gone) {
      f.stop?.abort();
      if (f.picture) URL.revokeObjectURL(f.picture);
    }
    files = files.filter((f) => !gone.some((g) => g.id === f.id));
  }
  function again(f: Entry) {
    const stop = new AbortController();
    change(f.id, { state: "going", got: 0, why: undefined, stop });
    void send(f.id, f.file, stop);
  }
  const done = $derived(files.filter((f) => f.state === "done"));
  const going = $derived(files.filter((f) => f.state === "going").length);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="uv-drop"
  data-over={over || undefined}
  ondragover={(e) => {
    if (!e.dataTransfer!.types.includes("Files")) return;
    e.preventDefault();
    over = true;
  }}
  ondragleave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && (over = false)}
  ondrop={(e) => {
    e.preventDefault();
    over = false;
    add(e.dataTransfer!.files);
  }}
  onpaste={(e) => e.clipboardData!.files.length && add(e.clipboardData!.files)}
>
  <div class="uv-drop-zone">
    <div>
      <h2>{title}</h2>
      <p>{[accept?.join(", ").toUpperCase(), maxSize < Infinity ? `up to ${sizeOf(maxSize)} each` : ""].filter(Boolean).join(", ")}</p>
      <button type="button" class="uv-drop-browse" onclick={() => input!.click()}>Browse files</button><input
        bind:this={input}
        type="file"
        multiple
        hidden
        aria-label="Files"
        accept={accept?.map((a) => `.${a}`).join(",")}
        onchange={(e) => {
          add(e.currentTarget.files!);
          e.currentTarget.value = "";
        }}
      />
    </div>
    <svg viewBox="0 0 160 124" aria-hidden="true">
      <path d="M18 114V22h40l10 12h70v14" /><g>
        <path d="M46 8h52l18 18v74H46Z" /><path d="M98 8v18h18M58 44h44M58 56h44M58 68h28" fill="none" />
      </g><path class="uv-drop-lid" d="M18 114 34 54h120l-16 60Z" />
    </svg>
  </div>
  <div class="uv-drop-top">
    <span role="status">
      {files.length ? `${done.length} of ${files.length} uploaded${going ? `, ${going} on the way` : ""}` : "Nothing here yet"}
    </span>{#if done.length}<button type="button" onclick={() => remove(done)}>Clear finished</button>{/if}
  </div>
  <ul>
    {#each files as f (f.id)}<li data-state={f.state}>
        <span style={toCss(f.picture ? { backgroundImage: `url("${f.picture}")` } : undefined)}>
          {#if !f.picture}{typeOf(f.file.name).slice(0, 4).toUpperCase()}{/if}
        </span>
        <div>
          <b title={f.file.name}>{f.file.name}</b><small>
            {f.state === "failed"
              ? f.why
              : f.state === "done"
                ? `${sizeOf(f.file.size)}, uploaded`
                : `${sizeOf(f.file.size * f.got)} of ${sizeOf(f.file.size)}`}
          </small>{#if f.state === "going"}<progress value={f.got} aria-label={f.file.name}></progress>{/if}
        </div>
        <div>
          {#if f.state === "failed" && f.retry}<button type="button" aria-label={`Try ${f.file.name} again`} onclick={() => again(f)}>
              <svg viewBox="0 0 24 24"><path d="M19 8A8 8 0 1 0 20 13M20 4v5h-5" /></svg>
            </button>{/if}<button type="button" aria-label={`Remove ${f.file.name}`} onclick={() => remove([f])}>
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </li>{/each}
  </ul>
</div>
