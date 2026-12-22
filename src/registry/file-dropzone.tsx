"use client";

/**
 * File drop with a queue. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FileDropzone title="Drop your drawings here" accept={["png", "jpg", "pdf"]} maxSize={10e6}
 *     upload={(file, progress, signal) => sendFile(file, progress, signal)} />
 *
 * You write `upload`: call progress(0 … 1) as it goes, resolve when done, reject to offer a retry,
 * and listen to `signal`, which aborts when the file is removed. Drop, browse and paste all work;
 * files that are too big or the wrong type say why and never reach you.
 */
import { useEffect, useRef, useState } from "react";

const css = `
.uv-drop, .uv-drop * { box-sizing: border-box; }
.uv-drop { --_deep: #0f359f; --_soft: #c5d3ff; --_pop: var(--uv-accent, #ffe14a); padding: 22px; color: #fff; font-size: 14px; line-height: 1.4; background: linear-gradient(#ffffff14 1px, #0000 1px) 0 0 / 24px 24px, linear-gradient(90deg, #ffffff14 1px, #0000 1px) 0 0 / 24px 24px, var(--uv-surface, #1746d1); }
.uv-drop button { margin: 0; padding: 0; border: 0; border-radius: 4px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-drop :focus-visible { outline: 2px solid var(--_pop); outline-offset: 2px; }
.uv-drop-zone { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 180px; padding: 20px clamp(16px, 4vw, 34px); border: 2px dashed #fff; border-radius: 4px; background: var(--uv-surface, #1746d1); transition: background .2s, border-color .2s; }
.uv-drop-zone h2 { margin: 0; font-size: clamp(22px, 4vw, 30px); font-weight: 600; line-height: 1.1; letter-spacing: -.02em; }
.uv-drop-zone p { margin: 6px 0 14px; color: var(--_soft); }
.uv-drop .uv-drop-browse { height: 42px; padding: 0 18px; background: var(--_pop); color: #10226b; font-weight: 700; }
.uv-drop-zone svg { flex: none; width: 150px; overflow: visible; fill: var(--uv-surface, #1746d1); stroke: #fff; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.uv-drop-zone g { transition: transform .45s cubic-bezier(.3, 1.5, .5, 1); }
.uv-drop-lid { transform-origin: 18px 114px; transition: transform .35s cubic-bezier(.3, 1.2, .5, 1); }
.uv-drop[data-over] .uv-drop-zone { background: var(--_deep); border-color: var(--_pop); }
.uv-drop[data-over] g { transform: translateY(20px); }
.uv-drop[data-over] .uv-drop-lid { transform: skewX(-16deg) scaleY(.82); }
.uv-drop-top { display: flex; align-items: center; justify-content: space-between; min-height: 34px; margin: 18px 0 6px; }
.uv-drop-top button { text-decoration: underline; text-underline-offset: 3px; }
.uv-drop ul { margin: 0; padding: 0; list-style: none; }
.uv-drop li { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 9px 0; border-top: 1px solid #ffffff55; }
.uv-drop li > span { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 4px; background: var(--_deep) center / cover; font-size: 12px; font-weight: 700; }
.uv-drop li b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.uv-drop li small { color: var(--_soft); font-size: 13px; }
.uv-drop li[data-state="failed"] small { color: var(--_pop); }
.uv-drop progress { display: block; appearance: none; width: 100%; height: 4px; margin-top: 5px; border: 0; background: #ffffff40; }
.uv-drop progress::-webkit-progress-bar { background: #ffffff40; }
.uv-drop progress::-webkit-progress-value { background: var(--_pop); transition: width .2s linear; }
.uv-drop progress::-moz-progress-bar { background: var(--_pop); }
.uv-drop li > div:last-child { display: flex; }
.uv-drop li button { display: grid; place-items: center; width: 38px; height: 38px; }
.uv-drop li button:hover { background: var(--_deep); }
.uv-drop li button svg { width: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 540px) { .uv-drop { padding: 14px; } .uv-drop-zone svg { display: none; } }
@media (prefers-reduced-motion: reduce) { .uv-drop * { transition: none !important; } }
`;

export type Upload = (file: File, progress: (share: number) => void, signal: AbortSignal) => Promise<unknown>;
type Entry = { id: number; file: File; got: number; state: "going" | "done" | "failed"; why?: string; retry?: boolean; picture?: string; stop?: AbortController };

