const P = ['today', 'min', 'max', 'unavailable', 'minNights', 'price', 'currency', 'locale', 'weekStart', 'flexible', 'text'];
module.exports = (cut, VUE, edit) => {
  cut('name, required, error, ...calendar }: CalendarProps & {', `name, required, error, ${P.join(', ')} }: CalendarProps & {`);
  cut('<RangeCalendar {...calendar} key={open}', `<RangeCalendar ${P.map((p) => `${p}={${p}}`).join(' ')} key={open}`);
  edit((t) => t.replace(/\bcalendar\.(text|locale|flexible)\b/g, '$1'));
  cut('min = today, max = toIso(toDay(min) + 365),', 'min: minDay, max: maxDay,'); cut('  const first = toDay(min), last', '  const min = minDay ?? today, max = maxDay ?? toIso(toDay(min) + 365);\n  const first = toDay(min), last');
  cut('value={whole ? "ok" : ""} onChange={() => {}}', 'data-hold value={whole ? "ok" : ""}');
};
