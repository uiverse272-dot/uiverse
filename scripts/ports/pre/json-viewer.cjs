module.exports = (cut, VUE, edit) => { cut('to(rows.slice(0, i).findLastIndex((r) => r.depth < row.depth));', 'to(rows.indexOf(rows.slice(0, i).filter((r) => r.depth < row.depth).at(-1)!));');
  cut('useState(sample)', 'useState<Json>(sample)');
};
