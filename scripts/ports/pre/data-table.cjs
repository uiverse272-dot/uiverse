let list;
module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/\n        columns=\{\[\n([\s\S]*?)\n        \]\}/, (_, a) => { list = a; return '\n        columns={columns}'; }).replace("  return (\n    <div style={{ maxWidth: 860", () => `  const columns: Column<Customer>[] = [\n${list}\n  ];\n  return (\n    <div style={{ maxWidth: 860`));
  cut('setRows(gone); setGone(null);', 'setRows(gone!); setGone(null);');
};
