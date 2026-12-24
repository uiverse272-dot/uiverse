module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/function Marked\([\s\S]*?\n\}\n/, () => require('./marked.js').marked(['words: string[]', `  if (!words.length) return [[false, text]];
  const find = new RegExp(words.map((w) => w.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")).join("|"), "g"), out: [boolean, string][] = [];
  let last = 0;
  for (const m of fold(text).matchAll(find)) {
    out.push([false, text.slice(last, m.index)], [true, text.slice(m.index, m.index + m[0].length)]);
    last = m.index + m[0].length;
  }
  return [...out, [false, text.slice(last)]];`, 'words'])));
};
const was = module.exports;
module.exports = (cut, VUE, edit) => { was(cut, VUE, edit); cut('const toggle = (id: string, on: boolean) => (searching ? setFound : setOpen)((ids) => (on === ids.includes(id) ? ids : on ? [...ids, id] : ids.filter((x) => x !== id)));', 'const toggle = (id: string, on: boolean) => {\n    const flip = (ids: string[]) => (on === ids.includes(id) ? ids : on ? [...ids, id] : ids.filter((x) => x !== id));\n    if (searching) setFound(flip); else setOpen(flip);\n  };');
  cut('open: start = topics[0]?.items.slice(0, 1).map((i) => i.id) ?? [],', 'open: given,'); edit((t) => t.replace(/(export function Faq\([\s\S]*?\n\}\) \{\n)/, '$1  const start = given ?? topics[0]?.items.slice(0, 1).map((i) => i.id) ?? [];\n'));
  edit((t) => t.replace(/const plainCss = .*\n/, '').replace(/\n *<noscript>.*<\/noscript>/, ''));
};
