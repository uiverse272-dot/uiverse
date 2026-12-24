const away = (open) => `useEffect(() => (open ? away(root.current!, () => ${open}) : undefined), [open]);`;
module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/\/\*\* Closes when someone presses outside[\s\S]*?\n\}\n/, `/** Calls \`close\` when someone presses outside, or when the focus goes elsewhere. */
function away(root: HTMLElement, close: () => void) {
  const go = (e: Event) => { if (!root.contains(e.target as Node)) close(); };
  document.addEventListener("pointerdown", go);
  document.addEventListener("focusin", go);
  return () => { document.removeEventListener("pointerdown", go); document.removeEventListener("focusin", go); };
}
`));
  cut('useAway(root, Boolean(open), () => setOpen(null));', away('setOpen(null)'));
  cut('useAway(root, open, () => setOpen(false));', away('setOpen(false)'));
  cut('type ReactNode, type RefObject }', 'type ReactNode }');
  cut('g.items.map(option)', 'g.items.map((o) => option(o))', true);
  cut('value={picked.join()} onChange={() => {}}', 'data-hold value={picked.join()}');
};
