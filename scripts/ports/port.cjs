// node port.cjs vue|svelte slugs…  : React piece -> Vue / Svelte files in out/<fw>/<slug>/
const R = process.env.UIVERSE; // the repo: run.sh sets it
const ts = require(R + "/node_modules/typescript"), fs = require("fs"), path = require("path"), vm = require("vm");
/* Lightning CSS (Vite 8, Tailwind 4) moves font-variant-* in front of `font`, which then resets it: write the font in parts */
/* for older browsers Vite's minifier turns :dir(rtl) into a list of languages, so dir="rtl" alone would do nothing: say it with the attribute */
const rtlFix = (css) => css.replace(/:dir\(rtl\)/g, ':is([dir="rtl"], [dir="rtl"] *):not(:where([dir="rtl"] [dir="ltr"], [dir="rtl"] [dir="ltr"] *))');
const BLUR = new Set(["status-pill", "upload-ring", "empty-states", "mini-sheet", "share-dialog", "signup-wizard", "shop-filters"]);
const fontFix = (css) => css.replace(/\{([^{}]*)\}/g, (all, body) => { const m = body.match(/(^|[;{\s])font: ([^;]+);(?=[^{}]*font-variant)/); if (!m) return all; const v = m[2].trim(); let parts;
  if (v === "inherit") parts = ["font-family", "font-size", "font-weight", "font-style", "line-height"].map((k) => `${k}: inherit`);
  else { const q = v.match(/^(?:(italic)\s+)?(?:(\d{3}|bold)\s+)?([\d.]+(?:px|em|rem)|var\([^)]*\)|clamp\([^)]*\))(?:\/([\d.]+))?\s+(.+)$/); if (!q) { console.error("FONT?", v); return all; } parts = [`font-family: ${q[5]}`, `font-size: ${q[3]}`, `font-weight: ${q[2] ?? 400}`, `font-style: ${q[1] ?? "normal"}`, `line-height: ${q[4] ?? "normal"}`]; }
  return `{${body.replace(m[0], `${m[1]}${parts.join("; ")};`)}}`; });
const K = ts.SyntaxKind;
const [fw, ...slugs] = process.argv.slice(2), VUE = fw === "vue";
const opts = { target: 99, module: 99, moduleResolution: 100, jsx: 4, strict: true, noEmit: true, skipLibCheck: true, lib: ["lib.esnext.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"], types: ["react"], typeRoots: [R + "/node_modules/@types"], baseUrl: R };


const ATTR = { className: "class", htmlFor: "for", tabIndex: "tabindex", readOnly: "readonly", autoFocus: "autofocus", autoComplete: "autocomplete", inputMode: "inputmode", maxLength: "maxlength", minLength: "minlength", colSpan: "colspan", rowSpan: "rowspan", spellCheck: "spellcheck", contentEditable: "contenteditable", noValidate: "novalidate", enterKeyHint: "enterkeyhint", popoverTarget: "popovertarget", popoverTargetAction: "popovertargetaction", dateTime: "datetime", srcSet: "srcset", crossOrigin: "crossorigin", autoCapitalize: "autocapitalize", autoCorrect: "autocorrect", formNoValidate: "formnovalidate", accessKey: "accesskey", playsInline: "playsinline", autoPlay: "autoplay", fetchPriority: "fetchpriority", referrerPolicy: "referrerpolicy", acceptCharset: "accept-charset", encType: "enctype", hrefLang: "hreflang", useMap: "usemap", frameBorder: "frameborder", allowFullScreen: "allowfullscreen", xlinkHref: "xlink:href" };
const SVGKEEP = /^(viewBox|preserveAspectRatio|gradientUnits|gradientTransform|patternUnits|patternTransform|patternContentUnits|clipPathUnits|maskUnits|maskContentUnits|textLength|lengthAdjust|pathLength|stdDeviation|baseFrequency|numOctaves|stitchTiles|xChannelSelector|yChannelSelector|repeatCount|attributeName|calcMode|keyTimes|keySplines|markerWidth|markerHeight|markerUnits|refX|refY|spreadMethod|startOffset|tableValues|filterUnits|primitiveUnits|surfaceScale|specularConstant|specularExponent|diffuseConstant|kernelMatrix|edgeMode|limitingConeAngle|pointsAtX|pointsAtY|pointsAtZ)$/;
const UNITLESS = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth columnCount columns fillOpacity flex flexGrow flexShrink fontWeight gridArea gridColumn gridColumnEnd gridColumnStart gridRow gridRowEnd gridRowStart lineClamp lineHeight opacity order orphans scale strokeDashoffset strokeDasharray strokeOpacity strokeWidth tabSize widows zIndex zoom".split(" "));
const VOID = new Set("area br col hr img input link meta source track wbr".split(" "));
const VUEGLOBALS = new Set("Infinity undefined NaN isFinite isNaN parseFloat parseInt decodeURI decodeURIComponent encodeURI encodeURIComponent Math Number Date Array Object Boolean String RegExp Map Set JSON Intl BigInt console Error Symbol".split(" "));
const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const cssProp = (k) => (k.startsWith("--") ? k : kebab(k).replace(/^(webkit|moz|ms)-/, "-$1-"));
const attrName = (n) => ATTR[n] ?? (/^(aria-|data-)/.test(n) || SVGKEEP.test(n) ? n : /[A-Z]/.test(n) ? kebab(n) : n);
const evName = (n, tag, type) => { const e = n.slice(2).toLowerCase(); if (e === "change") return tag === "select" || (tag === "input" && /^(checkbox|radio|file)$/.test(type ?? "")) ? "change" : "input"; return { doubleclick: "dblclick", focus: "focusin", blur: "focusout" }[e] ?? e; };
const isJ = (n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n);
const some = (n, f) => { let r = false; (function q(m) { if (r) return; if (f(m)) r = true; else ts.forEachChild(m, q); })(n); return r; };
const hasJ = (n) => some(n, isJ);
const unp = (n) => { while (n && (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isSatisfiesExpression(n))) n = n.expression; return n; };
const unparen = (n) => { while (n && ts.isParenthesizedExpression(n)) n = n.expression; return n; };
/* ---- before converting: plain-number sizes in shared style objects get their px, and pre/<slug>.cjs may reword the source */
const plog = [];
function prep(slug, text) {
  const f = `${__dirname}/pre/${slug}.cjs`; if (fs.existsSync(f)) { const cut = (a, b, all) => { if (!text.includes(a)) throw new Error(`pre/${slug}: not found: ${a.slice(0, 90)}`); text = all ? text.split(a).join(b) : text.replace(a, () => b); }; const t0 = text; try { require(f)(cut, VUE, (g) => (text = g(text))); } catch (e) { plog.push(`${slug} PRE ${e.message}`); text = t0; } }
  const sf = ts.createSourceFile("x.tsx", text, 99, true, ts.ScriptKind.TSX), names = new Set(), nodes = new Set(), edits = [];
  const roots = (e) => { e = unp(e); if (!e) return; if (ts.isIdentifier(e)) names.add(e.text); else if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isCallExpression(e)) roots(e.expression); else if (ts.isConditionalExpression(e)) { roots(e.whenTrue); roots(e.whenFalse); } else if (ts.isBinaryExpression(e)) { roots(e.left); roots(e.right); } else if (ts.isObjectLiteralExpression(e)) for (const p of e.properties) if (ts.isSpreadAssignment(p)) roots(p.expression); };
  const objs = (e) => { e = unp(e); if (ts.isConditionalExpression(e)) { objs(e.whenTrue); objs(e.whenFalse); } else if (ts.isBinaryExpression(e)) { objs(e.left); objs(e.right); } else if (ts.isObjectLiteralExpression(e)) { nodes.add(e); for (const p of e.properties) if (ts.isSpreadAssignment(p)) objs(p.expression); } };
  (function q(n) { if (ts.isJsxAttribute(n) && n.name.getText() === "style" && n.initializer?.expression) { roots(n.initializer.expression); const e = unp(n.initializer.expression); if (!ts.isObjectLiteralExpression(e) || e.properties.some(ts.isSpreadAssignment)) objs(e); } if (n.type && /^(React\.)?CSSProperties$|Record<\w+, (React\.)?CSSProperties>/.test(n.type.getText())) { if (ts.isIdentifier(n.name ?? n)) names.add(n.name.text); } ts.forEachChild(n, q); })(sf);
  const deep = (n) => { (function q(m) { if (ts.isObjectLiteralExpression(m)) nodes.add(m); if (isJ(m)) return; ts.forEachChild(m, q); })(n); };
  (function q(n) { if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && names.has(n.name.text) && n.initializer) deep(n.initializer); ts.forEachChild(n, q); })(sf);
  const CSS = /^(width|height|(min|max)(Width|Height)|(block|inline)Size|(padding|margin|inset)(Top|Right|Bottom|Left|Inline|Block)?(Start|End)?|gap|rowGap|columnGap|top|left|right|bottom|fontSize|letterSpacing|border(\w*Radius|\w*Width|Spacing)?|outlineOffset|outlineWidth|textIndent|flexBasis|textUnderlineOffset|textDecorationThickness)$/;
  const num = (v, un) => { v = unp(v); if (ts.isNumericLiteral(v) && v.text !== "0") edits.push([v.getStart(), v.end, `"${v.text}px"`]); else if (ts.isPrefixUnaryExpression(v) && ts.isNumericLiteral(v.operand)) edits.push([v.getStart(), v.end, `"${v.getText()}px"`]); else if (ts.isConditionalExpression(v)) { num(v.whenTrue); num(v.whenFalse); } else if (!ts.isStringLiteral(v) && !ts.isNoSubstitutionTemplateLiteral(v) && !ts.isTemplateExpression(v) && !ts.isNumericLiteral(v)) plog.push(`${slug} STYLE? ${v.parent.getText()}`); };
  for (const o of nodes) for (const p of o.properties) if (ts.isPropertyAssignment(p) && CSS.test(p.name.text ?? "")) num(p.initializer);
  for (const [a, b, t] of edits.sort((x, y) => y[0] - x[0])) text = text.slice(0, a) + t + text.slice(b);
  return text;
}
const host = ts.createCompilerHost(opts), gsf = host.getSourceFile; const prepped = new Map();
const readSrc = (f) => { if (!prepped.has(f)) prepped.set(f, prep(path.basename(f, ".tsx"), fs.readFileSync(f, "utf8"))); return prepped.get(f); };
host.getSourceFile = (f, ...a) => (f.startsWith(R + "/src/registry/") && f.endsWith(".tsx") ? ts.createSourceFile(f, readSrc(f), 99, true, ts.ScriptKind.TSX) : gsf.call(host, f, ...a));
const isNull = (n) => { n = unp(n); return n.kind === K.NullKeyword || (ts.isIdentifier(n) && n.text === "undefined") || (ts.isStringLiteral(n) && n.text === "") || n.kind === K.FalseKeyword; };
const program = ts.createProgram(slugs.map((s) => `${R}/src/registry/${s}.tsx`), opts, host), ck = program.getTypeChecker();
const preErr = program.getSyntacticDiagnostics(); for (const d of [...preErr, ...(process.env.TSC ? program.getSemanticDiagnostics() : [])]) if (d.file?.fileName.includes("/registry/")) plog.push(`${path.basename(d.file.fileName, ".tsx")} SOURCE:${d.file.getLineAndCharacterOfPosition(d.start).line + 1} ${ts.flattenDiagnosticMessageText(d.messageText, " ").slice(0, 200)}`);

