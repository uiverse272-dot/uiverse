// bang.cjs vue|svelte : where strict types cannot see what the markup already checked, say so with `!`
const fs = require('fs'), fw = process.argv[2], hits = {};
for (const l of fs.readFileSync(`${__dirname}/tsc-${fw}.txt`, 'utf8').split('\n')) {
  const m = fw === 'vue' ? /^src\/pieces\/(.+?)\((\d+),(\d+)\): error TS\d+: (.*)/.exec(l) : /ERROR "src\/pieces\/(.+?)" (\d+):(\d+) "(.*)/.exec(l); if (!m) continue;
  const [, f, li, co, msg] = m; let x;
  if ((x = /^'(.+?)' is possibly '/.exec(msg))) (hits[f] ??= []).push([+li, +co, x[1]]);
  else if ((x = /^(?:Argument of type|Type) '(.+) \| (?:null|undefined)' is not assignable to (?:parameter of )?type '(.+?)( \| (?:null|undefined))?'/.exec(msg)) && /^Argument/.test(msg)) (hits[f] ??= []).push([+li, +co, null]);
}
let n = 0; const miss = [];
for (const [f, hs] of Object.entries(hits)) {
  const p = `${__dirname}/out/${fw}/${f}`; if (!fs.existsSync(p)) continue; const L = fs.readFileSync(p, 'utf8').split('\n');
  for (let [li, co, name] of hs.sort((a, b) => b[0] - a[0] || b[1] - a[1])) {
    const s = L[li - 1]; let at, end;
    if (name && !s.includes(name) && name.endsWith('.value') && s.includes(name.slice(0, -6))) name = name.slice(0, -6);
    if (name) { at = s.indexOf(name, Math.max(0, co - 1)); if (at < 0) at = s.lastIndexOf(name); if (at < 0) { miss.push(`${f}:${li} ${name}`); continue; } end = at + name.length; }
    else { const m = /^[\w.$]+(\([\w.$, ]*\))?/.exec(s.slice(co - 1)); if (!m || !/[,)]/.test(s[co - 1 + m[0].length] ?? '')) { miss.push(`${f}:${li}:${co} ${s.slice(co - 1, co + 40)}`); continue; } end = co - 1 + m[0].length; }
    if (s[end] === '!' && s[end + 1] !== '=') continue; if (s[end] === '?') { miss.push(`${f}:${li} already ?. ${name}`); continue; }
    L[li - 1] = s.slice(0, end) + '!' + s.slice(end); n++;
  }
  fs.writeFileSync(p, L.join('\n')); fs.copyFileSync(p, `${__dirname}/${fw}-app/src/pieces/${f}`);
}
console.log(fw, 'marked', n, miss.join('\n  '));
