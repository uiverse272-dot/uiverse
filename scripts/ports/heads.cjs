// node heads.cjs vue|svelte slugs… : the usage comment on top of the main file speaks the framework's language
const fs = require("fs"); const [fw, ...slugs] = process.argv.slice(2), VUE = fw === "vue";
const low = (s) => s[0].toLowerCase() + s.slice(1), kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const close = (s, i, o, c) => { let d = 0; for (; i < s.length; i++) { if (/["'`]/.test(s[i])) { const q = s[i]; for (i++; i < s.length && s[i] !== q; i++) if (s[i] === "\\") i++; continue; } if (s[i] === o) d++; else if (s[i] === c && !--d) return i; } return -1; };
const h = (tag, text) => (VUE ? `() => h('${tag}', '${text}')` : null);
const S = { // slug: [[from, vue, svelte]]
  "status-pill": [["small: <span>4:32</span>, big: <TimerFace />", "small: '4:32', big: TimerFace", 'small: "4:32", big: timerFace']],
  "logo-reveal": [["Give it a new `key` to play it again. It is only CSS, so it plays before React has loaded.", "Give it a new `key` to play it again. It is only CSS, so it plays before any script has loaded.", "Wrap it in {#key} to play it again. It is only CSS, so it plays before any script has loaded."]],
  "text-effects": [[/give\s*\n\s*\* it a new `key` to replay it/, null, "wrap\n * it in {#key} to replay it"]],
  "voice-orb": [["`level` is a ref holding the loudness, 0 to 1: set `volume.current` from your audio, no re-render needed.", ...Array(2).fill("`level` is `{ current: 0 }`, the loudness from 0 to 1: set `volume.current` from your audio, nothing redraws.")]],
  "cursor-set": [[/<Torch [^\n]*<\/Torch>/, `<Torch :hidden="() => h('p', 'The key is under the mat')"><p>Nothing to see here</p></Torch>`, "<Torch>{#snippet hidden()}<p>The key is under the mat</p>{/snippet}<p>Nothing to see here</p></Torch>"]],
  "smart-tooltip": [[/<Popover [^\n]*<\/Popover>/, `<Popover label="View options" :trigger="() => h('button', 'View')">…</Popover>`, `<Popover label="View options">{#snippet trigger()}<button>View</button>{/snippet}…</Popover>`]],
  "side-drawer": [[/<Drawer [^\n]*<\/Drawer>/, `<Drawer :open="open" @close="() => (open = false)" title="Booking" :footer="() => h('button', 'Save')">…</Drawer>`, `<Drawer {open} onClose={() => (open = false)} title="Booking">{#snippet footer()}<button>Save</button>{/snippet}…</Drawer>`]],
  "shop-filters": [[/:render-item="[^\n]*\/>" \/>|renderItem=\{\(p\) => <ProductCard[^\n]*\/>/, `:render-item="(p) => h(ProductCard, p)" />`, "renderItem={product} />      product is a snippet: {#snippet product(p)}…{/snippet}"]],
  "glass-tab-bar": [["icon: <Basket />", "icon: Basket", "icon: basket"], ["`useGlass(ref)` gives", "`glass(element)` gives", "`glass(element)` gives"]],
  "order-tracking": [[/:map="<RouteMap[^\n]*\/>" \/>|map=\{<RouteMap[^\n]*\/>/, `:map="() => h(RouteMap, { path: 'M0 250 L412 40', progress: 0.6, label: 'Route to Grove Lane' })" />`, "map={route} />      route is a snippet that draws <RouteMap path=… progress={0.6} label=… />"]],
  "empty-states": [[/<EmptyState :?art=[^\n]* title/, '<EmptyState :art="ProjectsArt" title', "<EmptyState art={projects} title"]],
  "print-wipe": [[/<PrintWipe [^\n]*\/>/, `<PrintWipe label="Reveal the colour" :before="() => h('img', { src: '/drawing.png', alt: '' })" :after="() => h('img', { src: '/print.png', alt: '' })" />`, `<PrintWipe label="Reveal the colour">{#snippet before()}<img src="/drawing.png" alt="" />{/snippet}{#snippet after()}<img src="/print.png" alt="" />{/snippet}</PrintWipe>`]],
  "context-menu": [[/<div (:tab-index="0"|tabIndex=\{0\}|tabindex=\{0\})>/, '<div tabindex="0">', '<div tabindex="0">']],
  "marquee-set": [["{logos}", "…", "…"]],
  "skeleton-to-content": [["{post?.title}", "{{ post?.title }}", null]],
  "json-viewer": [["Pass `onChange` to allow", "Listen to `change` to allow", null]],
  "cookie-consent": [[/ \*   useEffect\(\(\) => setConsent\((.*)\), \[\]\);/, " *   onMounted(() => (consent.value = $1));", " *   onMount(() => { consent = $1; });"], ["setConsent(c); };", "consent.value = c; };", "consent = c; };"]],
  "stacked-toasts": [],
};
for (const s of slugs) for (const f of fs.readdirSync(`${__dirname}/out/${fw}/${s}`)) { if (!f.endsWith("." + fw)) continue; const p = `${__dirname}/out/${fw}/${s}/${f}`; const was = fs.readFileSync(p, "utf8"); let t = was;
  if (!VUE) { const all = fs.readdirSync(`${__dirname}/out/svelte/${s}`).filter((x) => x.endsWith(".svelte")).map((x) => fs.readFileSync(`${__dirname}/out/svelte/${s}/${x}`, "utf8")).join("\n"); if (/\{const /.test(all)) t = t.replace("Svelte 5, no dependencies", "Svelte 5.56 or newer, no dependencies"); }
  const m = t.match(/\/\*\*[\s\S]*?\*\//); if (m && /Uiverse Originals/.test(m[0])) { const ind = m[0].match(/\n( *) \*/)?.[1] ?? ""; let d = m[0].split("\n").map((l, i) => (i && l.startsWith(ind) ? l.slice(ind.length) : l)).join("\n");
    for (const [a, v, sv] of S[s] ?? []) { const b = VUE ? v : sv; if (b === null) continue; const n = d.replace(a, b); if (n === d) console.log("HEAD not found", fw, s, String(a).slice(0, 60)); d = n; }
    d = d.replace(/const \[(\w+), set\w+\] = useState(<.*?>)?\((.*)\);/g, (_, v, T = "", x) => (VUE ? `const ${v} = ref${T}(${x});` : `let ${v} = $state${T}(${x});`));
    if (VUE) { /* tags that ran over more than one line */ for (let k; (k = d.match(/ ([a-z]\w*)=\{/)); ) { const i = k.index + k[0].length - 1, e = close(d, i, "{", "}"); const x = d.slice(i + 1, e).replace(/"/g, "'"); d = `${d.slice(0, k.index)} ${/^on[A-Z]/.test(k[1]) ? "@" + kebab(low(k[1].slice(2))) : ":" + kebab(k[1])}="${x}"${d.slice(e + 1)}`; } }
    d = d.replace(/=(["{])set([A-Z]\w*)(["}])/g, (_, a, v, z) => `=${a}(v) => (${low(v)} = v)${z}`); if (s === "sidebar-nav") d = d.replace(/\(v\) => \(space = v\)/, "(v) => (space = v)").replace('workspace="helm"', VUE ? ':workspace="space"' : "workspace={space}");
    if (!VUE) d = d.replace(/ (\w+)=\{\1\}/g, " {$1}");
    if (/useState|React|=\{<|="<|(?<!\.)\bset[A-Z]\w+[(}"]|useEffect/.test(d)) console.log("HEAD still odd", fw, s, d.match(/.*(useState|React|=\{<|="<|\bset[A-Z]\w+[(}"]|useEffect).*/)[0].slice(0, 160));
    t = t.replace(m[0], () => d.split("\n").map((l, i) => (i ? ind + l : l)).join("\n")); }
  if (t !== was) fs.writeFileSync(p, t); }
