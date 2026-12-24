module.exports = (cut, VUE, edit) => {
  cut('const state = statuses.find', 'const mood = statuses.find'); cut('<small>{state.label}</small>', '<small>{mood.label}</small>');
  edit((t) => { const m = /const items = \[page\([\s\S]*?\n\];\n/.exec(t); t = t.replace(m[0], ''); return t.replace('export default function SidebarNavExample() {\n', () => 'export default function SidebarNavExample() {\n  ' + m[0].trim().replace(/\n/g, '\n  ') + '\n'); });
  const list = 'g.items.map((l) => ({ label: l.label, href: l.href, icon: <i aria-hidden="true">{l.icon}</i>, on: l.href === current, pick: go(l.href) }))';
  cut('options={' + list + '}', 'options={inside(g)}'); cut('  const body = (', '  const inside = (g: SidebarGroup) => ' + list + ';\n  const body = (');
};
