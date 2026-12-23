"use client";

/**
 * Skeleton to content. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Skeleton loading={!post} label="Post"><h3><Bone lines={2}>{post?.title}</Bone></h3></Skeleton>
 *
 * Write the layout once: each Bone covers its own children until the content is there, then fades away.
 * It takes the size of what it wraps. Where nothing exists yet, reserve the room with `lines` (in the font around it)
 * or a height in `style`; that room is kept afterwards, so nothing below moves. What is inside a loading Skeleton cannot
 * be used or read, so keep buttons that must work outside. Put one Skeleton around a whole list: each one announces itself.
 */
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";

const css = `
.uv-bone, .uv-bone * { box-sizing: border-box; }
.uv-bone { --_bg: var(--uv-bone, #e7e5e4); position: relative; display: block; min-height: calc(var(--_n, 0) * 1lh); border-radius: 6px; }
.uv-bone-real { display: block; height: 100%; border-radius: inherit; transition: opacity .5s var(--_d), transform .5s cubic-bezier(.2, .8, .2, 1) var(--_d); }
.uv-bone-real[data-clamp] { display: -webkit-box; height: auto; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: var(--_n); }
.uv-bone-cover { position: absolute; inset: 0; display: flex; flex-direction: column; border-radius: inherit; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .4s var(--_d), visibility 0s calc(.4s + var(--_d)); }
.uv-bone-cover i { position: relative; flex: 1; overflow: hidden; width: var(--_w, 100%); max-width: 100%; border-radius: inherit; background: var(--_bg); }
/* one bar for each line of text, the last one shorter */
.uv-bone-cover[data-lines] i { flex: none; height: .72lh; margin-block: .14lh; border-radius: 6px; }
.uv-bone-cover[data-lines] i:last-child:not(:first-child) { width: var(--_w, 62%); }
.uv-bone[data-loading] > .uv-bone-real { opacity: 0; visibility: hidden; transform: translateY(4px); transition: none; }
.uv-bone[data-loading] > .uv-bone-cover { opacity: 1; visibility: visible; transition: none; }
.uv-bone[data-loading] i::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #fff0, #ffffffbf, #fff0); transform: translateX(-100%); animation: uv-bone-sweep 1.3s ease-in-out infinite; }
.uv-bone[data-loading] i:dir(rtl)::after { animation-direction: reverse; }
@keyframes uv-bone-sweep { to { transform: translateX(100%); } }
.uv-bone-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .uv-bone * { transition: none !important; } .uv-bone[data-loading] i::after { animation: none; } }
`;

const Loading = createContext(false);

export function Skeleton({
  loading, label, children, loadingText = `Loading ${label}`, loadedText = `${label} loaded`,
}: {
  loading: boolean;
  /** what is loading, for screen readers */
  label: string;
  children: ReactNode;
  loadingText?: string;
  loadedText?: string;
}) {
  /* content that was there from the start has nothing to announce */
  const [seen, setSeen] = useState(loading);
  if (loading && !seen) setSeen(true);
  return (
    <div aria-busy={loading} style={{ position: "relative" }}>
      <style href="uv-skeleton-to-content" precedence="medium">{css}</style>
      <span className="uv-bone-sr" role="status">{loading ? loadingText : seen ? loadedText : ""}</span>
      <div inert={loading}><Loading value={loading}>{children}</Loading></div>
    </div>
  );
}