function port(slug) {
  const file = `${R}/src/registry/${slug}.tsx`, sf = program.getSourceFile(file), src = sf.text, warn = [];
  const flag = (m, n) => { const l = n ? sf.getLineAndCharacterOfPosition(n.getStart()).line + 1 : 0; warn.push(`${slug}:${l} ${m}${n ? " · " + n.getText().replace(/\s+/g, " ").slice(0, 110) : ""}`); };
  const sym = (id) => { let s = ck.getSymbolAtLocation(id); if (id.parent && ts.isShorthandPropertyAssignment(id.parent)) s = ck.getShorthandAssignmentValueSymbol(id.parent); if (s && s.flags & ts.SymbolFlags.Alias) { try { return s; } catch {} } return s; };
  const from = (id, mod) => { const s = ck.getSymbolAtLocation(id), d = s?.declarations?.[0]; return !!d && ts.isImportSpecifier(d) && d.parent.parent.parent.moduleSpecifier.text === mod; };
  const reactName = (e) => (ts.isIdentifier(e) && (from(e, "react") || from(e, "react-dom")) ? e.text : ts.isPropertyAccessExpression(e) && e.expression.getText() === "React" ? e.name.text : ts.isQualifiedName?.(e) && e.left.getText() === "React" ? e.right.text : null);

  /* ---- css: run the module with React stubbed, and read it */
  const cssNames = sf.statements.filter((s) => ts.isVariableStatement(s) && /css$/i.test(s.declarationList.declarations[0].name.getText())).map((s) => s.declarationList.declarations[0].name.getText());
  const cjs = ts.transpileModule(src, { compilerOptions: { module: 1, target: 99, jsx: 2 } }).outputText, any = new Proxy(function () {}, { get: () => any, apply: () => any });
  const ex = {}; vm.runInNewContext(cjs + `;exports.__css=[${cssNames.join(",")}].join("\\n")`, { exports: ex, module: { exports: ex }, require: () => any, React: any, Intl, console, Date, Math, TextEncoder, URL }, { timeout: 3000 });
  const css = ex.__css.trim() + "\n";

  /* ---- top level */
  const comps = [], jsxConsts = [], hooks = [], pure = [], typed = [], tops = new Map();
  const reactTyped = (n) => some(n, (m) => (ts.isTypeReferenceNode(m) && !!reactName(m.typeName)));
  let head = "";
  for (const s of sf.statements) {
    if (!head && !ts.isImportDeclaration(s)) { const c = (ts.getLeadingCommentRanges(src, s.pos) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n"); if (/Uiverse Originals/.test(c) && /^const css\b/.test(s.getText())) head = c; }
    if (ts.isImportDeclaration(s)) { if (s.moduleSpecifier.text !== "react" && s.moduleSpecifier.text !== "react-dom") flag("import", s); if (!head) head = (ts.getLeadingCommentRanges(src, s.pos) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n"); continue; }
    if (ts.isExpressionStatement(s) && ts.isStringLiteral(s.expression)) continue;
    const decl = ts.isVariableStatement(s) ? s.declarationList.declarations[0] : s, name = decl.name?.getText(), fn = ts.isFunctionDeclaration(s) ? s : ts.isVariableStatement(s) && decl.initializer && (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer)) ? decl.initializer : null;
    if (cssNames.includes(name)) continue;
    const doc = (ts.getLeadingCommentRanges(src, s.pos) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n");
    const e = { s, decl, name, fn, doc, ex: (ts.getCombinedModifierFlags(decl) & ts.ModifierFlags.Export) !== 0 || s.modifiers?.some((m) => m.kind === K.ExportKeyword), def: s.modifiers?.some((m) => m.kind === K.DefaultKeyword) };
    if (!head && doc.startsWith("/**")) { head = doc; e.doc = ""; }
    if (fn && /^[A-Z]/.test(name) && hasJ(fn)) { if (/^\s*<style[^>]*>\{\w+\}<\/style>\s*$/.test(unparen(fn.body).getText?.() ?? "")) { e.styleOnly = true; tops.set(name, e); continue; } e.kind = "comp"; comps.push(e); }
    else if (fn && /^use[A-Z]/.test(name)) { e.kind = "hook"; hooks.push(e); flag("own hook", decl); }
    else if (hasJ(s)) { e.kind = "jsx"; jsxConsts.push(e); }
    else if (ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) { e.isType = true; e.kind = reactTyped(s) ? "typed" : "pure"; (reactTyped(s) ? typed : pure).push(e); }
    else { e.kind = "pure"; pure.push(e); }
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) { if (ts.isIdentifier(d.name)) tops.set(d.name.text, e); else for (const x of d.name.elements) if (x.name) tops.set(x.name.getText(), e); }
    else if (name) tops.set(name, e);
  }
  /* a type that names a React-typed type is one too */
  for (let again = true; again;) { again = false; for (const e of [...pure]) if (e.isType && some(e.s, (m) => ts.isIdentifier(m) && m !== e.decl.name && ["typed"].includes(tops.get(m.text)?.kind) && ts.isTypeReferenceNode(m.parent))) { e.kind = "typed"; pure.splice(pure.indexOf(e), 1); typed.push(e); again = true; } }

  const C = { Rich: false, out: {} };
  const compNames = new Set(comps.map((c) => c.name));
  const tail = ts.createPrinter({ removeComments: true });

  /* ---- types */
  const htmlAttrs = (tag) => { const T = { button: "Button", canvas: "Canvas", input: "Input", a: "Anchor", div: "", span: "", select: "Select", textarea: "Textarea", form: "Form", dialog: "Dialog", section: "", img: "Img", svg: "SVG", p: "", h1: "", h2: "", details: "Details", label: "Label" }[tag]; if (T === undefined) { flag("tag type " + tag); return "HTMLAttributes"; } return VUE ? (T === "SVG" ? "SVGAttributes" : `${T}HTMLAttributes`.replace("SVGHTML", "SVG")) : tag === "svg" ? "SVGAttributes<SVGSVGElement>" : T ? `HTML${T}Attributes` : `HTMLAttributes<${{ div: "HTMLDivElement", span: "HTMLSpanElement", section: "HTMLElement", p: "HTMLParagraphElement" }[tag] ?? "HTMLElement"}>`; };
  function typeRule(n, need) {
    if (ts.isTypeReferenceNode(n)) {
      const r = reactName(n.typeName);
      if (r) switch (r) {
        case "ReactNode": case "ReactElement": need.rich = true; return "Rich";
        case "CSSProperties": if (VUE) { need.vueTypes.add("CSSProperties"); return "CSSProperties"; } return "Record<string, string | number>";
        case "ComponentProps": case "ComponentPropsWithoutRef": case "ComponentPropsWithRef": { const a = n.typeArguments[0]; if (ts.isLiteralTypeNode(a)) { const t = htmlAttrs(a.literal.text); need.attrs.add(t.replace(/<.*/, "")); return t; } flag("ComponentProps of", n); return "object"; }
        case "HTMLAttributes": need.attrs.add("HTMLAttributes"); return VUE ? "HTMLAttributes" : "HTMLAttributes<HTMLElement>";
        case "KeyboardEvent": case "PointerEvent": case "MouseEvent": case "WheelEvent": case "DragEvent": case "FocusEvent": case "ClipboardEvent": case "TouchEvent": case "AnimationEvent": case "TransitionEvent": case "InputEvent": return r;
        case "FormEvent": case "SubmitEvent": return "SubmitEvent"; case "ChangeEvent": case "SyntheticEvent": case "ToggleEvent": return "Event"; case "UIEvent": return "UIEvent";
        case "RefObject": flag("RefObject", n); return `{ current: ${rwT(n.typeArguments[0], need)} }`;
        case "Dispatch": return `(next: ${rwT(n.typeArguments[0].typeArguments?.[0] ?? n.typeArguments[0], need)}) => void`;
        default: flag("React type " + r, n); return r;
      }
    }
    return null;
  }
  const splice = (n, f) => { const t = src, a = n.getStart(); let o = "", p = a; ts.forEachChild(n, (c) => { const r = f(c); if (r !== null) { const s = c.getStart(); o += t.slice(p, s) + r; p = c.end; } }); return o + t.slice(p, n.end); };
  const rwT = (n, need) => (VUE && ts.isPropertySignature(n) && /^(children|className|style)$/.test(n.name.getText()) && /ReactNode|string|CSSProp/.test(n.type?.getText() ?? "") ? "" : null) ?? (!VUE && ts.isPropertySignature(n) && n.name.getText() === "children" && /ReactNode/.test(n.type?.getText() ?? "") ? ((need.snippet = true), `${n.name.getText()}?: Snippet;`) : null) ?? typeRule(n, need) ?? splice(n, (c) => rwT(c, need));
  const mkNeed = () => ({ rich: false, vueTypes: new Set(), attrs: new Set() });

  /* ---- which shared names a piece of source uses */
  const uses = (nodes) => { const u = new Set(); for (const n of nodes) (function q(m) { if (ts.isIdentifier(m) && tops.has(m.text)) { const s = sym(m), d = s?.declarations?.[0]; if (d && d.getSourceFile() === sf && (tops.get(m.text).s === d || (function up(x) { while (x && x.parent !== sf) x = x.parent; return x === tops.get(m.text).s && !(function inner(y) { while (y && y !== tops.get(m.text).s) { if (ts.isArrowFunction(y) || ts.isFunctionDeclaration(y)) return true; y = y.parent; } return false; })(d.parent); })(d))) u.add(m.text); } ts.forEachChild(m, q); })(n); return u; };

  /* ================= one component */
  function component(e, more = []) {
    const { fn, name } = e, I = new Map(), need = mkNeed(), imp = new Set(), vue = new Set(), svelte = new Set(), snippets = [], script = [], hoisted = [], usedComps = new Set(), names = new Set(), pre = [];
    const info = (id) => { const s = sym(id); return s ? I.get(s) : undefined; };
    let inH = false, inTpl = false, evTag = null, inlineEv = false; const subst = new Map();
    const uniq = (n) => { let k = n, i = 2; while (names.has(k) || tops.has(k)) k = n + i++; names.add(k); return k; };
    (function q(m) { if (ts.isIdentifier(m) && !ts.isJsxAttribute(m.parent) && !(ts.isPropertyAccessExpression(m.parent) && m.parent.name === m) && !(ts.isPropertyAssignment(m.parent) && m.parent.name === m) && !ts.isPropertySignature(m.parent)) names.add(m.text); ts.forEachChild(m, q); })(fn); for (const m of more) names.add(m.name);
    /* a Svelte variable can't share its name with a rune: $state would read it as a store */
    const RUNE = { state: ["mode", "phase", "stage"], props: ["attrs", "given"], derived: ["found"], effect: ["look"] }, fresh = (n) => (!VUE && RUNE[n] ? RUNE[n].find((x) => !names.has(x) && !tops.has(x)) : n);
    const typeOf = (n) => ck.getTypeAtLocation(n), typeStr = (t) => ck.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
    const isRichT = (t) => { const s = typeStr(t); return /\b(ReactNode|ReactElement|Element|ReactPortal|AwaitedReactNode)\b/.test(s.replace(/HTML\w*Element|SVG\w*Element/g, "")) && !/=>|\[\]|Record|\{/.test(s); };
    const isBoolT = (t) => (t.isUnion() ? t.types : [t]).some((x) => x.flags & (ts.TypeFlags.Boolean | ts.TypeFlags.BooleanLiteral)), isNumT = (t) => (t.isUnion() ? t.types : [t]).some((x) => x.flags & ts.TypeFlags.NumberLike);
    const prim = (t) => (t.isUnion() ? t.types : [t]).every((x) => x.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Undefined | ts.TypeFlags.Null));

    /* ---- props */
    const P = { list: [], rest: null, type: null }, par = fn.parameters[0];
    if (par) {
      if (ts.isObjectBindingPattern(par.name)) for (const b of par.name.elements) {
        if (b.dotDotDotToken) { P.rest = b.name.text; I.set(sym(b.name), { kind: "rest", name: b.name.text }); continue; }
        const prop = (b.propertyName ?? b.name).getText(), local = fresh(b.name.getText()), rich = isRichT(ck.getTypeAtLocation(b.name)), fnT = ck.getTypeAtLocation(b.name).getNonNullableType().getCallSignatures().length > 0;
        P.list.push({ prop, local, init: b.initializer, rich, fnT, node: b }); I.set(sym(b.name), { kind: prop === "children" && !fnT ? "children" : "prop", name: local, prop, rich });
      } else { I.set(sym(par.name), { kind: "plain", name: par.name.text }); flag("props object", par); }
    }
    /* ---- body: find what each name is */
    const body = ts.isBlock(fn.body) ? [...fn.body.statements] : [], tplRefs = new Set(), latest = new Map();
    (function q(m) { if (ts.isJsxAttribute(m) && m.name.getText() === "ref" && ts.isIdentifier(m.initializer.expression)) tplRefs.add(sym(m.initializer.expression)); ts.forEachChild(m, q); })(fn);
    const all = [...more.map((x) => x.s), ...body];
    const reactiveIn = (n) => some(n, (m) => ts.isIdentifier(m) && !(ts.isPropertyAccessExpression(m.parent) && m.parent.name === m) && !(ts.isPropertyAssignment(m.parent) && m.parent.name === m) && ["state", "derived", "prop", "fnr"].includes(info(m)?.kind));
    const mutated = new Set();
    const mutates = (n) => { const o = new Set(); (function q(m) { let t = null; if (ts.isBinaryExpression(m) && m.operatorToken.kind >= K.FirstAssignment && m.operatorToken.kind <= K.LastAssignment) t = m.left; if ((ts.isPrefixUnaryExpression(m) || ts.isPostfixUnaryExpression(m)) && [K.PlusPlusToken, K.MinusMinusToken].includes(m.operator)) t = m.operand; if (ts.isCallExpression(m) && ts.isPropertyAccessExpression(m.expression) && /^(push|sort|set|add|unshift|splice|delete|reverse|pop|shift)$/.test(m.expression.name.text)) t = m.expression.expression; while (t && !ts.isIdentifier(t) && t.expression) t = t.expression; if (t && ts.isIdentifier(t)) o.add(sym(t)); ts.forEachChild(m, q); })(n); return o; };
    const boxed = new Set(); (function q(m) { if (ts.isIdentifier(m) && !ts.isVariableDeclaration(m.parent) && !(ts.isPropertyAccessExpression(m.parent) && (m.parent.name === m || m.parent.name.text === "current")) && !(ts.isJsxExpression(m.parent) && m.parent.parent.name?.getText() === "ref")) { const s = sym(m); if (s) boxed.add(s); } ts.forEachChild(m, q); })(fn);
    const jret = (f) => { const g = ck.getSignatureFromDeclaration(f), t = ck.getReturnTypeOfSignature(g); return isRichT(t) || /^(JSX\.)?Element\[\]$/.test(typeStr(t)); };
    const jval = (d) => { const z = unp(d.initializer); return hasJ(z) && !ts.isObjectLiteralExpression(z) && !ts.isArrayLiteralExpression(z) && (isRichT(typeOf(d.name)) || /Element\[\]$|ReactNode\[\]$/.test(typeStr(typeOf(d.name)))); };
    const spreadFns = new Set(), given = (n) => { let p = n.parent; while (p && p !== fn) { if (spreadFns.has(p)) return true; if (ts.isCallExpression(p) || (ts.isPropertyAssignment(p))) return false; p = p.parent; } return false; };
    (function q(m) { if (ts.isJsxSpreadAttribute(m)) { let e = unp(m.expression); if (ts.isObjectLiteralExpression(e)) spreadFns.add(e); if (ts.isCallExpression(e)) e = e.expression; if (ts.isIdentifier(e)) { const d = sym(e)?.declarations?.[0]; if (d && d.getSourceFile() === sf && !ts.isBindingElement(d) && !ts.isParameter(d)) spreadFns.add(ts.isVariableDeclaration(d) ? d.initializer && unp(d.initializer) : d); } } ts.forEachChild(m, q); })(fn);
    const plan = [];
    for (let k = 0; k < all.length; k++) {
      const s = all[k];
      if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) {
        const i = d.initializer, call = i && ts.isCallExpression(i) ? reactName(i.expression) : null, first = d === s.declarationList.declarations[0] ? s : null;
        if (call === "useState") { const [v, set] = d.name.elements; const pat = v?.name && !ts.isIdentifier(v.name), nm = pat ? uniq(set.name.text.slice(3, 4).toLowerCase() + set.name.text.slice(4)) : fresh(v?.name?.text ?? (set ? uniq(set.name.text.slice(3, 4).toLowerCase() + set.name.text.slice(4)) : uniq("value"))); if (pat) v.name.elements.forEach((x, k) => I.set(sym(x.name), { kind: "state", name: nm, path: ts.isArrayBindingPattern(v.name) ? `[${k}]` : "." + (x.propertyName ?? x.name).getText() })); else if (v?.name) I.set(sym(v.name), { kind: "state", name: nm, raw: !prim(typeOf(v.name)) }); if (set) I.set(sym(set.name), { kind: "setter", name: nm, type: v?.name ? typeOf(v.name) : null }); plan.push({ k: "state", d, i, nm, first, t: v?.name ? typeOf(v.name) : null }); }
        else if (call === "useRef") { const sy = sym(d.name), dom = tplRefs.has(sy); I.set(sy, { kind: boxed.has(sy) ? "box" : dom ? "dom" : "ref", name: d.name.text }); plan.push({ k: dom && !boxed.has(sy) ? "dom" : "ref", d, i, nm: d.name.text, first }); }
        else if (call === "useId") { I.set(sym(d.name), { kind: "id", name: d.name.text }); plan.push({ k: "id", nm: d.name.text, first }); }
        else if (call === "useCallback" || call === "useMemo") { I.set(sym(d.name), { kind: call === "useMemo" ? "derived" : "fn", name: d.name.text }); plan.push({ k: call === "useMemo" ? "memo" : "cb", d, i, first }); }
        else if (call || (i && ts.isCallExpression(i) && /^use[A-Z]/.test(i.expression.getText()))) { flag("hook", d); plan.push({ k: "raw", s: d, first, text: true }); }
        else if (i && (ts.isArrowFunction(i) || ts.isFunctionExpression(i))) { const j = hasJ(i) && jret(i); const nm = fresh(d.name.text); I.set(sym(d.name), { kind: j ? "jfn" : "fn", name: nm, node: i }); plan.push({ k: j ? "jfn" : "fn", d, i, first, nm }); }
        else if (i && ts.isIdentifier(d.name) && jval(d)) { I.set(sym(d.name), { kind: "jval", name: d.name.text, node: d }); plan.push({ k: "jval", d, i, first, nm: d.name.text }); }
        else plan.push({ k: "const", d, i, first, s, let: !!(s.declarationList.flags & ts.NodeFlags.Let) });
      }
      else if (ts.isFunctionDeclaration(s)) { const j = hasJ(s) && isRichT(ck.getReturnTypeOfSignature(ck.getSignatureFromDeclaration(s))); I.set(sym(s.name), { kind: j ? "jfn" : "fn", name: s.name.text, node: s }); plan.push({ k: j ? "jfn" : "fndecl", s, first: s, nm: s.name.text, i: s }); }
      else if (ts.isExpressionStatement(s) && ts.isCallExpression(s.expression) && /Effect$/.test(reactName(s.expression.expression) ?? "")) plan.push({ k: "effect", c: s.expression, first: s });
      else if (ts.isReturnStatement(s)) plan.push({ k: "return", e: s.expression, first: s });
      else if (ts.isIfStatement(s) && !s.elseStatement && (ts.isReturnStatement(s.thenStatement) || (ts.isBlock(s.thenStatement) && s.thenStatement.statements.length === 1 && ts.isReturnStatement(s.thenStatement.statements[0])))) plan.push({ k: "early", c: s.expression, e: (ts.isReturnStatement(s.thenStatement) ? s.thenStatement : s.thenStatement.statements[0]).expression, first: s });
      else if (ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) plan.push({ k: "raw", s, first: s });
      else plan.push({ k: "imp", s, first: s, m: mutates(s) });
    }
    if (!ts.isBlock(fn.body)) plan.push({ k: "return", e: fn.body });
    /* statements that go on to change a const or a let belong to it */
    for (let a = 0; a < plan.length; a++) if (plan[a].k === "imp") {
      const owners = plan.slice(0, a).filter((p) => (p.k === "const" && ts.isIdentifier(p.d.name) && plan[a].m.has(sym(p.d.name))));
      if (!owners.length) { flag("statement in the body", plan[a].s); plan[a].k = "raw"; continue; }
      const o = owners[0]; (o.tail ??= []).push(plan[a].s); for (const x of owners.slice(1)) { o.also = [...(o.also ?? []), x]; x.k = "gone"; } plan[a].k = "gone";
    }
    /* reactive consts, in order, until nothing changes */
    for (let again = true; again;) { again = false; for (const p of plan) if (p.k === "const" && !p.derived) { const nodes = [p.i, ...(p.tail ?? []), ...(p.also ?? []).map((x) => x.i)].filter(Boolean); if (nodes.some(reactiveIn) || nodes.some((n) => some(n, (m) => ts.isIdentifier(m) && ["fn", "jfn"].includes(info(m)?.kind) && fnReactive(info(m), new Set())))) { p.derived = true; again = true; for (const d of [p.d, ...(p.also ?? []).map((x) => x.d)]) (function b(nm) { if (ts.isIdentifier(nm)) I.set(sym(nm), { kind: "derived", name: nm.text }); else nm.elements.forEach((x) => x.name && b(x.name)); })(d.name); } else (function b(nm) { if (ts.isIdentifier(nm)) { if (!I.has(sym(nm))) I.set(sym(nm), { kind: "plain", name: nm.text }); } else nm.elements.forEach((x) => x.name && b(x.name)); })(p.d.name); } }
    function fnReactive(i, seen) { if (!i.node || seen.has(i.node)) return false; seen.add(i.node); return some(i.node.body, (m) => ts.isIdentifier(m) && (["state", "derived", "prop"].includes(info(m)?.kind) || (["fn", "jfn"].includes(info(m)?.kind) && fnReactive(info(m), seen)))); }
    /* a ref that only mirrors the newest value isn't needed: names are live here */
    for (const p of plan) if (p.k === "effect" && p.c.arguments.length === 1) { const f = p.c.arguments[0], b = ts.isBlock(f.body) ? f.body.statements : [{ expression: f.body }]; if (b.length && b.every((s) => { const x = s.expression; return x && ts.isBinaryExpression(x) && x.operatorToken.kind === K.EqualsToken && ts.isPropertyAccessExpression(x.left) && x.left.name.text === "current" && ts.isIdentifier(x.left.expression) && info(x.left.expression)?.kind === "ref"; })) { for (const s of b) latest.set(sym(s.expression.left.expression), s.expression.right); p.k = "gone"; } }
    for (const p of plan) if (p.k === "ref" && latest.has(sym(p.d.name))) p.k = "gone";

    /* ---- writes then reads: React sees the value from before */
    const snaps = new Map(); /* function node -> Map(symbol -> local name) */
    const deps = (sy, seen = new Set()) => { if (seen.has(sy)) return seen; seen.add(sy); for (const p of plan) if (p.k === "const" && p.derived && ts.isIdentifier(p.d.name) && sym(p.d.name) === sy) for (const n of [p.i, ...(p.tail ?? [])]) if (n) some(n, (m) => { if (ts.isIdentifier(m) && ["state", "derived"].includes(info(m)?.kind)) deps(sym(m), seen); return false; }); return seen; };
    function snap(f) {
      if (!f.body) return; const writes = []; const reads = [];
      (function q(m, deep) { if (m !== f && (ts.isArrowFunction(m) || ts.isFunctionExpression(m) || ts.isFunctionDeclaration(m))) { const cb = m.parent; const syncCb = ts.isCallExpression(cb) && ts.isPropertyAccessExpression(cb.expression) && /^(map|filter|find|findIndex|some|every|forEach|reduce|flatMap|sort)$/.test(cb.expression.name.text); const isSet = ts.isCallExpression(cb) && ts.isIdentifier(cb.expression) && info(cb.expression)?.kind === "setter"; if (!syncCb && !isSet) return; }
        if (ts.isCallExpression(m) && ts.isIdentifier(m.expression) && info(m.expression)?.kind === "setter") { m.arguments.forEach((a) => q(a, deep)); writes.push([m.end, info(m.expression).name, m]); return; }
        if (ts.isIdentifier(m) && ["state", "derived"].includes(info(m)?.kind) && !(ts.isPropertyAccessExpression(m.parent) && m.parent.name === m)) reads.push([m.getStart(), m]); ts.forEachChild(m, (c) => q(c, deep)); })(f.body, 0);
      for (const [at, id] of reads) { const d = [...deps(sym(id))].map((s) => I.get(s)?.name); const w = writes.find(([p, n, node]) => p <= at && d.includes(n) && !exclusive(node, id)); if (w) { const m = snaps.get(f) ?? new Map(); if (!m.has(sym(id))) m.set(sym(id), null); snaps.set(f, m); } }
    }
    /* a write that returns right after it can't reach the read */
    function exclusive(w, r) { let s = w; while (s.parent && !ts.isBlock(s.parent) && !ts.isSourceFile(s.parent)) { if (ts.isReturnStatement(s)) return true; if (ts.isConditionalExpression(s.parent) && s.parent.condition !== s) { let q = r; while (q && q !== s.parent) q = q.parent; if (q) return true; } if (ts.isIfStatement(s.parent) && s.parent.expression !== s) { let q = r; while (q && q !== s.parent) q = q.parent; if (q && ts.isReturnStatement(s)) return true; if (q && s.parent.thenStatement === s) { let z = r; while (z && z !== s.parent.elseStatement && z !== s.parent) z = z.parent; if (z === s.parent.elseStatement) return true; } } s = s.parent; } const b = s.parent; if (b && ts.isBlock(b)) { const last = b.statements.at(-1); let q = r; while (q && q !== b) q = q.parent; if (!q && last && (ts.isReturnStatement(last) || ts.isThrowStatement(last))) return true; if (!q && b.parent && !ts.isIfStatement(b.parent)) return false; } return false; }

    /* ---- expressions */
    const val = (i) => (VUE && !inTpl && ["state", "setter", "derived", "dom"].includes(i.kind) ? `${i.name}.value` : i.name) + (i.path ?? "");
    const snapName = (id) => { let p = id.parent; while (p) { if (snaps.has(p) && snaps.get(p).has(sym(id))) return snaps.get(p).get(sym(id)); p = p.parent; } return null; };
    const paren = (t) => `(${t})`;
    const castOf = (n) => typeStr(typeOf(n)).replace(/EventTarget & /g, "").replace(/ & EventTarget/g, "");
    function setTo(call) {
      const i = info(call.expression), a = call.arguments[0], target = val(i); if (!a) return `${target} = undefined`;
      const f = unparen(a);
      if (ts.isArrowFunction(f) && f.parameters.length <= 1) { const p = f.parameters[0]; if (!ts.isBlock(f.body) && (!p || ts.isIdentifier(p.name))) { if (p) subst.set(sym(p.name), target); const t = rw(unparen(f.body)); return `${target} = ${t}`; } if (!ts.isBlock(f.body) || !p) return `${target} = (${rw(f)})(${target})`; return `${target} = (${rw(f)})(${target})`; }
      const sigs = typeOf(a).getCallSignatures(); if (sigs.length && !(i.type && i.type.getNonNullableType().getCallSignatures().length)) return `${target} = ${rw(a)}(${target})`;
      return `${target} = ${rw(a)}`;
    }
    function rule(n) {
      if (VUE && ts.isTypeQueryNode(n) && ts.isIdentifier(n.exprName) && ["state", "derived"].includes(info(n.exprName)?.kind)) return `typeof ${info(n.exprName).name}.value`;
      if (ts.isTypeNode(n)) return rwT(n, need);
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "findLast") return `${splice(n, rw)}.at(-1)`;
      if (isJ(n)) return jsxValue(n);
      if (ts.isReturnStatement(n) && n.expression && ts.isCallExpression(unparen(n.expression)) && ts.isIdentifier(unparen(n.expression).expression) && info(unparen(n.expression).expression)?.kind === "setter") { const t = setTo(unparen(n.expression)); return ts.isBlock(n.parent) ? `${t};\nreturn;` : `{ ${t}; return; }`; }
      if (ts.isExpressionStatement(n) && ts.isCallExpression(n.expression) && ts.isIdentifier(n.expression.expression) && info(n.expression.expression)?.kind === "setter") return setTo(n.expression) + ";";
      if (ts.isCallExpression(n)) {
        const r = reactName(n.expression);
        if (r === "flushSync") { if (VUE) { vue.add("nextTick"); return `(${rw(n.arguments[0])})();\nawait nextTick()`; } svelte.add("flushSync"); return `flushSync(${rw(n.arguments[0])})`; }
        if (r && r !== "createPortal") flag("react call " + r, n);
        if (ts.isIdentifier(n.expression) && info(n.expression)?.kind === "jfn" && !inH) { if (VUE) { const was = inTpl; inTpl = inTpl && "h"; inH = true; const t = splice(n, rw); inH = false; inTpl = was; return `() => ${t}`; } let p = n.parent, nm = "part"; while (p && !ts.isPropertyAssignment(p) && !ts.isVariableDeclaration(p) && !ts.isJsxAttribute(p) && p !== fn) p = p.parent; if (p?.name) nm = p.name.getText().replace(/\W/g, "") || "part"; if (some(n, (m) => { if (!ts.isIdentifier(m)) return false; let z = sym(m)?.declarations?.[0]; if (!z || z.getSourceFile() !== sf || within(z, n)) return false; while (z && z !== fn) { if (ts.isArrowFunction(z)) return true; z = z.parent; } return false; })) return bound(n, uniq(nm), () => callJfn(n)); nm = uniq(nm); snippets.push(`{#snippet ${nm}()}${callJfn(n)}{/snippet}`); return nm; }
        if (ts.isIdentifier(n.expression) && info(n.expression)?.kind === "setter") { const t = setTo(n); return ts.isArrowFunction(n.parent) && n.parent.body === n ? (inTpl === "stmt" ? t : paren(t)) : paren(t); }
      }
      if (ts.isPropertyAccessExpression(n)) {
        if (n.name.text === "current" && ts.isIdentifier(n.expression)) { const i = info(n.expression); if (i && (i.kind === "ref" || i.kind === "dom")) { const l = latest.get(sym(n.expression)); if (l) return ts.isCallExpression(n.parent) || ts.isIdentifier(l) ? rw(l) : paren(rw(l)); return val(i); } }
        if (n.name.text === "findLast" && ts.isCallExpression(n.parent)) return `${rw(n.expression)}.filter`;
        if (n.name.text === "nativeEvent") return ts.isAsExpression(n.parent) ? `${rw(n.expression)} as Event` : rw(n.expression);
        if (/^(target|currentTarget|relatedTarget)$/.test(n.name.text) && ts.isIdentifier(n.expression)) { const st = typeStr(typeOf(n.expression)); if (/Event/.test(st) && !(ts.isAsExpression(n.parent))) { const c = castOf(n); if (/Element/.test(c) && !/^EventTarget/.test(c)) { if (!VUE && inlineEv && n.name.text !== "relatedTarget" && sym(n.expression)?.declarations?.[0]?.parent === inlineEv) return `${n.expression.text}.currentTarget`; return `(${n.expression.text}.${n.name.text} as ${c.replace(/ \| null$/, "") + (/ \| null$/.test(c) ? " | null" : "")})`; } } }
      }
      if (ts.isNonNullExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "current" && ts.isIdentifier(n.expression.expression) && latest.has(sym(n.expression.expression))) return rw(n.expression);
      if (ts.isPropertyAssignment(n) && !ts.isComputedPropertyName(n.name) && (given(n) || spreadFns.has(n.parent))) { const k = n.name.text; if (/^on[A-Z]/.test(k)) { const e = evName(k, "x"); lost = lost ?? n; const t = rw(n.initializer); if (lost === n) lost = null; return `${VUE ? "on" + e[0].toUpperCase() + e.slice(1) : "on" + e}: ${t}`; } if (k === "style" && !VUE && ts.isObjectLiteralExpression(unp(n.initializer))) { need.css = true; return `style: toCss(${rw(unp(n.initializer))})`; } const a = attrName(k); if (a !== k) return `${/^\w+$/.test(a) ? a : `"${a}"`}: ${rw(n.initializer)}`; }
      if (ts.isShorthandPropertyAssignment(n)) { const i = info(n.name), s = subst.get(sym(n.name)) ?? snapName(n.name); const t = s ?? (i ? (i.kind === "setter" ? `(next) => (${val(i)} = next)` : val(i)) : n.name.text); return t === n.name.text ? t : `${n.name.text}: ${t}`; }
      if (ts.isIdentifier(n)) {
        const p = n.parent; if (ts.isPropertyAccessExpression(p) && p.name === n) return n.text; if ((ts.isPropertyAssignment(p) || ts.isJsxAttribute(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p)) && p.name === n) return n.text; if (ts.isBindingElement(p) && p.propertyName === n) return n.text;
        const sy = sym(n); if (subst.has(sy) && !ts.isParameter(p)) return subst.get(sy); const sn = snapName(n); if (sn && !(ts.isVariableDeclaration(p) && p.name === n)) return sn;
        const i = I.get(sy); if (!i) return n.text;
        if (i.kind === "setter") return `((next) => (${val(i)} = next))`; if (i.kind === "ref" || i.kind === "dom") { flag("ref passed on", p); return i.name; }
        if (i.kind === "jval" && VUE && inH) return `${i.name}()`;
        if (VUE && i.kind === "children" && inTpl && inTpl !== "h") return "$slots.default";
        if (VUE && i.rich && i.prop !== "children" && !inTpl && !(ts.isBindingElement(p))) { need.slots = true; vue.add("useSlots"); return `(slots.${i.prop} ?? ${i.name})`; }
        if (VUE && i.rich && i.prop !== "children" && inTpl) return `(${i.name} || $slots.${i.prop})`;
        return val(i);
      }
      if (ts.isParameter(n) && !n.type && lost && ts.isIdentifier(n.name) && within(n, lost)) { const T = evT0(typeStr(typeOf(n.name))); if (!/^any$/.test(T) && T.length < 90) return `${n.name.text}${n.questionToken ? "?" : ""}: ${T}${n.initializer ? ` = ${rw(n.initializer)}` : ""}`; }
      if (ts.isStringLiteral(n) && VUE && inTpl) return `'${n.text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n")}'`;
      if (VUE && (ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n)) && !n.done && n !== fn && !n.modifiers?.some((m) => m.kind === K.AsyncKeyword) && ownFlush(n)) { n.done = true; const t = rw(n); n.done = false; return "async " + t; }
      if (ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n)) { snap(n); if (snaps.has(n)) return withSnaps(n); }
      return null;
    }
    let lost = null; const evT0 = (t) => t.replace(/^(?:React\.)?(\w+Event)(<.*>)?$/, (_, x) => ({ ChangeEvent: "Event", FormEvent: "SubmitEvent", SyntheticEvent: "Event", ToggleEvent: "Event" })[x] ?? x).replace(/\b(React\.)?ReactNode\b/g, "Rich");
    const ownFlush = (f) => { let r = false; (function q(m) { if (m !== f && (ts.isArrowFunction(m) || ts.isFunctionExpression(m) || ts.isFunctionDeclaration(m))) return; if (ts.isCallExpression(m) && reactName(m.expression) === "flushSync") r = true; ts.forEachChild(m, q); })(f); return r; };
    function withSnaps(f) {
      const m = snaps.get(f); const lines = []; for (const [s] of m) { const i = I.get(s); const nm = uniq("was" + i.name[0].toUpperCase() + i.name.slice(1)); lines.push([nm, i]); }
      let j = 0; for (const s of m.keys()) m.set(s, lines[j++][0]);
      const t = splice(f, (c) => { if (c === f.body && ts.isBlock(c)) return `{\n${lines.map(([a, i]) => `const ${a} = ${val(i)};`).join("\n")}\n${splice(c, rw).slice(1)}`; if (c === f.body) return `{\n${lines.map(([a, i]) => `const ${a} = ${val(i)};`).join("\n")}\nreturn ${rw(c)};\n}`; return rw(c); });
      return t;
    }
    const rw = (n) => rule(n) ?? splice(n, rw);
    const rwStmt = (s) => { const c = (ts.getLeadingCommentRanges(src, s.pos) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n"); return (c ? c + "\n" : "") + rw(s); };
    const tx = (n) => { const was = inTpl; inTpl = inTpl || true; const t = rw(n); inTpl = was; return t; };

    /* ---- JSX as a value in script */
    function jsxValue(n) {
      if (VUE) { need.h = true; const was = inTpl, wh = inH; inTpl = inTpl && "h"; inH = true; const t = H(n); inTpl = was; inH = wh; return wh ? t : `() => ${t}`; }
      /* Svelte: a snippet at the top of the component */
      const caps = some(n, (m) => { if (!ts.isIdentifier(m)) return false; const d = sym(m)?.declarations?.[0]; if (!d || d.getSourceFile() !== sf) return false; let q = d; while (q && q !== fn && q !== sf) { if ((ts.isArrowFunction(q) || ts.isFunctionExpression(q)) && !(function has(x) { while (x) { if (x === n) return true; x = x.parent; } return false; })(q)) { let z = n; while (z && z !== q) z = z.parent; if (z === q) return true; } q = q.parent; } return false; });
      let p = n.parent, nm = "part"; while (p && !ts.isPropertyAssignment(p) && !ts.isVariableDeclaration(p) && !ts.isJsxAttribute(p) && p !== fn) p = p.parent; if (p && p.name) nm = p.name.getText().replace(/\W/g, "") || "part"; nm = uniq(nm); if (!caps) { snippets.push(`{#snippet ${nm}()}${kids([n])}{/snippet}`); return nm; }
      return bound(n, nm, () => kids([n]));
    }

    function bound(n, nm, inner) {
      const got = new Map(); some(n, (m) => { if (!ts.isIdentifier(m) || (ts.isPropertyAccessExpression(m.parent) && m.parent.name === m)) return false; const d = sym(m)?.declarations?.[0]; if (!d || d.getSourceFile() !== sf || within(d, n)) return false; let q = d, z = null; while (q && q !== fn && q !== sf) { if (ts.isArrowFunction(q) || ts.isFunctionExpression(q) || ts.isFunctionDeclaration(q)) { z = q; break; } q = q.parent; } if (z && within(n, z) && !I.has(sym(m))) got.set(m.text, typeStr(typeOf(m))); return false; });
      const ks = [...got.keys()]; need.pair = true;
      if (ks.length === 1) { snippets.push(`{#snippet ${nm}(${ks[0]}: ${got.get(ks[0])})}${inner()}{/snippet}`); need.bind = true; return `bind(${nm}, ${ks[0]})`; }
      snippets.push(`{#snippet ${nm}({ ${ks.join(", ")} }: { ${ks.map((k) => `${k}: ${got.get(k)}`).join("; ")} })}${inner()}{/snippet}`); need.bind = true; return `bind(${nm}, { ${ks.join(", ")} })`;
    }

    /* ---- text and children */
    const jsxText = (t) => { const lines = t.split(/\r\n|\n|\r/); let last = 0; lines.forEach((l, i) => { if (/[^ \t]/.test(l)) last = i; }); let s = ""; lines.forEach((l, i) => { let x = l.replace(/\t/g, " "); if (i) x = x.replace(/^ +/, ""); if (i < lines.length - 1) x = x.replace(/ +$/, ""); if (x) { if (i !== last) x += " "; s += x; } }); return s; };
    const decode = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, c) => String.fromCodePoint(+c)).replace(/&(\w+);/g, (m) => ({ "&middot;": "·", "&hellip;": "…", "&rarr;": "→", "&larr;": "←", "&times;": "×", "&mdash;": "—", "&ndash;": "–", "&copy;": "©", "&rsquo;": "’", "&ldquo;": "“", "&rdquo;": "”", "&bull;": "•", "&ensp;": "\u2002", "&emsp;": "\u2003", "&thinsp;": "\u2009", "&laquo;": "«", "&raquo;": "»", "&deg;": "°", "&lsquo;": "‘", "&check;": "✓", "&zwj;": "\u200d", "&shy;": "\u00ad" })[m] ?? m);
    const esc = (s) => { let t = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/ /g, "&nbsp;"); if (VUE) return t.replace(/\{\{/g, "{{ '{{' }}"); return t.replace(/[{}]/g, (c) => `{"${c}"}`); };
    const text = (t) => (VUE ? `{{ ${t} }}` : `{${t}}`);
    /* leading and trailing spaces are trimmed by both compilers next to a tag, so say them */
    const spaced = (s, first, last) => { let a = "", b = ""; if (first && s.startsWith(" ")) { a = VUE ? '{{ " " }}' : '{" "}'; s = s.slice(1); } if (last && s.endsWith(" ")) { b = VUE ? '{{ " " }}' : '{" "}'; s = s.slice(0, -1); } return a + esc(s) + b; };
    function kids(list) {
      const l = list.filter((c) => !(ts.isJsxText(c) && !jsxText(c.text)) && !(ts.isJsxExpression(c) && !c.expression)); let o = "";
      l.forEach((c, i) => { const f = i === 0, z = i === l.length - 1;
        if (ts.isJsxText(c)) o += spaced(decode(jsxText(c.text)), f, z);
        else if (ts.isJsxExpression(c)) { const e = unparen(c.expression); if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) o += e.text === " " ? (VUE ? '{{ " " }}' : '{" "}') : spaced(e.text, f, z); else o += X(e); }
        else o += X(c); });
      return o;
    }
    const block = (c, a, b) => (!a.trim() && b ? block(/^!\((.*)\)$/.test(c) && !c.slice(2, -1).includes(")") ? c.slice(2, -1) : `!(${c})`, b) : VUE ? wrapIf(`v-if="${q(c)}"`, a) + (b ? wrapIf("v-else", b) : "") : `{#if ${c}}${a}${b ? (b.startsWith("{#if ") && matched(b) ? `{:else if ${b.slice(5, -5)}` : `{:else}${b}`) + "{/if}" : "{/if}"}`);
    const matched = (b) => { let d = 0; for (let i = 0; i < b.length; i++) { if (b.startsWith("{#if ", i)) d++; if (b.startsWith("{/if}", i)) { d--; if (!d) return i + 5 === b.length; } } return false; };
    const q = (t) => t.replace(/&(?=\w+;|#)/g, "&amp;").replace(/"/g, "&quot;");
    const sq = (t) => t.replace(/"/g, "'");
    /* the directive goes on the element when there is just one */
    function wrapIf(dir, t) { const m = /^<([\w-]+)/.exec(t); if (m && m[1] !== "slot" && single(t) && !/^<[\w-]+[^>]*? v-(if|else|for|else-if)\b/.test(t.slice(0, openEnd(t)))) return `<${m[1]} ${dir}${t.slice(m[0].length)}`; if (m && /^<template v-if=/.test(t) === false && dir === "v-else" && chain(t)) return t.replace(/^(<[\w-]+) v-if=/, "$1 v-else-if="); return `<template ${dir}>${t}</template>`; }
    const openEnd = (t) => { let s = null; for (let i = 0; i < t.length; i++) { const c = t[i]; if (s) { if (c === s) s = null; } else if (c === '"' || c === "'") s = c; else if (c === ">") return i + 1; } return t.length; };
    function elEnd(t) { let i = 0, d = 0; while (i < t.length) { if (t[i] === "<") { const e = i + openEnd(t.slice(i)), tag = t.slice(i, e); if (tag.startsWith("</")) d--; else if (!tag.endsWith("/>") && !VOID.has(/^<([\w-]+)/.exec(tag)?.[1])) d++; i = e; if (!d) return i; } else i++; } return t.length; }
    const single = (t) => elEnd(t) === t.length;
    const chain = (t) => { if (!/^<[\w-]+ v-if=/.test(t)) return false; let i = elEnd(t); while (i < t.length) { if (!/^<[\w-]+ v-else/.test(t.slice(i))) return false; i += elEnd(t.slice(i)); } return true; };
    const nullish = (e) => isNull(e);
    const richT = (e) => isRichT(typeOf(e)) || /^(\w+\.)*(ReactNode|ReactElement|Element)(<[^>]*>)?\[\]( \| undefined)?$/.test(typeStr(typeOf(e)));
    /* any expression between tags */
    function X(e) {
      e = unparen(e);
      if (isJ(e)) return el(e);
      if (isNull(e)) return "";
      if (ts.isConditionalExpression(e)) { const J = hasJ(e) || richT(e.whenTrue) || richT(e.whenFalse) || isNull(e.whenTrue) || isNull(e.whenFalse) || usesJfn(e); if (J) { const c = tx(e.condition); if (isNull(e.whenTrue)) return block(neg(e.condition), X(e.whenFalse)); return block(c, X(e.whenTrue), isNull(e.whenFalse) ? "" : X(e.whenFalse)); } return text(tx(e)); }
      if (ts.isBinaryExpression(e)) { const o = e.operatorToken.kind; if (o === K.AmpersandAmpersandToken) return block(tx(e.left), X(e.right)); if ((o === K.QuestionQuestionToken || o === K.BarBarToken) && (hasJ(e.right) || richT(e.left))) return block(o === K.BarBarToken ? tx(e.left) : `${tx(e.left)} != null`.replace(/^\((\w+) \|\| \$slots\.(\w+)\) != null$/, "$1 != null || $slots.$2"), X(e.left), X(e.right)); }
      if (ts.isCallExpression(e)) {
        const c = e.expression, cb = e.arguments.at(-1);
        if (ts.isPropertyAccessExpression(c) && /^(map|flatMap)$/.test(c.name.text) && ts.isArrowFunction(e.arguments[0]) && (hasJ(e.arguments[0]) || usesJfn(e.arguments[0]) || richT(ts.isBlock(e.arguments[0].body) ? e : e.arguments[0].body))) return each(tx(c.expression), e.arguments[0], c.expression);
        if (c.getText() === "Array.from" && e.arguments.length === 2 && hasJ(cb)) { const len = unparen(e.arguments[0]); if (ts.isObjectLiteralExpression(len)) { const pr = len.properties[0]; const n = ts.isShorthandPropertyAssignment(pr) ? tx(pr).replace(/^length: /, "") : tx(pr.initializer); return each(VUE ? n : (n === "length" ? "{ length }" : `{ length: ${n} }`), cb, null, true); } return each(tx(len), cb, len); }
        if (ts.isIdentifier(c) && (info(c)?.kind === "jfn" || tops.get(c.text)?.kind === "jsx")) return callJfn(e);
        if (reactName(c) === "createPortal") return VUE ? `<Teleport to="body">${X(e.arguments[0])}</Teleport>` : (flag("portal", e), X(e.arguments[0]));
      }
      if (ts.isIdentifier(e)) { const i = info(e); if (i?.kind === "children") return VUE ? "<slot />" : `{@render ${i.name}?.()}`; if (i?.kind === "jval") { if (VUE) { need.richComp = true; return `<RichText :of="${i.name}" />`; } return `{@render ${i.name}()}`; } const t = tops.get(e.text); if (t?.kind === "jsx" && !I.has(sym(e))) flag("module JSX value", e); }
      if (richT(e) || usesJfn(e)) return rich(e);
      if (ts.isArrayLiteralExpression(e)) return e.elements.map((x) => X(ts.isSpreadElement(x) ? x.expression : x)).join("");
      return text(isBoolT(typeOf(e)) ? `${tx(e)} || ""` : tx(e));
    }
    const usesJfn = (e) => some(e, (m) => ts.isCallExpression(m) && ts.isIdentifier(m.expression) && info(m.expression)?.kind === "jfn");
    function rich(e) { need.rich = true; need.richComp = true; if (/\[\]( \| undefined)?$/.test(typeStr(typeOf(e)))) need.richArr = true; const i = ts.isIdentifier(e) ? info(e) : null; if (VUE) { if (i?.rich) return `<slot name="${i.prop}"><RichText :of="${i.name}" /></slot>`; return `<RichText :of="${q(tx(e))}" />`; } return `<RichText of={${tx(e)}} />`; }
    const neg = (c) => { const u = unparen(c); if (ts.isBinaryExpression(u) && [K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken].includes(u.operatorToken.kind)) return tx(u).replace(/ ([!=])== /, (_, o) => (o === "=" ? " !== " : " === ")); if (ts.isPrefixUnaryExpression(u) && u.operator === K.ExclamationToken) return tx(u.operand); const t = tx(c); return /^[\w.]+$/.test(t) ? `!${t}` : `!(${t})`; };
    function callJfn(e) {
      const i = info(e.expression); if (VUE) { need.richComp = true; need.h = true; const wh = inH, wt = inTpl; inH = true; inTpl = "h"; const args = e.arguments.map((a) => (isJ(unparen(a)) ? H(unparen(a)) : null)); inH = wh; inTpl = wt; return `<RichText :of="() => ${q(tx(e.expression))}(${q(e.arguments.map((a, k) => args[k] ?? tx(a)).join(", "))})" />`; }
      const f = i.node, before = []; const args = e.arguments.map((a, k) => { const u = unparen(a); if (!isJ(u)) return tx(a); const nm = uniq(f.parameters[k]?.name.getText() ?? "part"); before.push(`{#snippet ${nm}()}${kids([u])}{/snippet}`); return nm; }); return `${before.join("")}{@render ${i.name}(${args.join(", ")})}`;
    }
    /* loops */
    const substLoc = new Map();
    function each(list, cb, listNode, count) {
      const [a, b] = cb.parameters, consts = []; let ret = cb.body; const saved = [];
      const el0 = (r) => { r = unparen(r); while (ts.isConditionalExpression(r)) r = unparen(isNull(r.whenTrue) ? r.whenFalse : r.whenTrue); if (ts.isBinaryExpression(r)) r = unparen(r.right); return r; };
      const chainOf = (stmts) => { const s = stmts[0]; if (!s) return ""; if (ts.isReturnStatement(s)) return X(s.expression); if (ts.isIfStatement(s)) { const th = ts.isBlock(s.thenStatement) ? [...s.thenStatement.statements] : [s.thenStatement]; return block(tx(s.expression), chainOf(th), chainOf([...(s.elseStatement ? [s.elseStatement] : []), ...stmts.slice(1)])); } if (ts.isVariableStatement(s)) { for (const d of s.declarationList.declarations) local(d); return chainOf(stmts.slice(1)); } flag("statement in a loop", s); return chainOf(stmts.slice(1)); };
      const local = (d) => {
        if (!ts.isIdentifier(d.name) && (VUE || some(cb, (m) => ts.isJsxAttribute(m) && m.name.getText() === "key" && some(m, (z) => ts.isIdentifier(z) && d.name.elements.some((x) => x.name && sym(x.name) === sym(z)))))) { const t = tx(d.initializer); d.name.elements.forEach((x, k) => { if (x.name) { if (x.initializer || x.dotDotDotToken) flag("pattern in a loop", d); substLoc.set(sym(x.name), localsOf(d.initializer)); subst.set(sym(x.name), `${/^[\w.$()[\]]+$/.test(t) ? t : `(${t})`}${ts.isArrayBindingPattern(d.name) ? `[${k}]` : "." + (x.propertyName ?? x.name).getText()}`); } }); return; }
        if (!VUE) { consts.push([sym(d.name), `{const ${d.name.getText()} = ${live(d.initializer) ? `$derived(${tx(d.initializer)})` : tx(d.initializer)}}`, d.initializer]); return; }
        if (!ts.isIdentifier(d.name)) { flag("pattern in a loop", d); return; }
        const sy = sym(d.name); substLoc.set(sy, localsOf(d.initializer)); const t = tx(d.initializer), n = [...src.slice(cb.body.pos, cb.body.end).matchAll(new RegExp(`\\b${d.name.text}\\b`, "g"))].length - 1;
        if (ts.isArrowFunction(d.initializer) || n > 2 || t.length > 60) { /* a function of the loop's values */
          const ps = localsOf(d.initializer);
          const f = uniq(d.name.text + "Of"); const was = inTpl; inTpl = false; const bodyT = rw(d.initializer); inTpl = was; hoisted.push(`const ${f} = (${[...ps].map(([k, v]) => `${k}: ${v}`).join(", ")}) => ${/^\{/.test(bodyT) ? paren(bodyT) : bodyT};`); subst.set(sy, `${f}(${[...ps.keys()].join(", ")})`);
        } else subst.set(sy, /^[\w.$()[\]]+$/.test(t) ? t : `(${t})`);
      };
      const inner = ts.isBlock(ret) ? chainOf([...ret.statements]) : X(ret);
      const keyEl = findKey(cb); let key = null; if (keyEl) { if (!VUE) for (const [sy, , iz] of consts) if (sy) subst.set(sy, `(${tx(iz)})`); key = keyEl.cond ? `${tx(keyEl.cond)} ? ${tx(keyEl.x)} : ${tx(keyEl.y)}` : tx(keyEl); if (!VUE) for (const [sy] of consts) subst.delete(sy); }
      const pa = a ? (a.name.getText()) : "_", pb = b?.name.getText();
      if (!VUE) return `{#each ${list} as ${pa}${pb ? `, ${pb}` : ""}${key && key !== pb ? ` (${key})` : ""}}${consts.map((c) => c[1]).join("")}${inner}{/each}`;
      const head = `v-for="${pb ? `(${pa}, ${pb})` : ts.isObjectBindingPattern?.(a?.name) || !a || ts.isArrayBindingPattern(a.name) ? (a ? pa : "_") : pa} in ${q(list)}"${key ? ` :key="${q(key)}"` : pb ? ` :key="${pb}"` : ""}`;
      return wrapIf(head, inner);
    }
    const live = (n) => !(ts.isArrowFunction(n) || ts.isFunctionExpression(n));
    const loopTypes = new Map(), within = (a, b) => { while (a) { if (a === b) return true; a = a.parent; } return false; };
    function findKey(cb) { let k = null; { const last = ts.isBlock(cb.body) ? cb.body.statements.at(-1) : null, b = unparen(last && ts.isReturnStatement(last) && last.expression ? last.expression : cb.body); if (ts.isConditionalExpression(b)) { const one = (x) => { const u = unparen(x), at = ts.isJsxElement(u) ? u.openingElement.attributes : ts.isJsxSelfClosingElement(u) ? u.attributes : null, a = at?.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "key"); return a ? (ts.isStringLiteral(a.initializer) ? a.initializer : a.initializer.expression) : null; }, x = one(b.whenTrue), y = one(b.whenFalse); if (x && y && x.getText() !== y.getText()) return { cond: b.condition, x, y }; } } const top = (r) => { r = unparen(r); if (!r) return; if (ts.isArrayLiteralExpression(r)) return top(r.elements[0]); if (ts.isConditionalExpression(r)) { top(r.whenTrue); top(r.whenFalse); return; } if (ts.isBinaryExpression(r)) return top(r.right); if (ts.isBlock(r)) { some(r, (m) => { if (ts.isReturnStatement(m) && m.expression) top(m.expression); return ts.isArrowFunction(m); }); return; } const at = ts.isJsxElement(r) ? r.openingElement.attributes : ts.isJsxSelfClosingElement(r) ? r.attributes : null; const a = at?.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "key"); if (a) k ??= ts.isStringLiteral(a.initializer) ? a.initializer : a.initializer.expression; }; top(cb.body); return k; }

    /* ---- elements */
    const inMap = (n) => { let p = n.parent; while (p && p !== fn) { if (ts.isArrowFunction(p)) return true; if (isJ(p) || ts.isJsxAttribute(p)) return false; p = p.parent; } return false; };
    function styleParts(o, js) { /* [prop, text, isStatic] */
      const out = []; for (const p of o.properties) { if (ts.isSpreadAssignment(p)) return null; const k = ts.isComputedPropertyName(p.name) ? null : p.name.text ?? p.name.getText(); if (!k) return null; const v = ts.isShorthandPropertyAssignment(p) ? p.name : unp(p.initializer), un = UNITLESS.has(k) || k.startsWith("--");
        if (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v)) out.push([k, v.text, true]); else if (ts.isNumericLiteral(v)) out.push([k, un || v.text === "0" ? v.text : v.text + "px", true]); else if (ts.isPrefixUnaryExpression(v) && ts.isNumericLiteral(v.operand)) out.push([k, v.getText() + (un ? "" : "px"), true]);
        else { const t = ts.isShorthandPropertyAssignment(p) ? (js ? rw(v) : tx(v)) : js ? rw(v) : tx(v); const num = !un && isNumT(typeOf(v)); out.push([k, num ? (/undefined|null/.test(typeStr(typeOf(v))) || ts.isConditionalExpression(v) ? (flag("maybe-number style", p), `px(${t})`) : `\`\${${t}}px\``) : t, false]); } }
      return out;
    }
    function el(n) {
      if (ts.isJsxFragment(n)) return kids(n.children);
      const o = ts.isJsxElement(n) ? n.openingElement : n, tag = o.tagName.getText(), ch = ts.isJsxElement(n) ? n.children : [], isComp0 = /^[A-Z]/.test(tag) || tag.includes("."), isComp = isComp0 && !(ts.isIdentifier(o.tagName) && !compNames.has(tag) && !tops.has(tag) && (info(o.tagName) || /^"/.test(typeStr(typeOf(o.tagName)))) && !/Component|=>/.test(typeStr(typeOf(o.tagName)).replace(/ComponentProps/g, "")));
      if (tag === "style") return ""; if (tops.get(tag)?.styleOnly) return "";
      if (tag === "noscript") return "";
      if (tag === "Fragment" || tag === "React.Fragment") return kids(ch);
      let compProp = null, dynTag = null; if (isComp0 && !isComp) { const t = typeStr(typeOf(o.tagName)); dynTag = tx(o.tagName); void t; }
      if (isComp && !dynTag) { const i = info(o.tagName); if (i && i.kind === "prop") { compProp = i; if (VUE) flag("component from a prop", o.tagName); } else if (compNames.has(tag)) usedComps.add(tag); else flag("unknown component", o.tagName); }
      const at = [], before = []; let inner = kids(ch), key = null, typeAttr = o.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "type"), type = typeAttr ? (ts.isStringLiteral(typeAttr.initializer) ? typeAttr.initializer.text : "?") : null;
      for (const p of o.attributes.properties) {
        if (ts.isJsxSpreadAttribute(p)) { const i = ts.isIdentifier(p.expression) ? info(p.expression) : null; if (VUE) at.push(i?.kind === "rest" ? 'v-bind="$attrs"' : `v-bind="${q(tx(p.expression))}"`); else at.push(`{...${tx(p.expression)}}`); if (i?.kind !== "rest" && !isComp) flag("spread", p); continue; }
        const nm = p.name.getText(), iz = p.initializer, ex = iz && ts.isJsxExpression(iz) ? iz.expression : null, st = !iz ? true : ts.isStringLiteral(iz) ? iz.text : ex && ts.isStringLiteral(unparen(ex)) ? unparen(ex).text : null;
        if (nm === "key") { if (!inMap(n)) key = ex ? tx(ex) : JSON.stringify(st); continue; }
        if (/^suppress/.test(nm)) continue;
        if (nm === "dangerouslySetInnerHTML") { const h = unparen(ex); const t = ts.isObjectLiteralExpression(h) ? tx(h.properties[0].initializer ?? h.properties[0]) : `${tx(ex)}.__html`; if (VUE) at.push(`v-html="${q(t)}"`); else inner = `{@html ${t}}`; continue; }
        if (nm === "className" && ex && VUE && some(ex, (m) => ts.isIdentifier(m) && info(m)?.prop === "className")) { const t0 = ts.isTemplateExpression(unparen(ex)) ? unparen(ex).head.text.trim() : null; at.push(t0 ? `class="${t0}"` : (flag("class from outside", p), "")); continue; }
        if (nm === "ref") { const i = ex && ts.isIdentifier(ex) ? info(ex) : null; if (i?.kind === "dom") at.push(VUE ? `ref="${i.name}"` : `bind:this={${i.name}}`); else if (i?.kind === "box") at.push(VUE ? `:ref="(el) => (${i.name}.current = el as ${castOf(ex).replace(/^RefObject<(.*)>$/, "$1")})"` : `bind:this={${i.name}.current}`); else if (i?.kind === "prop") { flag("ref prop", p); } else { const f = ex, last = ts.isArrowFunction(f) && ts.isBlock(f.body) ? f.body.statements.at(-1) : null; if (VUE && last && ts.isReturnStatement(last) && last.expression && ts.isArrowFunction(last.expression)) { const el = f.parameters[0].name.getText(), undo = last.expression.body, body = tx(f), cut2 = tx(undo); const head = f.body.statements.slice(0, -1).map((z) => tx(z)).join("\n"); at.push(`:ref="${q(`(${el}: any) => { if (${el}) { ${head} } else ${ts.isBlock(undo) ? cut2 : `{ ${cut2} }`} }`)}"`); continue; } if (VUE) at.push(`:ref="${q(tx(f)).replace(/\((\w+)\) =>/, "($1: any) =>")}"`); else at.push(`{@attach ${tx(f)}}`); flag("callback ref", p); } continue; }
        if (nm === "style") {
          let so = unp(ex), given = null; if (ts.isObjectLiteralExpression(so)) { const z = so.properties.at(-1); if (z && ts.isSpreadAssignment(z) && ts.isIdentifier(z.expression) && info(z.expression)?.kind === "prop" && info(z.expression).prop === "style") { given = info(z.expression); so = { ...so, properties: so.properties.slice(0, -1), lit: true }; } } if (ts.isIdentifier(so) && info(so)?.prop === "style" && info(so).kind === "prop") { if (!VUE) at.push("{style}"); continue; }
          const parts = so.lit || ts.isObjectLiteralExpression(so) ? styleParts(so) : null;
          if (parts && given && !VUE) { at.push(`style="${parts.map(([k, v, f]) => `${cssProp(k)}: ${f ? sq(v) : `{${v}}`}`).join("; ")}; {${given.name} ?? ""}"`); continue; }
          if (!parts) { if (ts.isObjectLiteralExpression(so)) flag("style with a spread", p); if (VUE) at.push(`:style="${q(tx(ex))}"`); else { need.css = true; at.push(`style={toCss(${tx(ex)})}`); } continue; }
          if (parts.some(([, t]) => /^px\(/.test(t))) need.px = true;
          const fixed = parts.filter((x) => x[2]), live = parts.filter((x) => !x[2]);
          if (fixed.length) at.push(`style="${sq(fixed.map(([k, v]) => `${cssProp(k)}: ${v}`).join("; "))}"`);
          if (VUE) { if (live.length) at.push(`:style="{ ${q(live.map(([k, v]) => `${/^[\w$]+$/.test(k) ? k : `'${k}'`}: ${v}`).join(", "))} }"`); } else for (const [k, v] of live) at.push(`style:${cssProp(k)}={${v}}`);
          continue;
        }
        if (/^on[A-Z]/.test(nm) && !isComp) {
          const ev = evName(nm, tag, type); evTag = tag;
          const cap = /capture$/.test(ev), en = ev.replace(/capture$/, ""); const f = unparen(ex); inlineEv = ts.isArrowFunction(f) ? f : null;
          if (en === "focusout" && !cap && BLUR.has(base)) { need.left = true; inlineEv = false; const h = VUE ? typeParam(tx(f), EVT(en)) : tx(f); at.push(VUE ? `@focusout="left($event, ${q(h)})"` : `onfocusout={(e) => left(e, ${h})}`); continue; }
          if (VUE) at.push(`@${en}${cap ? ".capture" : ""}="${q(handler(f, en))}"`); else at.push(`on${en}${cap ? "capture" : ""}={${tx(f)}}`); inlineEv = false; continue;
        }
        const an = isComp && !native(o, nm) ? (nm === "className" ? "class" : nm) : /^on[A-Z]/.test(nm) || (isComp && !ATTR[nm]) ? nm : attrName(nm);
        if (isComp && VUE && /^on[A-Z]/.test(nm) && native(o, nm)) { const en = evName(nm, "div", type); at.push(`@${en}="${q(handler(unparen(ex), en))}"`); continue; }
        if (isComp && !VUE && /^on[A-Z]/.test(nm) && native(o, nm)) { at.push(`on${evName(nm, ck.getContextualType(o.attributes)?.getProperty("type") ? "button" : "div", type)}={${tx(ex)}}`); continue; }
        if (ex && isJ(unparen(ex)) && isComp) { const u = unparen(ex); if (VUE) inner += `<template #${nm}>${kids([u])}</template>`; else inner += `{#snippet ${nm}()}${kids([u])}{/snippet}`; continue; }
        if (ex && hasJ(ex) && isComp && !/^on[A-Z]/.test(nm)) { /* data that carries markup goes to the script */
          const local = some(ex, (m) => { if (!ts.isIdentifier(m)) return false; const d = sym(m)?.declarations?.[0]; if (!d || d.getSourceFile() !== sf || within(d, ex)) return false; let z = d; while (z && z !== fn) { if (ts.isArrowFunction(z)) return true; z = z.parent; } return false; }); if (local) flag("markup data inside a loop", p);
          const v = uniq(nm), was = inTpl; inTpl = false; lost = ex; const t = rw(ex); lost = null; const dyn = reactiveIn(ex); inTpl = was; if (dyn && VUE) vue.add("computed"); hoisted.push(dyn ? (VUE ? `const ${v} = computed(() => (${t}));` : `const ${v} = $derived(${t});`) : `const ${v} = ${t};`); at.push(VUE ? `:${nm}="${v}"` : v === nm ? `{${v}}` : `${nm}={${v}}`); continue;
        }
        if (/^default(Value|Checked)$/.test(nm) && !isComp) { const a = nm === "defaultValue" ? "value" : "checked"; if (st !== null) at.push(st === true ? (VUE ? a : `default${a[0].toUpperCase() + a.slice(1)}`) : `${a}="${q(st)}"`); else at.push(VUE ? `${a === "value" ? ":defaultValue" : ":defaultChecked"}.prop="${q(tx(ex))}"` : `default${a[0].toUpperCase() + a.slice(1)}={${tx(ex)}}`); continue; }
        if (nm === "data-hold") { need.hold = true; const src = o.attributes.properties.find((z) => ts.isJsxAttribute(z) && /^(value|checked)$/.test(z.name.getText())).initializer, v = tx(src.expression); at.push(VUE ? `v-hold="${q(v)}"` : `{@attach hold(() => ${v})}`); continue; }
        if (nm === "autoFocus" && !isComp && !VUE) { if (st === true) at.push("{@attach (el) => el.focus()}"); else { svelte.add("untrack"); at.push(`{@attach (el) => { if (untrack(() => ${tx(ex)})) el.focus(); }}`); } continue; }
        if (nm === "autoFocus" && !isComp && VUE) { need.focus = true; at.push(st === true ? "v-autofocus" : `v-autofocus="${/^!/.test(tx(ex)) ? "" : "!!"}${/^[\w.$]+$/.test(tx(ex)) ? q(tx(ex)) : `(${q(tx(ex))})`}"`); continue; }
        if (st === true) { at.push(/^(aria|data)-/.test(an) || an === "contenteditable" ? `${an}="true"` : isComp && !VUE ? an : VUE && isComp ? kebab(an) : an); continue; }
        if (st !== null) { at.push(`${VUE && isComp ? kebab(an) : an}="${VUE ? q(st) : q(st).replace(/[{}]/g, (c) => `{"${c}"}`)}"`); continue; }
        if (VUE) {
          if (isComp && /^on[A-Z]/.test(nm)) { at.push(`@${kebab(nm[2].toLowerCase() + nm.slice(3))}="${q(handler(unparen(ex), nm))}"`); continue; }
          if (isComp && ts.isIdentifier(unparen(ex)) && info(unparen(ex))?.rich) { const i = info(unparen(ex)); if (i.kind === "children") inner += `<template #${nm}><slot /></template>`; else { at.push(`:${kebab(an)}="${i.name}"`); } continue; }
          let t = tx(ex); if (ts.isObjectLiteralExpression(unparen(ex))) t = t; at.push(`:${isComp ? kebab(an) : an}="${q(hoistGlobals(ex, t, nm))}"`);
        } else { const t = tx(ex); at.push(t === an ? `{${an}}` : `${an}={${t}}`); }
      }
      if (compProp && !VUE) inner = inner;
      const T = dynTag ? (VUE ? "component" : "svelte:element") : tag; if (dynTag) at.unshift(VUE ? `:is="${dynTag}"` : `this={${dynTag}}`); const A = at.length ? " " + at.join(" ") : "";
      let out = !inner && (VOID.has(tag) || isComp || svgTag(n)) ? `<${T}${A} />` : `<${T}${A}>${inner}</${T}>`;
      if (key !== null) out = VUE ? out.replace(/^<([\w-]+)/, `<$1 :key="${q(key)}"`) : `{#key ${key}}${out}{/key}`;
      return before.join("") + out;
    }
    const native = (o, nm) => { const d = ck.getContextualType(o.attributes)?.getProperty(nm)?.declarations?.[0]; return !!d && d.getSourceFile() !== sf; };
    const svgTag = (n) => { const t = (ts.isJsxElement(n) ? n.openingElement : n).tagName.getText(); return /^(path|circle|rect|line|ellipse|polyline|polygon|use|stop|image|animate|animateTransform|animateMotion|feGaussianBlur|feTurbulence|feDisplacementMap|feOffset|feColorMatrix|feFlood|feComposite|feBlend|feMergeNode|mpath)$/.test(t); };
    /* Vue only sees some globals in a template */
    const badGlobal = (n) => some(n, (m) => { if (!ts.isIdentifier(m) || (ts.isPropertyAccessExpression(m.parent) && m.parent.name === m) || ((ts.isPropertyAssignment(m.parent) || ts.isJsxAttribute(m.parent)) && m.parent.name === m)) return false; if (VUEGLOBALS.has(m.text)) return false; const d = sym(m)?.declarations?.[0]; return !!d && d.getSourceFile() !== sf && ts.isSourceFile(d.getSourceFile()) && !ts.isTypeNode(m.parent) && (ts.isVariableDeclaration(d) || ts.isFunctionDeclaration(d) || ts.isInterfaceDeclaration(d) || ts.isClassDeclaration?.(d) || ts.isModuleDeclaration(d)); });
    const localsOf = (n) => { const ps = new Map(); some(n, (m) => { if (ts.isIdentifier(m)) { if (subst.has(sym(m)) && !within(sym(m).declarations[0], n)) { for (const [k, x] of substLoc.get(sym(m)) ?? []) ps.set(k, x); return false; } let z = sym(m)?.declarations?.[0]; if (z && z.getSourceFile() === sf && !within(z, n)) { while (z && z !== fn && !ts.isParameter(z)) z = z.parent; if (z && ts.isParameter(z) && z.parent !== fn) ps.set(m.text, typeStr(typeOf(m))); } } return false; }); return ps; };
    function moved(n, nm, evT) { const ps = localsOf(n), was = inTpl; inTpl = false; const v = uniq(nm); const w0 = lost; lost = n; const t = rw(n); lost = w0; inTpl = was; if (!ps.size) { hoisted.push(ts.isArrowFunction(n) ? `const ${v} = ${evT ? typeParam(t, evT) : t};` : `const ${v} = () => ${t};`); return ts.isArrowFunction(n) ? v : `${v}()`; } const sig = [...ps].map(([k, x]) => `${k}: ${x}`).join(", "); if (ts.isArrowFunction(n)) { const hasE = n.parameters.length > 0; hoisted.push(`const ${v} = (${sig}) => ${evT ? typeParam(t, evT) : t};`); return hasE ? `(e) => ${v}(${[...ps.keys()].join(", ")})(e)` : `${v}(${[...ps.keys()].join(", ")})()`; } hoisted.push(`const ${v} = (${sig}) => ${t};`); return `${v}(${[...ps.keys()].join(", ")})`; }
    const EVT = (en) => (/^(key)/.test(en) ? "KeyboardEvent" : /^(pointer|gotpointer|lostpointer)/.test(en) ? "PointerEvent" : /^(click|mouse|contextmenu|dblclick)/.test(en) ? "MouseEvent" : /^drag|^drop/.test(en) ? "DragEvent" : /^focus/.test(en) ? "FocusEvent" : /toggle$/.test(en) ? "ToggleEvent" : en === "wheel" ? "WheelEvent" : en === "submit" ? "SubmitEvent" : en === "paste" || en === "copy" || en === "cut" ? "ClipboardEvent" : "Event");
    const typeParam = (t, T) => t.replace(/^(async )?\((\w+)\) =>/, (_, a = "", e) => `${a}(${e}: ${T}) =>`);
    function handler(f, en) {
      if (!ts.isArrowFunction(f)) return ts.isIdentifier(f) && info(f)?.kind === "setter" ? `(next) => (${info(f).name} = next)` : tx(f);
      if (badGlobal(f) || (ts.isBlock(f.body) && f.body.statements.length > 2)) return moved(f, "on" + (/^on/.test(en) ? en.slice(2) : en[0].toUpperCase() + en.slice(1)), /^on/.test(en) ? null : EVT(en));
      snap(f); if (snaps.has(f)) return moved(f, "on" + en[0].toUpperCase() + en.slice(1), EVT(en));
      if (!f.parameters.length && !ts.isBlock(f.body) && !f.modifiers?.length) { const was = inTpl; inTpl = "stmt"; const t = rw(f.body); inTpl = was; return ts.isCallExpression(unparen(f.body)) || ts.isBinaryExpression(unparen(f.body)) ? t.replace(/^\((.*)\)$/s, (m, a) => (balanced(a) ? a : m)) : `() => ${t}`; }
      return tx(f);
    }
    const balanced = (a) => { let d = 0; for (const c of a) { if (c === "(") d++; if (c === ")") d--; if (d < 0) return false; } return true; };
    const hoistGlobals = (ex, t, nm) => (badGlobal(ex) ? moved(ex, nm.replace(/\W(\w)/g, (_, c) => c.toUpperCase())) : t);

    /* ---- Vue: h() */
    function H(n) {
      n = unparen(n);
      if (ts.isJsxFragment(n)) { const c = hkids(n.children); return c.length === 1 ? c[0] : `[${c.join(", ")}]`; }
      if (!isJ(n)) return hx(n);
      const o = ts.isJsxElement(n) ? n.openingElement : n, tag = o.tagName.getText(), ch = ts.isJsxElement(n) ? n.children : [], isComp = /^[A-Z]/.test(tag); if (tag === "style") return "null"; if (isComp) usedComps.add(tag);
      const ps = [], type = o.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "type")?.initializer?.text;
      for (const p of o.attributes.properties) {
        if (ts.isJsxSpreadAttribute(p)) { ps.push(`...${rw(p.expression)}`); flag("spread in h()", p); continue; }
        const nm = p.name.getText(), iz = p.initializer, ex = iz && ts.isJsxExpression(iz) ? iz.expression : null, K0 = (k) => (/^[\w$]+$/.test(k) ? k : `"${k}"`);
        if (nm === "ref" || nm === "data-hold") { flag(nm + " in h()", p); continue; }
        if (nm === "style" && ex) { const so = unp(ex), parts = ts.isObjectLiteralExpression(so) ? styleParts(so, true) : null; if (parts && parts.every((x) => x[2])) ps.push(`style: ${JSON.stringify(parts.map(([k, v]) => `${cssProp(k)}: ${v}`).join("; "))}`); else if (parts) ps.push(`style: { ${parts.map(([k, v, s]) => `${K0(k)}: ${s ? JSON.stringify(v) : v}`).join(", ")} }`); else ps.push(`style: ${rw(ex)}`); continue; }
        if (/^on[A-Z]/.test(nm) && !isComp) { const ev = evName(nm, tag, type); ps.push(`on${ev[0].toUpperCase() + ev.slice(1)}: ${typeParam(rw(ex), EVT(ev))}`); continue; }
        const an = isComp && nm === "className" ? "class" : isComp || nm === "key" ? nm : attrName(nm); ps.push(`${K0(an)}: ${!iz ? "true" : ts.isStringLiteral(iz) ? JSON.stringify(iz.text) : rw(ex)}`);
      }
      const c = hkids(ch), A = ps.length ? `{ ${ps.join(", ")} }` : c.length ? "" : null; if (isComp) return `h(${tag}${A ? `, ${A}` : c.length ? ", null" : ""}${c.length ? `, () => [${c.join(", ")}]` : ""})`;
      return `h("${tag}"${A ? `, ${A}` : ""}${c.length ? `, ${c.length === 1 && !/^\w[\w.]*\.map|^\.\.\./.test(c[0]) && (/^["`]/.test(c[0])) ? c[0] : `[${c.join(", ")}]`}` : ""})`;
    }
    function hkids(l) { const o = []; for (const c of l) { if (ts.isJsxText(c)) { const t = decode(jsxText(c.text)); if (t) o.push(JSON.stringify(t)); } else if (ts.isJsxExpression(c)) { if (c.expression) o.push(hx(c.expression)); } else if (!(ts.isJsxElement(c) && c.openingElement.tagName.getText() === "style")) o.push(H(c)); } return o; }
    function hx(e) { e = unparen(e); if (isJ(e)) return H(e); if (isNull(e)) return "null"; if (ts.isConditionalExpression(e)) return `${rw(e.condition)} ? ${hx(e.whenTrue)} : ${hx(e.whenFalse)}`; if (ts.isBinaryExpression(e) && [K.AmpersandAmpersandToken, K.QuestionQuestionToken, K.BarBarToken].includes(e.operatorToken.kind)) { const op = e.operatorToken.kind, side = (z) => { const u = unparen(z), t = hx(z); return ts.isConditionalExpression(u) || (ts.isBinaryExpression(u) && u.operatorToken.kind !== op && [K.AmpersandAmpersandToken, K.QuestionQuestionToken, K.BarBarToken].includes(u.operatorToken.kind)) ? `(${t})` : t; }; return `${side(e.left)} ${e.operatorToken.getText()} ${side(e.right)}`; }; if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.text === "map" && ts.isArrowFunction(e.arguments[0])) { const f = e.arguments[0], ps = f.parameters.map((p) => p.getText()).join(", "); return `${rw(e.expression.expression)}.map((${ps}) => ${ts.isBlock(f.body) ? (flag("block map in h()", e), rw(f.body)) : hx(f.body)})`; } if (ts.isIdentifier(e) && info(e)?.kind === "children") { flag("children in h()", e); return "null"; } if (ts.isIdentifier(e) && info(e)?.kind === "jval") return `${info(e).name}()`; if (ts.isCallExpression(e) && ts.isIdentifier(e.expression) && info(e.expression)?.kind === "jfn") return rw(e); if (richT(e)) { need.richComp = true; return `h(RichText, { of: ${rw(e)} })`; } return rw(e); }

    /* ---- write the script */
    const S = []; const cm = (p) => (p.first ? (ts.getLeadingCommentRanges(src, p.first.pos) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n") : ""); let endAt = -1; const push = (p, t) => { const c = cm(p), n = p.first; let gap = false; if (n) { const a = n.pos; const ws = src.slice(a, n.getStart()).split(/\/[*\/]/)[0]; gap = /\n[ \t]*\n/.test(ws); } S.push((gap && S.length ? "\n" : "") + (c ? c + "\n" : "") + t); };
    const initOf = (i) => { const a = i.arguments[0]; if (!a) return ""; const f = unparen(a); return ts.isArrowFunction(f) && !f.parameters.length ? (ts.isBlock(f.body) ? `(${rw(f)})()` : rw(f.body)) : rw(a); };
    const targ = (i) => (i.typeArguments?.[0] ? `<${rwT(i.typeArguments[0], need)}>` : "");
    let ids = 0; const rets = [];
    for (const p of plan) switch (p.k) {
      case "gone": break;
      case "state": { let init = initOf(p.i); const obj = p.t && !prim(p.t); if (VUE) { const f = obj ? "shallowRef" : "ref"; vue.add(f); push(p, `const ${p.nm} = ${f}${targ(p.i)}(${init});`); } else { if (p.i.arguments[0] && reactiveIn(p.i.arguments[0])) { svelte.add("untrack"); init = `untrack(() => ${/^\{/.test(init) ? paren(init) : init})`; } push(p, `let ${p.nm} = $state${obj ? ".raw" : ""}${targ(p.i)}(${init});`); } break; }
      case "dom": { const t = p.i.typeArguments?.[0] ? rwT(p.i.typeArguments[0], need) : "HTMLElement"; if (VUE) { vue.add("useTemplateRef"); push(p, `const ${p.nm} = useTemplateRef<${t}>("${p.nm}");`); } else push(p, `let ${p.nm} = $state<${t}>();`); break; }
      case "ref": { let init = initOf(p.i); const T = p.i.typeArguments?.[0] ? rwT(p.i.typeArguments[0], need) : null, vt = ck.getTypeAtLocation(p.d.name).getProperty("current"); const typ = T ? `: ${/=>/.test(T) && !/^\(.*\)( \||$)/.test(T) ? `(${T})` : T.replace(/^(\(.*\) => [^|]+)$/, "($1)")}${/^(null|undefined)?$/.test(init) && !/undefined|null/.test(T) ? (init === "null" ? " | null" : " | undefined") : ""}` : ""; if (!VUE && p.i.arguments[0] && reactiveIn(p.i.arguments[0])) { svelte.add("untrack"); init = `untrack(() => ${/^\{/.test(init) ? paren(init) : init})`; } const mut = some(fn, (m) => ts.isPropertyAccessExpression(m) && m.name.text === "current" && ts.isIdentifier(m.expression) && sym(m.expression) === sym(p.d.name) && ts.isBinaryExpression(m.parent) && m.parent.left === m && m.parent.operatorToken.kind >= K.FirstAssignment && m.parent.operatorToken.kind <= K.LastAssignment) || some(fn, (m) => (ts.isPrefixUnaryExpression(m) || ts.isPostfixUnaryExpression(m)) && ts.isPropertyAccessExpression(m.operand) && m.operand.name.text === "current" && ts.isIdentifier(m.operand.expression) && sym(m.operand.expression) === sym(p.d.name) && [K.PlusPlusToken, K.MinusMinusToken].includes(m.operator)); if (I.get(sym(p.d.name)).kind === "box") { push(p, `const ${p.nm}${T ? `: { current: ${T}${init === "null" && !/null/.test(T) ? " | null" : ""} }` : ""} = { current: ${init || "undefined"} };`); break; } push(p, `${mut ? "let" : "const"} ${p.nm}${typ}${init && init !== "undefined" ? ` = ${init}` : mut ? "" : " = undefined"};`); break; }
      case "id": ids++; if (VUE) { vue.add("useId"); push(p, `const ${p.nm} = useId();`); } else push(p, ids === 1 ? `const ${p.nm} = $props.id();` : `const ${p.nm} = \`\${${plan.find((x) => x.k === "id").nm}}-${ids}\`;`); break;
      case "memo": { const f = p.i.arguments[0], t = ts.isBlock(f.body) ? null : rw(f.body); if (VUE) { vue.add("computed"); push(p, `const ${p.d.name.text} = computed(${rw(f)});`); } else push(p, `const ${p.d.name.text} = ${t ? `$derived(${t})` : `$derived.by(${rw(f)})`};`); break; }
      case "cb": push(p, `const ${p.d.name.text} = ${rw(p.i.arguments[0])};`); break;
      case "fn": push(p, `const ${p.nm}${p.d.type ? ": " + rwT(p.d.type, need) : ""} = ${rw(p.i)};`); break;
      case "fndecl": push(p, rw(p.s)); break;
      case "jval": { if (VUE) { need.h = true; inH = true; push(p, `const ${p.nm} = () => ${hx(p.i)};`); inH = false; } else snippets.push(`{#snippet ${p.nm}()}${X(p.i)}{/snippet}`); break; }
      case "jfn": { const ps = p.i.parameters; if (VUE) { need.h = true; const b = p.i.body; inH = true; push(p, `const ${p.nm} = (${ps.map((x) => rw(x)).join(", ")}) => ${ts.isBlock(b) ? hblock(b) : H(b)};`); inH = false; } else { const b = p.i.body; let consts = "", t; if (ts.isBlock(b)) { const st = [...b.statements]; const go = (l) => { const s = l[0]; if (!s) return ""; if (ts.isVariableStatement(s)) { const c = s.declarationList.declarations.map((d) => `{const ${d.name.getText()} = $derived(${tx(d.initializer)})}`).join(""); return c + go(l.slice(1)); } if (ts.isIfStatement(s)) return block(tx(s.expression), go(ts.isBlock(s.thenStatement) ? [...s.thenStatement.statements] : [s.thenStatement]), go([...(s.elseStatement ? [s.elseStatement] : []), ...l.slice(1)])); if (ts.isReturnStatement(s)) return X(s.expression); flag("statement in a JSX function", s); return go(l.slice(1)); }; t = go(st); } else t = X(b); snippets.push(`${cm(p) ? `<!-- ${cm(p).replace(/^\/\*+\s*|\s*\*\/$|^\/\/\s*/g, "")} -->\n` : ""}{#snippet ${p.nm}(${ps.map((x) => { const inc = ts.isIdentifier(x.name) || true; const T = x.type ? ": " + rwT(x.type, need) : ""; return `${x.name.getText()}${x.questionToken ? "?" : ""}${T}${x.initializer ? " = " + tx(x.initializer) : ""}`; }).join(", ")})}${t}{/snippet}`); } break; }
      case "const": {
        const nm = p.d.name.getText(), T = p.d.type ? ": " + rwT(p.d.type, need) : "";
        if (hasJ(p.d) && !(ts.isObjectLiteralExpression(unp(p.i)) || ts.isArrayLiteralExpression(unp(p.i)))) { flag("JSX kept in a const", p.d); }
        if (p.tail) { const inside = [`let ${nm}${T} = ${rw(p.i)};`]; const loc = [p, ...(p.also ?? [])]; /* the names are plain inside */ const keep = loc.map((x) => [sym(x.d.name), I.get(sym(x.d.name))]); for (const [s, i] of keep) I.set(s, { kind: "plain", name: i.name }); const lines = [...loc.map((x) => `${x.let ? "let" : "const"} ${x.d.name.getText()}${x.d.type ? ": " + rwT(x.d.type, need) : ""}${x.i ? ` = ${rw(x.i)}` : ""};`), ...p.tail.map((s) => rwStmt(s))]; for (const [s, i] of keep) I.set(s, i); const ret = loc.length === 1 ? nm : `{ ${loc.map((x) => x.d.name.getText()).join(", ")} }`; const bodyT = `() => {\n${lines.join("\n")}\nreturn ${ret};\n}`; if (loc.length > 1 && VUE) { flag("several values made together", p.d); } if (!p.derived) push(p, `const ${ret} = (${bodyT})();`); else if (VUE) { vue.add("computed"); push(p, `const ${loc.length === 1 ? nm : "made"} = computed(${bodyT});${loc.length > 1 ? loc.map((x) => `\nconst ${x.d.name.getText()} = computed(() => made.value.${x.d.name.getText()});`).join("") : ""}`); } else push(p, `const ${ret} = $derived.by(${bodyT});`); break; }
        const t = rw(p.i);
        if (!p.derived) { push(p, `${p.let ? "let" : "const"} ${ts.isIdentifier(p.d.name) ? nm : rwPat(p.d.name)}${T} = ${t};`); break; }
        if (VUE) { vue.add("computed"); const obj = /^\{/.test(t) ? paren(t) : t; if (ts.isIdentifier(p.d.name)) push(p, `const ${nm} = computed${T ? `<${T.slice(2)}>` : ""}(() => ${obj});`); else { const g = uniq("made"); push(p, `const ${g} = computed(() => ${obj});\n${p.d.name.elements.filter((x) => x.name).map((x, k) => `const ${x.name.getText()} = computed(() => ${g}.value${ts.isArrayBindingPattern(p.d.name) ? `[${p.d.name.elements.indexOf(x)}]` : "." + (x.propertyName ?? x.name).getText()}${x.initializer ? ` ?? ${rw(x.initializer)}` : ""});`).join("\n")}`); } }
        else push(p, `const ${ts.isIdentifier(p.d.name) ? nm : rwPat(p.d.name)}${T} = $derived(${t});`); break;
      }
      case "effect": {
        const [f, d] = p.c.arguments, bodyT = rw(f), mount = d && ts.isArrayLiteralExpression(d) && !d.elements.length;
        const cleanOnly = mount && !ts.isBlock(f.body) && ts.isArrowFunction(f.body);
        if (cleanOnly) { if (VUE) { vue.add("onBeforeUnmount"); push(p, `onBeforeUnmount(${rw(f.body)});`); } else { svelte.add("onDestroy"); need.browserOnly = true; push(p, `onMount(() => ${rw(f.body)});`); svelte.add("onMount"); svelte.delete("onDestroy"); } break; }
        if (VUE) { if (d) need.effect = true; const el = d ? d.elements.map((x) => (ts.isIdentifier(x) && ["state", "derived"].includes(info(x)?.kind) && !info(x).path ? info(x).name : `() => ${rw(x)}`)) : null; if (!d) { flag("effect after every render", p.c); const all = [...new Set([...[...I.values()].filter((x) => x.kind === "state").map((x) => x.name), ...P.list.filter((x) => !x.fnT && x.prop !== "children" && !/^(className|style)$/.test(x.prop)).map((x) => `() => ${x.local}`)])]; push(p, `afterRender(${bodyT}, [${all.join(", ")}]);`); need.after = true; } else push(p, mount ? `useEffect(${bodyT});` : `useEffect(${bodyT}, [${el.join(", ")}]);`); }
        else if (mount) { svelte.add("onMount"); push(p, `onMount(${bodyT});`); }
        else if (!d) { const all = [...P.list.filter((x) => !x.fnT && x.prop !== "children").map((x) => x.local), ...[...I.values()].filter((x) => x.kind === "state").map((x) => x.name)]; push(p, `$effect(${bodyT.replace(/=>\s*\{/, (m) => `${m}\nvoid [${[...new Set(all)].join(", ")}]; /* after any change */`)});`); }
        else { const set = new Set(); (function q(m) { if (m !== f && (ts.isArrowFunction(m) || ts.isFunctionExpression(m) || ts.isFunctionDeclaration(m))) return; if (ts.isIdentifier(m)) { const i = info(m); if (i && ["state", "derived", "prop"].includes(i.kind) && !(ts.isPropertyAccessExpression(m.parent) && m.parent.name === m)) set.add(i.name); if (i && ["fn", "jfn"].includes(i.kind) && fnReactive(i, new Set())) set.add("*"); if (latest.has(sym(m))) set.add("*"); } ts.forEachChild(m, q); })(f.body); const dn = d.elements.map((x) => { const t = rw(x); if (/^[\w$]+$/.test(t)) return t; const nm = uniq(/^[\w.]+$/.test(t) ? t.replace(/\.(\w)/g, (_, c) => c.toUpperCase()) : "dep"); push({ ...p, first: null }, `/* for the effect below: it runs only when this really changes */\nconst ${nm} = $derived(${t});`); return nm; }), extra = dn.filter((x) => !set.has(x)), over = [...set].filter((x) => !dn.some((y) => y === x)); const asy = f.modifiers?.length; if (!extra.length && !over.length) push(p, `$effect(${bodyT});`); else if (!over.length) push(p, `$effect(${bodyT.replace(/=>\s*\{/, (m) => `${m}\nvoid ${extra.length === 1 ? extra[0] : `[${extra.join(", ")}]`};`)});`); else { svelte.add("untrack"); push(p, `$effect(() => {\nvoid ${dn.length === 1 ? dn[0] : `[${dn.join(", ")}]`};\nreturn untrack(${bodyT});\n});`); } }
        break;
      }
      case "early": rets.push([p.c, p.e]); break;
      case "return": rets.push([null, p.e]); break;
      case "raw": push(p, p.text ? `const ${splice(p.s, rw)};` : rwStmt(p.s)); break;
    }
    function hblock(b) { return splice(b, function g(c) { if (ts.isReturnStatement(c) && c.expression) return `return ${hx(c.expression)};`; if (ts.isIfStatement(c) || ts.isBlock(c)) return splice(c, g); return rw(c); }); }
    function rwPat(n) { return splice(n, (c) => (ts.isBindingElement(c) && c.initializer ? splice(c, (z) => (z === c.initializer ? rw(z) : null)) : null)); }
    const mk = rets.reduceRight((acc, [c, e]) => (c ? (isNull(e) ? block(neg(c), acc) : block(tx(c), X(e), acc)) : X(e)), "");
    return { e, S, hoisted, snippets, markup: mk, need, vue, svelte, usedComps, P, more };
  }

  /* ================= files */
  const out = {}, base = slug;
  const T = mkNeed();
  /* where a JSX const lives: in every component that uses it */
  const closeJ = (nodes) => { const got = new Set(); (function go(ns) { for (const u of uses(ns)) { const t = tops.get(u); if (t.kind === "jsx" && !got.has(t)) { got.add(t); go([t.s]); } } })(nodes); return jsxConsts.filter((j) => got.has(j)); };
  const R0 = comps.map((e) => component(e, closeJ([e.fn])));
  const example = comps.find((c) => c.def);
  const pureUsers = new Map(); const addU = (n, who) => { const s = pureUsers.get(n) ?? new Set(); s.add(who); pureUsers.set(n, s); };
  for (const r of R0) for (const u of uses([r.e.fn, ...r.more.map((m) => m.s)])) if (["pure", "typed"].includes(tops.get(u).kind)) addU(u, r.e.name);
  for (const p of [...pure, ...typed]) for (const u of uses([p.s])) if (tops.get(u) !== p) addU(u, "#" + p.name);
  /* data only the example uses stays in the example */
  const exOnly = new Set(); for (let again = true; again;) { again = false; for (const p of pure) if (!exOnly.has(p) && !p.ex && example) { const us = new Set(); for (const [n, set] of pureUsers) if (tops.get(n) === p) set.forEach((x) => us.add(x)); if (us.size && [...us].every((x) => x === example.name || (x[0] === "#" && [...exOnly].some((q) => "#" + q.name === x)))) { exOnly.add(p); again = true; } } }
  const typedText = typed.map((e) => { const t = splice(e.s, (c) => (ts.isModifier(c) ? null : rwT(c, T))); return (e.doc ? e.doc + "\n" : "") + (/^export/.test(t) ? t : "export " + t); });
  const lets = pure.filter((e) => !exOnly.has(e) && ts.isVariableStatement(e.s) && e.s.declarationList.flags & ts.NodeFlags.Let); lets.forEach((l) => flag("module let", l.s));
  const shared = pure.filter((e) => !exOnly.has(e));
  const pureNeed = mkNeed(); const pureText = shared.map((e) => { const t = rwT(e.s, pureNeed); return (e.doc ? e.doc + "\n" : "") + (/^export/.test(t) ? t : "export " + t); });
  const typesUsed = new Set(typed.flatMap((e) => [...uses([e.s])]).filter((u) => tops.get(u).kind === "pure"));
  const imports = (r) => { const us = uses([r.e.fn, ...r.more.map((m) => m.s), ...[...exOnly].filter((p) => r.e === example).map((p) => p.s)]); const v = [], t = []; for (const u of us) { const p = tops.get(u); if (p.kind === "pure" && !exOnly.has(p)) v.push((ts.isTypeAliasDeclaration(p.s) || ts.isInterfaceDeclaration(p.s) ? "type " : "") + u); if (p.kind === "typed") t.push(u); } return { v, t }; };
  if (pureText.length) { const tu = [...new Set(shared.flatMap((e) => [...uses([e.s])]))].filter((u) => tops.get(u).kind === "typed").sort(); const h = [pureNeed.vueTypes.size && `import type { ${[...pureNeed.vueTypes].join(", ")} } from "vue";`, pureNeed.attrs.size && `import type { ${[...pureNeed.attrs].join(", ")} } from "${VUE ? "vue" : "svelte/elements"}";`, pureNeed.rich && 'import type { Rich } from "./rich";', tu.length && `import type { ${tu.join(", ")} } from "./types";`].filter(Boolean); if (pureNeed.rich) C.Rich = true; out[`${base}.ts`] = (h.length ? h.join("\n") + "\n\n" : "") + pureText.join("\n\n") + "\n"; }
  out[`${base}.css`] = rtlFix(fontFix(css)).replace(/(\n?\s*)(backdrop-filter: [^;}]+;)\s*(-webkit-backdrop-filter: [^;}]+;)/g, "$1$3 $2");

  const header = (() => { let h = head.replace("React 19, no dependencies.", VUE ? "Vue 3.5, no dependencies." : "Svelte 5, no dependencies."); if (/React/.test(h)) flag("header names React"); if (VUE) h = h.split("\n").map((l) => (/^ \*   +.*<\w/.test(l) ? vueSample(l) : l)).join("\n"); return h; })();
  const inherited = (p) => { const pt = ck.getTypeAtLocation(p.node.parent), d = pt.getProperty(p.prop)?.declarations?.[0]; return !!d && d.getSourceFile() !== sf; };
  const mainFile = comps.find((c) => c.name === /<([A-Z]\w+)/.exec(head)?.[1]) ?? comps.find((c) => c.ex && !c.def) ?? comps[0];
  for (const r of R0) {
    const { e, P, need } = r, { v, t } = imports(r), isEx = e.def, L = [], F = (n) => (n === "Example" ? n : n);
    const attrsType = []; let own = null;
    if (P.list.length || P.rest) {
      const parts = []; (function sp(n) { if (ts.isIntersectionTypeNode(n)) n.types.forEach(sp); else parts.push(n); })(e.fn.parameters[0].type);
      own = parts.map((n) => { if (ts.isTypeReferenceNode(n) && tops.get(n.typeName.getText())?.kind === "typed" && VUE) { /* a named props type: its own members */ const d = tops.get(n.typeName.getText()).s; if (ts.isTypeAliasDeclaration(d)) { const q = []; (function sp(z) { if (ts.isIntersectionTypeNode(z)) z.types.forEach(sp); else q.push(z); })(d.type); if (q.some((z) => some(z, (m) => ts.isTypeReferenceNode(m) && /^ComponentProps/.test(reactName(m.typeName) ?? "")))) { const keep = q.filter((z) => !some(z, (m) => ts.isTypeReferenceNode(m) && /^ComponentProps/.test(reactName(m.typeName) ?? ""))); return keep.map((z) => rwT(z, need)).join(" & "); } } } if (VUE && some(n, (m) => ts.isTypeReferenceNode(m) && /^ComponentProps/.test(reactName(m.typeName) ?? ""))) return null; if (VUE && ts.isTypeReferenceNode(n) && /^(Omit|Pick)$/.test(n.typeName.getText())) { const d = tops.get(n.typeArguments[0].getText())?.s, lib = !d || some(d, (m) => ts.isTypeReferenceNode(m) && /^ComponentProps/.test(reactName(m.typeName) ?? "")); return (lib ? "/* @vue-ignore */ " : "") + rwT(n, need); } if (VUE && ts.isTypeLiteralNode(n)) { const ms = n.members.filter((m) => m.name?.getText() !== "children"); return ms.length ? splice(n, (c) => (c.name?.getText?.() === "children" ? "" : rwT(c, need))) : null; } return rwT(n, need); }).filter(Boolean).join(" & ") || null;
    }
    { const said = [own ?? "", ...P.list.map((p) => p.init?.getText() ?? ""), ...r.S, ...r.hoisted, ...r.snippets, r.markup, ...(isEx ? [...exOnly].map((p) => p.s.getText()) : [])].join("\n"); const has = (x) => new RegExp(`(?<![\\w$-]|(?<!\\.\\.)\\.)${x.replace("$", "\\$")}(?![\\w$])`).test(said.replace(/\/\*[\s\S]*?\*\//g, "")); const hasT = (x) => new RegExp(`(?<![\\w"'>.-])${x}(?=[<>\\[\\]),;|&\\s}"'\\x60(.])`).test(said.replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/(["\'])[A-Z][^"\'\n]*?\1/g, '""').replace(/>[^<>{}]*</g, "><")); const seen = new Set([...v.map((x) => x.replace("type ", "")), ...t]); for (const [n, x] of tops) if (!seen.has(n) && !exOnly.has(x) && ["pure", "typed"].includes(x.kind) && x.isType && hasT(n)) (x.kind === "typed" ? t.push(n) : v.push("type " + n)); const keep = (a, f) => { for (const x of [...a]) if (!has(f(x))) a.splice(a.indexOf(x), 1); }; keep(v, (x) => x.replace("type ", "")); keep(t, (x) => x); }
    const kidsT = P.list.find((p) => p.prop === "children");
    /* imports */
    if (VUE) { if (need.h) r.vue.add("h"); const vt = [...need.vueTypes].map((x) => "type " + x); if (r.vue.size || vt.length) L.push(`import { ${[...[...r.vue].sort(), ...vt].join(", ")} } from "vue";`); }
    else { const at = [...need.attrs]; const sv = [...[...r.svelte].sort(), ...(own && /\bSnippet\b/.test(own) ? ["type Snippet"] : [])]; if (sv.length) L.push(`import { ${sv.join(", ")} } from "svelte";`); if (at.length) L.push(`import type { ${at.join(", ")} } from "svelte/elements";`); }
    if (v.length) L.push(`import { ${v.sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", ""))).join(", ")} } from "./${base}";`);
    if (need.richComp) { if (need.richArr) C.Arr = true; L.push(VUE ? `import { RichText${/\bRich\b/.test((own ?? "") + r.S.join() + r.hoisted.join()) ? ", type Rich" : ""} } from "./rich";` : `import RichText from "./RichText.svelte";`); C.Rich = true; }
    const useRich = /\bRich\b/.test((own ?? "") + r.S.join("\n") + r.snippets.join("\n")); if (need.bind) { L.push(`import { bind${useRich ? ", type Rich" : ""} } from "./rich";`); C.Rich = true; } else if (useRich && !(VUE && need.richComp)) { L.push(`import type { Rich } from "./rich";`); C.Rich = true; }
    if (t.length) { const real = t; if (real.length) { L.push(`import type { ${real.sort().join(", ")} } from "./types";`); C.types = true; } }
    if (need.left) { L.push(`import { left } from "./left";`); C.left = true; }
    if (need.hold) { L.push(`import { ${VUE ? "vHold" : "hold"} } from "./hold";`); C.hold = true; }
    if (need.effect || need.after) { L.push(`import { ${[need.effect && "useEffect", need.after && "afterRender"].filter(Boolean).join(", ")} } from "./effect";`); C.effect = true; }
    if (need.css || need.px) { L.push(`import { ${[need.px && "px", need.css && "toCss"].filter(Boolean).join(", ")} } from "./style";`); C.style = true; }
    for (const c of [...r.usedComps].sort()) L.push(`import ${c} from "./${c}.${fw}";`);
    L.push(`import "./${base}.css";`);
    const B = [];
    /* Vue turns a missing boolean into false: keep it undefined wherever the difference can show */
    const maybeBool = (p) => { if (p.rich) return false; const t = ck.getTypeAtLocation(p.node.name); if (!(t.flags & ts.TypeFlags.Union) || !t.types.some((x) => x.flags & ts.TypeFlags.BooleanLiteral) || !t.types.some((x) => x.flags & ts.TypeFlags.Undefined)) return false; const sy = sym(p.node.name); return some(e.fn.body, (m) => { if (!ts.isIdentifier(m) || (ts.isShorthandPropertyAssignment(m.parent) ? ck.getShorthandAssignmentValueSymbol(m.parent) : sym(m)) !== sy) return false; let x = m, y = m.parent; while (ts.isParenthesizedExpression(y)) { x = y; y = y.parent; } return !((ts.isPrefixUnaryExpression(y) && y.operator === K.ExclamationToken) || ((ts.isConditionalExpression(y) || ts.isIfStatement(y)) && (y.condition ?? y.expression) === x) || (ts.isBinaryExpression(y) && y.left === x && [K.AmpersandAmpersandToken, K.BarBarToken].includes(y.operatorToken.kind))); }); };
    if (VUE) { if (own) own = own.replace(/\b(\w+): Rich(?=\s*[;}])/g, "$1?: Rich"); if (P.rest) B.push("defineOptions({ inheritAttrs: false });"); if (own) { const far = P.list.filter((p) => inherited(p)); const ds = P.list.filter((p) => p.prop !== "children" && !/^(className|style)$/.test(p.prop)); const need2 = (own.includes("@vue-ignore") ? ds : far).filter((p) => ds.includes(p) && !new RegExp(`(^|[\\s{;])"?${ATTR[p.prop] ?? p.prop}"?\\??:`).test(own.replace(/@vue-ignore \*\/ (Omit|Pick)<[^>]*>/g, ""))); if (P.rest && !own.includes("@vue-ignore")) { const lost = ck.getPropertiesOfType(ck.getTypeAtLocation(e.fn.parameters[0])).filter((y) => y.declarations?.some((d) => d.getSourceFile() === sf) && !P.list.some((p) => p.prop === y.name) && y.name !== "children").map((y) => y.name); if (lost.length) flag("declared but only in rest: " + lost.join(", "), e.fn.name); } if (need2.length) own = `{ ${need2.map((p) => `${inherited(p) && !/^on[A-Z]/.test(p.prop) ? ATTR[p.prop] ?? p.prop : p.prop}?: ${ck.typeToString(ck.getNonNullableType(ck.getTypeAtLocation(p.node.name)))}`).join("; ")} } & ${own}`; ds.forEach((p) => { p.key = inherited(p) && !/^on[A-Z]/.test(p.prop) ? ATTR[p.prop] ?? p.prop : p.prop; }); const pat = ds.map((p) => `${p.key}${p.local !== p.key ? `: ${p.local}` : ""}${p.init ? ` = ${p.init.getText()}` : maybeBool(p) ? " = undefined" : ""}`).join(", "); B.push(ds.length ? `const { ${pat} } = defineProps<${own}>();` : `defineProps<${own}>();`); } if (need.slots) B.push("/* what was given as a slot, for the parts drawn in this script */\nconst slots = useSlots();"); if (need.focus) B.push("/* focuses when it appears, as autofocus does on a page's first load */\nconst vAutofocus = { mounted: (el: HTMLElement, { value = true }) => { if (value !== false) el.focus(); } };"); }
    else if (P.list.length || P.rest) B.push(`let { ${[...P.list.map((p) => { p.key = p.prop; if (p.prop !== "className" && inherited(p)) p.key = /^on[A-Z]/.test(p.prop) ? "on" + evName(p.prop, "x") : ATTR[p.prop] ?? p.prop; return p; }).map((p) => (p.key !== p.prop ? `${p.key}: ${p.local}` : p.prop === "className" ? `class: ${p.local}` : p.prop) + (p.local !== p.prop && p.key === p.prop && p.prop !== "className" ? `: ${p.local}` : "") + (p.init ? ` = ${p.init.getText()}` : "")), ...(P.rest ? [`...${P.rest}`] : [])].join(", ")} }: ${own.replace(/\bclassName\b/g, "class")} = $props();`);
    const exData = isEx ? [...exOnly].sort((a, b) => a.s.pos - b.s.pos).map((p) => (p.doc ? p.doc + "\n" : "") + p.s.getText()) : [];
    const doc = e === mainFile ? header + "\n" : "", own2 = e !== mainFile && e.doc ? e.doc + "\n" : "";
    const gen = e.fn.typeParameters?.map((x) => x.getText()).join(", ");
    if (VUE) r.S = r.S.map((x) => x.replace(/^(\s*let (\w+)) = (true|false);/gm, (m, a, b, c) => (new RegExp(`\\b${b} = `).test(r.markup) ? `${a} = ${c} as boolean;` : m)));
    const nul = (x) => x.replace(/^(\s*let \w+): ([^=;\n]+ \| null) = null;/gm, "$1 = null as $2;"); r.S = r.S.map(nul); r.hoisted = r.hoisted.map(nul);
    const code = `${L.join("\n")}\n\n${own2}${[B.join("\n"), exData.join("\n"), r.S.join("\n"), r.hoisted.join("\n")].filter(Boolean).join("\n\n")}`;
    out[`${e.name}.${fw}`] = VUE ? `<script setup lang="ts"${gen ? ` generic="${gen.replace(/"/g, "'")}"` : ""}>\n${doc}${code}\n</script>\n\n<template>\n${r.markup}\n</template>\n` : `<script lang="ts"${gen ? ` generics="${gen.replace(/"/g, "'")}"` : ""}>\n${doc}${code}\n</script>\n\n${r.snippets.length ? r.snippets.join("\n\n") + "\n\n" : ""}${r.markup}\n`;
  }
  if (typedText.length) { const at = [...T.attrs]; out["types.ts"] = `${T.snippet ? 'import type { Snippet } from "svelte";\n' : ""}${T.rich ? 'import type { Rich } from "./rich";\n' : ""}${at.length ? `import type { ${at.join(", ")} } from "${VUE ? "vue" : "svelte/elements"}";\n` : ""}${T.vueTypes.size ? `import type { ${[...T.vueTypes].join(", ")} } from "vue";\n` : ""}${typesUsed.size ? `import type { ${[...typesUsed].join(", ")} } from "./${base}";\n` : ""}\n${typedText.join("\n\n")}\n`; if (T.rich) C.Rich = true; }
  if (C.Rich) if (VUE) out["rich.ts"] = `import { h, type Component, type FunctionalComponent } from "vue";\n\n/** Plain text, or anything Vue can draw: an icon component, a .vue file, or () => h("b", "Hi"). */\nexport type Rich = string | number | Component | null | undefined;\n\nexport const RichText: FunctionalComponent<{ of?: Rich | (() => unknown) }> = ({ of }) => (typeof of === "function" ? (of as () => never)() : Array.isArray(of) ? of.map((part, i) => h(RichText, { of: part, key: i })) : of && typeof of === "object" ? h(of) : [of]) as never; // in a list, so that server and browser agree where the text ends\nRichText.props = ["of"];\n`; else { out["rich.ts"] = `import type { Snippet } from "svelte";\n\n/** Plain text, or a snippet. For a snippet that takes a value, bind(icon, "star"). */\nexport type Rich = string | number | Snippet | Bound | null | undefined;\n\ntype Bound = { snippet: Snippet<[unknown]>; value: unknown };\n\nexport const bind = <T>(snippet: Snippet<[T]>, value: T): Bound => ({ snippet: snippet as Snippet<[unknown]>, value });\n`; out["RichText.svelte"] = `<script lang="ts">\n  import type { Snippet } from "svelte";\n  import type { Rich } from "./rich";\n\n  let { of }: { of?: Rich } = $props();\n</script>\n\n{#if typeof of === "function"}{@render (of as Snippet)()}{:else if of && typeof of === "object"}{@render of.snippet(of.value)}{:else}{of}{/if}\n`; if (C.Arr) { out["rich.ts"] = out["rich.ts"].replace("| Bound | null", "| Bound | Rich[] | null"); out["RichText.svelte"] = out["RichText.svelte"].replace(`import type { Rich } from "./rich";`, `import type { Rich } from "./rich";\n  import Self from "./RichText.svelte";`).replace("{:else if of && typeof", "{:else if Array.isArray(of)}{#each of as part}<Self of={part} />{/each}{:else if of && typeof"); } }
  if (C.left) out["left.ts"] = `/** Chrome also says "focus left" when the focused element is removed from the page. That is not the reader leaving: skip it. */
export function left<E extends FocusEvent>(e: E, run: (e: E) => void) {
  if (e.relatedTarget) return run(e);
  const { target, currentTarget } = e;
  queueMicrotask(() => {
    if (!(target as Node).isConnected) return;
    Object.defineProperty(e, "currentTarget", { value: currentTarget, configurable: true });
    run(e);
  });
}
`;
  if (C.hold) out["hold.ts"] = VUE ? `import { nextTick, type ObjectDirective } from "vue";

type Field = HTMLInputElement & { held?: unknown };
const put = (el: Field) => {
  if (el.type === "checkbox") el.checked = Boolean(el.held);
  else if (el.value !== String(el.held)) el.value = String(el.held);
};

/** v-hold="value" keeps a field on its value, even when what was typed is tidied up or refused. */
export const vHold: ObjectDirective<Field, unknown> = {
  mounted(el, { value }) {
    el.held = value;
    el.addEventListener("input", () => nextTick(() => put(el)));
  },
  updated(el, { value }) {
    el.held = value;
  },
};
` : `/** Keeps a field on its value, even when what was typed is tidied up or refused. */
export const hold = (value: () => string | number | boolean) => (el: HTMLInputElement) => {
  /* on the window, so after your own oninput has run, and before the next paint */
  const put = (e: Event) => {
    if (e.target !== el) return;
    if (el.type === "checkbox") el.checked = Boolean(value());
    else if (el.value !== String(value())) {
      const caret = el.selectionStart;
      el.value = String(value());
      if (caret !== null) el.setSelectionRange(caret, caret);
    }
  };
  addEventListener("input", put);
  return () => removeEventListener("input", put);
};
`;
  if (C.effect) out["effect.ts"] = `import { onBeforeUnmount, onMounted, onUpdated, watch, type WatchSource } from "vue";\n\n/** Runs once the page has updated: when this appears, then whenever something in \`deps\` changes. What it returns cleans up. */\nexport function useEffect(run: () => void | (() => void), deps: WatchSource[] = []) {\n  let clean: void | (() => void);\n  const go = () => {\n    clean?.();\n    clean = run();\n  };\n  onMounted(() => {\n    go();\n    if (deps.length) watch(deps, go, { flush: "post" });\n  });\n  onBeforeUnmount(() => clean?.());\n}\n` + (R0.some((r) => r.need.after) ? `\n/** Runs after every change on the page. */\nexport function afterRender(run: () => void, deps: WatchSource[]) {\n  onMounted(() => {\n    run();\n    watch(deps, () => run(), { flush: "post" }); /* parts drawn by a child do not count as an update of this one */\n  });\n  onUpdated(run);\n}\n` : "");
  if (C.effect && !R0.some((r) => r.need.effect)) out["effect.ts"] = `import { onMounted, onUpdated, watch, type WatchSource } from "vue";\n\n/** Runs after every change on the page. */\nexport function afterRender(run: () => void, deps: WatchSource[]) {\n  onMounted(() => {\n    run();\n    watch(deps, () => run(), { flush: "post" }); /* parts drawn by a child do not count as an update of this one */\n  });\n  onUpdated(run);\n}\n`;
  if (C.effect && !R0.some((r) => r.need.after)) out["effect.ts"] = out["effect.ts"].replace("onUpdated, ", "");
  if (C.style) out["style.ts"] = `/** A number of pixels, or nothing. */\nexport const px = (n: number | string | null | undefined) => (typeof n === "number" ? \`\${n}px\` : (n ?? undefined));\n` + (VUE ? "" : `\n/** { color: "red" } as "color: red". */\nexport const toCss = (style: Record<string, string | number | null | undefined> = {}) =>\n  Object.entries(style)\n    .filter(([, v]) => v != null)\n    .map(([k, v]) => \`\${k.startsWith("--") ? k : k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}: \${v}\`)\n    .join("; ");\n`);
  return { out, warn };
}

function vueSample(l) { let o = "", i = 0; while (i < l.length) { const m = /^([\w-]+)=\{/.exec(l.slice(i)); if (m && /[\s]/.test(l[i - 1] ?? "")) { let d = 0, j = i + m[0].length - 1, s = null; for (; j < l.length; j++) { const c = l[j]; if (s) { if (c === s) s = null; } else if (/["'`]/.test(c)) s = c; else if (c === "{") d++; else if (c === "}" && !--d) break; } if (j >= l.length) return l; const v = l.slice(i + m[0].length, j).replace(/"([^"]*)"/g, (_, x) => (x.includes("'") ? "`" + x + "`" : `'${x}'`)); o += (/^on[A-Z]/.test(m[1]) ? "@" + kebab(m[1][2].toLowerCase() + m[1].slice(3)) : ":" + kebab(m[1])) + `="${v}"`; i = j + 1; } else o += l[i++]; } return o; }

(async () => {
  const prettier = require("./node_modules/prettier"); const plug = VUE ? [] : [require.resolve("./node_modules/prettier-plugin-svelte")];
  let ok = 0; const log = [...plog];
  for (const s of slugs) {
    try { const { out, warn } = port(s); const d = `${__dirname}/out/${fw}/${s}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
      for (const [f, t] of Object.entries(out)) { let x = t; if (!f.endsWith(".css")) try { x = await prettier.format(t, { filepath: f, printWidth: 150, plugins: plug, ...(f.endsWith(".svelte") ? { parser: "svelte", svelteSortOrder: "options-scripts-markup-styles" } : {}) }); } catch (e) { warn.push(`${s} UNFORMATTED ${f}: ${e.message.split("\n").slice(0, 2).join(" ")}`); } if (fw === "vue") x = x.replace(/v-bind="([^"]*)"\s+v-bind="([^"]*)"/g, 'v-bind="{ ...$1, ...$2 }"'); { const pf = `${__dirname}/post/${s}.cjs`; if (fs.existsSync(pf)) for (const [a, b] of (require(pf)[fw]?.[f] ?? []).map((z) => (typeof z === "function" ? [z] : z))) { if (typeof a === "function") { x = a(x); continue; } if (typeof a === "string" ? !x.includes(a) : !a.test(x)) { log.push(`${s} POST not found in ${f}: ${String(a).slice(0, 80)}`); continue; } x = x.replace(a, typeof b === "string" && typeof a === "string" ? () => b : b); } if (fs.existsSync(pf) && require(pf)[fw]?.[f]) try { x = await prettier.format(x, { filepath: f, printWidth: 150, plugins: plug, ...(f.endsWith(".svelte") ? { parser: "svelte", svelteSortOrder: "options-scripts-markup-styles" } : {}) }); } catch (e) { log.push(`${s} POST broke ${f}: ${e.message.split("\n")[0]}`); } }
      fs.writeFileSync(`${d}/${f}`, x); }
      ok++; log.push(...warn); } catch (e) { log.push(`${s} CRASH ${e.stack.split("\n").slice(0, 4).join(" ")}`); }
  }
  fs.writeFileSync(`${__dirname}/flags-${fw}.txt`, log.join("\n") + "\n"); console.log(fw, ok, "written,", log.length, "flags,", new Set(log.map((l) => l.split(/[: ]/)[0])).size, "pieces flagged");
})();
