module.exports = (cut) => {
  cut('{ near = 1, ...pager }: PagerProps & {', '{ page, pages, onChange, near = 1 }: PagerProps & {');
  cut('<Arrow {...pager} by={-1} />', '<Arrow page={page} pages={pages} onChange={onChange} by={-1} />', true);
  cut('<Arrow {...pager} by={1} />', '<Arrow page={page} pages={pages} onChange={onChange} by={1} />', true);
  cut('PageJump(pager: PagerProps)', 'PageJump({ page, pages, onChange }: PagerProps)');
  cut('const pager = { page, pages: Math.ceil(letters.length / PER), onChange: setPage };', 'const pages = Math.ceil(letters.length / PER);');
  for (const c of ['Pagination', 'PageJump', 'PageScrubber']) cut(`<${c} {...pager} />`, `<${c} page={page} pages={pages} onChange={setPage} />`);
  cut('pager.pages', 'pages', true); cut('pager.page', 'page', true); cut('pager.onChange', 'onChange', true);
  cut('defaultValue={page}', 'defaultValue={String(page)}');
};