export function Bone({
  as: Tag = "span", lines, clamp, width, delay = 0, style, children,
}: {
  /** "span" is allowed inside headings and paragraphs; use "div" around block content */
  as?: "span" | "div";
  /** room for this many lines of text */
  lines?: number;
  /** cut longer text at `lines`, so it cannot push anything down */
  clamp?: boolean;
  /** width of the grey bar only, for example "120px" */
  width?: string;
  /** ms to wait before showing, so pieces arrive one after another */
  delay?: number;
  /** for the box itself: a height, a width, a border radius */
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const loading = useContext(Loading);
  return (
    <Tag className="uv-bone" data-loading={loading || undefined} style={{ "--_n": lines, "--_w": width, "--_d": `${delay}ms`, ...style } as CSSProperties}>
      <Tag className="uv-bone-real" data-clamp={(clamp && !!lines) || undefined}>{children}</Tag>
      <span className="uv-bone-cover" data-lines={lines} aria-hidden="true">{Array.from({ length: lines ?? 1 }, (_, i) => <i key={i} />)}</span>
    </Tag>
  );
}

type Post = { author: string; initials: string; when: string; title: string; text: string; tags: string[] };
/* sample post, invented */
const POST: Post = { author: "Noura Alsaud", initials: "NA", when: "2 hours ago", title: "Golden hour at the edge of the escarpment", text: "An hour from the city, the cliffs drop 300 metres to the plain. Go an hour before sunset and bring water.", tags: ["Travel", "Desert", "Hiking"] };

export default function SkeletonToContentExample() {
  const [post, setPost] = useState<Post | null>(null);
  /* stands in for your request */
  useEffect(() => {
    if (post) return;
    const t = setTimeout(() => setPost(POST), 1800);
    return () => clearTimeout(t);
  }, [post]);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 18, padding: "28px 16px", borderRadius: 20, background: "#f5f5f4", color: "#1c1917", font: '14px/1.45 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' }}>
      <div style={{ width: "100%", maxWidth: 340 }}>
        <Skeleton loading={!post} label="Post">
          <article style={{ overflow: "hidden", border: "1px solid #e7e5e4", borderRadius: 18, background: "#fff", boxShadow: "0 20px 40px -28px #0000004d" }}>
            <Bone as="div" style={{ height: 170, borderRadius: 0 }}>
              <div style={{ height: "100%", background: "radial-gradient(circle at 50% 55%, #fff7ed 10px, #fdc78e 60px, #fff7ed8c 61px, #fff7ed00 110px), radial-gradient(60% 80% at 30% 20%, #fde68a, #fde68a00 60%), linear-gradient(135deg, #f97316, #be123c)" }} />
            </Bone>
            <div style={{ display: "grid", gap: 10, padding: "16px 18px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Bone delay={50} style={{ flex: "none", width: 34, height: 34, borderRadius: "50%" }}>
                  <span aria-hidden="true" style={{ display: "grid", placeItems: "center", height: "100%", borderRadius: "50%", background: "linear-gradient(135deg, #7c5ce0, #5457d6)", color: "#fff", fontSize: 13, fontWeight: 700 }}>{post?.initials}</span>
                </Bone>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 650 }}><Bone lines={1} width="120px" delay={100}>{post?.author}</Bone></div>
                  <div style={{ color: "#6b655f", fontSize: 12 }}><Bone lines={1} width="70px" delay={120}>{post?.when}</Bone></div>
                </div>
              </div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, lineHeight: 1.45, letterSpacing: "-.01em" }}><Bone lines={2} clamp delay={180}>{post?.title}</Bone></h3>
              <p style={{ margin: 0, color: "#57534e" }}><Bone lines={3} clamp delay={240}>{post?.text}</Bone></p>
              <Bone as="div" width="180px" delay={300} style={{ height: 24 }}>
                <div style={{ display: "flex", gap: 6 }}>{post?.tags.map((t) => <span key={t} style={{ padding: "3px 9px", borderRadius: 99, background: "#f5f5f4", color: "#57534e", fontSize: 12, lineHeight: "18px" }}>{t}</span>)}</div>
              </Bone>
            </div>
          </article>
        </Skeleton>
      </div>
      <button type="button" onClick={() => setPost(null)} style={{ height: 44, padding: "0 18px", border: "1px solid #d6d3d1", borderRadius: 10, background: "#fff", color: "inherit", font: "inherit", fontWeight: 600, cursor: "pointer" }}>Reload</button>
    </div>
  );
}
