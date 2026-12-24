module.exports = (cut) => { cut('used = all.findLastIndex((r) => r.some((k) => cells[k])) + 1;', 'used = Math.max(0, ...all.map((r, i) => (r.some((k) => cells[k]) ? i + 1 : 0)));'); };
