"use client";

/**
 * Avatar set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Avatar name="Safiya" size={56} status="online" />
 *   <Avatar name="Pia Holm" src={photo} />            a photo, with the drawn face behind it
 *   <AvatarStack names={["Ezra", "Bibi", "Otto"]} max={2} />
 *
 * Faces are drawn from the name, so the same name always gets the same face and nobody has to
 * upload a photo. faceSvg(name) returns the drawing as text, for saving or for an email.
 */
import { useState } from "react";

const css = `
.uv-av { position: relative; flex: none; display: inline-block; box-sizing: border-box; width: var(--s); height: var(--s); border-radius: 32%; }
.uv-av svg, .uv-av img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; border-radius: inherit; object-fit: cover; }
.uv-av::after { box-sizing: border-box; position: absolute; inset-inline-end: -3px; bottom: -3px; width: max(11px, calc(var(--s) * .27)); aspect-ratio: 1; border: 3px solid var(--uv-surface, #fffdf5); border-radius: 50%; }
.uv-av[data-status]::after { content: ""; background: #23a566; }
.uv-av[data-status="busy"]::after { background: #e4483a; }
.uv-av[data-status="away"]::after { background: var(--uv-surface, #fffdf5); box-shadow: inset 0 0 0 3px #97899f; }
.uv-av .uv-av-eyes { transform-origin: 50px 50px; animation: uv-av-blink 5s infinite; }
@keyframes uv-av-blink { 0%, 95%, 100% { transform: scaleY(1); } 97.5% { transform: scaleY(.1); } }
.uv-av-stack { display: flex; padding-inline-start: 10px; }
.uv-av-stack > * { margin-inline-start: -10px; box-shadow: 0 0 0 3px var(--uv-surface, #fffdf5); transition: margin .3s cubic-bezier(.3, 1.4, .5, 1), transform .2s; }
.uv-av-stack:is(:hover, :focus-within) > * { margin-inline-start: 4px; }
.uv-av-stack > .uv-av:hover { transform: translateY(-5px) rotate(-3deg); }
.uv-av-stack > button { width: 44px; height: 44px; padding: 0; border: 0; border-radius: 32%; background: #2b1c3d; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
.uv-av-stack > button:focus-visible { outline: 2px solid #2b1c3d; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .uv-av, .uv-av *, .uv-av-stack > * { animation: none !important; transition: none !important; } }
`;
const Style = () => <style href="uv-avatar-kit" precedence="medium">{css}</style>;

/* the same name always gives the same numbers, so the same face */
function seeded(name: string) {
  let h = 2166136261;
  for (const c of name.trim().toLowerCase()) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return (n: number) => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) % n; };
}
const ink = "#2b1c3d";
const skins = ["#f6cfae", "#e0a478", "#b97849", "#8b5534", "#5d3826"];
const hairs = [ink, "#6a3820", "#d9772b", "#e9c15a", "#8b8494", "#c9405f"];
const backs = ["#ff8f70", "#6fc6b4", "#8fa8f5", "#f3a6c8", "#ffc145", "#a98be0"];
const tops = [ink, "#f6f1ff", "#e4483a", "#2a6f8f", "#3c8a55"];
const long = 6;
const styles: ((hair: string, top: string) => string)[] = [
  (c) => `<path d="M24 48c-4-30 14-36 27-36s30 8 25 36c-4-12-10-18-26-18S28 36 24 48Z" fill="${c}"/>`,
  (c) => `<g fill="${c}"><circle cx="30" cy="27" r="11"/><circle cx="44" cy="19" r="12"/><circle cx="60" cy="20" r="12"/><circle cx="72" cy="30" r="10"/><circle cx="25" cy="40" r="7"/><circle cx="75" cy="41" r="7"/></g>`,
  (c) => `<path d="M24 46c0-24 12-31 27-31s27 9 25 31c-8-2-19-7-24-15-6 9-17 14-28 15Z" fill="${c}"/><circle cx="50" cy="10" r="9" fill="${c}"/>`,
  (c) => `<path d="M26 44c-2-20 8-28 24-28s26 8 24 28c-3-7-5-10-8-12H34c-3 2-6 5-8 12Z" fill="${c}"/>`,
  () => "",
  (c, t) => `<path d="M23 42c0-22 13-29 27-29s27 7 27 29Z" fill="${t}"/><rect x="20" y="36" width="60" height="9" rx="4.5" fill="${c}"/><circle cx="50" cy="11" r="5" fill="${c}"/>`,
  (c) => `<path d="M25 46c1-20 11-27 25-27s24 7 25 27c-12-2-18-7-22-14-5 8-14 13-28 14Z" fill="${c}"/>`,
];
const eyes = [
  `<circle cx="40" cy="50" r="3.4" fill="${ink}"/><circle cx="60" cy="50" r="3.4" fill="${ink}"/>`,
  `<path d="M36 51q4-6 8 0M56 51q4-6 8 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  `<circle cx="40" cy="50" r="5.5" fill="#fff"/><circle cx="60" cy="50" r="5.5" fill="#fff"/><circle cx="41" cy="51" r="3" fill="${ink}"/><circle cx="61" cy="51" r="3" fill="${ink}"/>`,
];
const mouths = [
  `<path d="M42 61q8 8 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  `<path d="M41 60h18q-2 9-9 9t-9-9Z" fill="${ink}"/>`,
  `<path d="M45 63h10" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
  `<circle cx="50" cy="63" r="4" fill="${ink}"/>`,
];
const extras = [
  "",
  `<g fill="none" stroke="${ink}" stroke-width="2.4"><circle cx="40" cy="50" r="9"/><circle cx="60" cy="50" r="9"/><path d="M49 49h2"/></g>`,
  `<g fill="#ff6f6155"><circle cx="33" cy="59" r="5"/><circle cx="67" cy="59" r="5"/></g>`,
  `<g fill="#0003"><circle cx="35" cy="58" r="1.2"/><circle cx="39" cy="60" r="1.2"/><circle cx="65" cy="58" r="1.2"/><circle cx="61" cy="60" r="1.2"/></g>`,
  `<path d="M25 57v5M75 57v5" stroke="#ffd84d" stroke-width="3.4" stroke-linecap="round"/>`,
];

/** The drawing as an SVG string. The name only picks parts and is never written into it. */
export function faceSvg(name: string) {
  const r = seeded(name || "?");
  const skin = skins[r(5)], hair = hairs[r(6)], back = backs[r(6)], top = tops[r(5)], style = r(7), mouth = mouths[r(4)], eye = eyes[r(3)], extra = extras[r(5)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${back}"/>${style === long ? `<path d="M50 8C20 8 16 44 20 84l60 0C84 44 80 8 50 8Z" fill="${hair}"/>` : ""}<path d="M14 104c2-22 16-29 36-29s34 7 36 29Z" fill="${top}"/><path d="M41 64h18v14a9 9 0 0 1-18 0Z" fill="${skin}"/><path d="M41 71q9 7 18 0v5a9 9 0 0 1-18 0Z" fill="#0002"/><circle cx="25" cy="51" r="6" fill="${skin}"/><circle cx="75" cy="51" r="6" fill="${skin}"/><rect x="26" y="22" width="48" height="50" rx="24" fill="${skin}"/>${styles[style](hair, top)}<g class="uv-av-eyes">${eye}</g>${mouth}${extra}</svg>`;
}

