module.exports = (cut, VUE, edit) => { cut('renderItem={(g, { picked }) => {', 'renderItem={(g, { picked }: Filters) => {');
  cut("const picked = value.picked[f.key] ?? [], counts = new Map<string, number>();\n        for (const item of items) if (passes(item, value, rules, f.key)) for (const v of new Set(valuesOf(f, item))) counts.set(v, (counts.get(v) ?? 0) + 1);\n", "const picked = value.picked[f.key] ?? [], counts = tally(items, value, rules, f);\n");
  cut('function Rail<T>(', `/* how many items each value would leave, with this group's own choices set aside */
function tally<T>(items: T[], value: Filters, rules: Rules<T>, f: Facet<T>) {
  const counts = new Map<string, number>();
  for (const item of items) if (passes(item, value, rules, f.key)) for (const v of new Set(valuesOf(f, item))) counts.set(v, (counts.get(v) ?? 0) + 1);
  return counts;
}

function Rail<T>(`);
  cut('  const rail = <Rail items={items} rules={rules} value={value} onChange={onChange} text={t} />;\n', ''); cut('{rail}', '<Rail items={items} rules={rules} value={value} onChange={onChange} text={t} />', true);
  cut('step={step} value={low}', 'step={step} data-hold value={low}'); cut('step={step} value={high}', 'step={step} data-hold value={high}');
};
