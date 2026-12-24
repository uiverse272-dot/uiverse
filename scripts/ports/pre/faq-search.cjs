module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/function Marked\([\s\S]*?\n\}\n/, () => require('./marked.js').marked(['q: string', `  if (!q) return [[false, text]];
  const out: [boolean, string][] = [], low = text.toLowerCase();
  let from = 0;
  for (let i = low.indexOf(q); i >= 0; i = low.indexOf(q, from)) {
    out.push([false, text.slice(from, i)], [true, text.slice(i, i + q.length)]);
    from = i + q.length;
  }
  return [...out, [false, text.slice(from)]];`, 'q'])));
};