type Status = "online" | "busy" | "away";

export function Avatar({ name, size = 44, status, src }: { name: string; size?: number; status?: Status; src?: string }) {
  const [broken, setBroken] = useState("");
  return (
    <span className="uv-av" role="img" aria-label={status ? `${name}, ${status}` : name} title={name} data-status={status} style={{ "--s": `${size}px` } as React.CSSProperties}>
      <Style />
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: faceSvg(name) }} />
      {src && src !== broken ? <img src={src} alt="" onError={() => setBroken(src)} /> : null}
    </span>
  );
}

/** Overlapping faces that fan out under the pointer, with a button for the rest. */
export function AvatarStack({ names, max = 5 }: { names: string[]; max?: number }) {
  const [all, setAll] = useState(false);
  const rest = names.length - max;
  return (
    <div className="uv-av-stack">
      <Style />
      {names.slice(0, all ? undefined : max).map((n) => <Avatar key={n} name={n} />)}
      {rest > 0 ? <button type="button" aria-expanded={all} aria-label={all ? "Show fewer" : `Show ${rest} more`} onClick={() => setAll(!all)}>{all ? "−" : `+${rest}`}</button> : null}
    </div>
  );
}

const pool = "Juniper Tomasz Amara Pip Solveig Hassan Clementine Yuki Ravi Odette Malik Freya Nico Zadie Bruno Imani".split(" ");

export default function AvatarKitExample() {
  const [name, setName] = useState("Juniper");
  const card = { display: "grid", gap: 14, padding: 20, borderRadius: 24, background: "#fffdf5" };
  const button = { height: 42, border: 0, borderRadius: 14, background: "#efe5fb", color: "inherit", font: "inherit", fontWeight: 700, cursor: "pointer" };
  function save() {
    const a = document.createElement("a");
    a.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSvg(name))}`;
    a.download = "avatar.svg";
    a.click();
  }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 14, maxWidth: 720, padding: 20, borderRadius: 30, background: "#ffdf6b", color: ink, font: '15px/1.35 "Chalkboard SE", "Comic Neue", "Trebuchet MS", sans-serif' }}>
      <div style={{ ...card, justifyItems: "center" }}>
        <Avatar name={name} size={168} />
        <input aria-label="Name" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} style={{ boxSizing: "border-box", width: "100%", height: 48, border: `2px solid ${ink}`, borderRadius: 14, background: "#fff", color: "inherit", font: "inherit", fontSize: 18, fontWeight: 700, textAlign: "center" }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%" }}>
          <button type="button" style={button} onClick={() => setName(pool[(pool.indexOf(name) + 5) % pool.length])}>Another</button>
          <button type="button" style={button} onClick={save}>Save SVG</button>
        </div>
      </div>
      <div style={card}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <Avatar name="Safiya" size={72} status="online" /><Avatar name="Otto" size={56} status="busy" /><Avatar name="Wren" status="away" /><Avatar name="Kofi" size={32} />
        </div>
        <AvatarStack names={["Marlow", "Safiya", "Ezra", "Bibi", "Otto", "Wren"]} max={3} />
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Avatar name="Ezra" status="online" /><span><b>Ezra</b><br />Sketching the lobby</span></div>
      </div>
    </div>
  );
}