const sizeOf = (n: number) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`);
const typeOf = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "file");

export function FileDropzone({ title, upload, accept, maxSize = Infinity, onDone }: { title: string; upload: Upload; /** file endings, such as ["png", "pdf"] */ accept?: string[]; /** in bytes */ maxSize?: number; onDone?: (file: File) => void }) {
  const [files, setFiles] = useState<Entry[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef(0);
  const current = useRef(files);
  useEffect(() => { current.current = files; }, [files]);
  /* leaving the page stops what is still on its way and frees the pictures */
  useEffect(() => () => current.current.forEach((f) => { f.stop?.abort(); if (f.picture) URL.revokeObjectURL(f.picture); }), []);

  const change = (id: number, to: Partial<Entry>) => setFiles((all) => all.map((f) => (f.id === id ? { ...f, ...to } : f)));

  async function send(id: number, file: File, stop: AbortController) {
    try {
      await upload(file, (share) => { if (!stop.signal.aborted) change(id, { got: Math.min(1, share) }); }, stop.signal);
      if (stop.signal.aborted) return;
      change(id, { state: "done", got: 1 });
      onDone?.(file);
    } catch (e) {
      if (!stop.signal.aborted) change(id, { state: "failed", retry: true, why: e instanceof Error && e.message ? e.message : "The upload stopped" });
    }
  }
  function add(list: FileList) {
    const added = [...list].map((file): Entry => {
      const id = next.current++;
      const why = accept && !accept.includes(typeOf(file.name)) ? "That type isn't accepted here" : file.size > maxSize ? `${sizeOf(file.size)} is over the ${sizeOf(maxSize)} limit` : undefined;
      if (why) return { id, file, got: 0, state: "failed", why };
      return { id, file, got: 0, state: "going", stop: new AbortController(), picture: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined };
    });
    setFiles((all) => [...added, ...all]);
    for (const f of added) if (f.stop) void send(f.id, f.file, f.stop);
  }
  function remove(gone: Entry[]) {
    for (const f of gone) { f.stop?.abort(); if (f.picture) URL.revokeObjectURL(f.picture); }
    setFiles((all) => all.filter((f) => !gone.some((g) => g.id === f.id)));
  }
  function again(f: Entry) {
    const stop = new AbortController();
    change(f.id, { state: "going", got: 0, why: undefined, stop });
    void send(f.id, f.file, stop);
  }
  const done = files.filter((f) => f.state === "done"), going = files.filter((f) => f.state === "going").length;
  return (
    <div
      className="uv-drop" data-over={over || undefined}
      onDragOver={(e) => { if (!e.dataTransfer.types.includes("Files")) return; e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
      onPaste={(e) => e.clipboardData.files.length && add(e.clipboardData.files)}
    >
      <style href="uv-file-dropzone" precedence="medium">{css}</style>
      <div className="uv-drop-zone">
        <div>
          <h2>{title}</h2>
          <p>{[accept?.join(", ").toUpperCase(), maxSize < Infinity ? `up to ${sizeOf(maxSize)} each` : ""].filter(Boolean).join(", ")}</p>
          <button type="button" className="uv-drop-browse" onClick={() => input.current!.click()}>Browse files</button>
          <input ref={input} type="file" multiple hidden aria-label="Files" accept={accept?.map((a) => `.${a}`).join(",")} onChange={(e) => { add(e.target.files!); e.target.value = ""; }} />
        </div>
        <svg viewBox="0 0 160 124" aria-hidden="true"><path d="M18 114V22h40l10 12h70v14" /><g><path d="M46 8h52l18 18v74H46Z" /><path d="M98 8v18h18M58 44h44M58 56h44M58 68h28" fill="none" /></g><path className="uv-drop-lid" d="M18 114 34 54h120l-16 60Z" /></svg>
      </div>
      <div className="uv-drop-top">
        <span role="status">{files.length ? `${done.length} of ${files.length} uploaded${going ? `, ${going} on the way` : ""}` : "Nothing here yet"}</span>
        {done.length ? <button type="button" onClick={() => remove(done)}>Clear finished</button> : null}
      </div>
      <ul>
        {files.map((f) => (
          <li key={f.id} data-state={f.state}>
            <span style={f.picture ? { backgroundImage: `url("${f.picture}")` } : undefined}>{f.picture ? null : typeOf(f.file.name).slice(0, 4).toUpperCase()}</span>
            <div>
              <b title={f.file.name}>{f.file.name}</b>
              <small>{f.state === "failed" ? f.why : f.state === "done" ? `${sizeOf(f.file.size)}, uploaded` : `${sizeOf(f.file.size * f.got)} of ${sizeOf(f.file.size)}`}</small>
              {f.state === "going" ? <progress value={f.got} aria-label={f.file.name} /> : null}
            </div>
            <div>
              {f.state === "failed" && f.retry ? <button type="button" aria-label={`Try ${f.file.name} again`} onClick={() => again(f)}><svg viewBox="0 0 24 24"><path d="M19 8A8 8 0 1 0 20 13M20 4v5h-5" /></svg></button> : null}
              <button type="button" aria-label={`Remove ${f.file.name}`} onClick={() => remove([f])}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* acts an upload out, so nothing leaves the page. Put your request here. The first PDF loses its connection */
let dropped = false;
const pretend: Upload = async (file, progress, signal) => {
  for (let got = 0; got < 1; got += 0.05) {
    await new Promise((r) => setTimeout(r, 80));
    if (signal.aborted) return;
    progress(got);
    if (got > 0.6 && !dropped && file.name.endsWith(".pdf")) { dropped = true; throw new Error("Lost the connection"); }
  }
};

export default function FileDropzoneExample() {
  return <div style={{ maxWidth: 760, borderRadius: 8, overflow: "hidden", fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif' }}><FileDropzone title="Drop your drawings here" accept={["png", "jpg", "jpeg", "svg", "pdf"]} maxSize={10e6} upload={pretend} /></div>;
}
