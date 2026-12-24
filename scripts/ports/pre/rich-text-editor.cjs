module.exports = (cut) => { cut('Math.max(0, all.findLastIndex((h) => h.getBoundingClientRect().top <= top))', 'Math.max(0, all.filter((h) => h.getBoundingClientRect().top <= top).length - 1)'); cut('{ ...slash, i', '{ ...slash!, i', true); cut('{ ...link, bad: true }', '{ ...link!, bad: true }');
  cut('style={{ height }}', 'style={{ height: typeof height === "number" ? `${height}px` : height }}');
};
