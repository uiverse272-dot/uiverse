export let count = 0;

/**
 * Bends whatever is behind an element, the way thick glass does at its rim. It draws a map of how far
 * to look aside for the element's own shape, and an SVG filter reads that map as a backdrop.
 * Returns a function that takes it off again.
 */
export function glass(el: HTMLElement, { rim = 18, pull = 40, blur = 1 } = {}) {
  const id = `uv-glass-${++count}`;
  /* others accept a url() backdrop but draw nothing, so CSS.supports can't tell */
  if (!/Chrome\//.test(navigator.userAgent)) return () => {};
  const holder = document.body.appendChild(document.createElement("div"));
  const size = new ResizeObserver(() => {
    const w = el.offsetWidth,
      h = el.offsetHeight;
    if (!w || !h) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h }),
      g = canvas.getContext("2d")!;
    const map = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const px = x + 0.5 - w / 2,
          py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - w / 2 + r,
          qy = Math.abs(py) - h / 2 + r;
        const ax = Math.max(qx, 0),
          ay = Math.max(qy, 0),
          out = Math.hypot(ax, ay);
        const deep = r - out - Math.min(Math.max(qx, qy), 0); /* distance in from the edge */
        const nx = out ? ax / out : +(qx > qy),
          ny = out ? ay / out : +(qy >= qx);
        const bend = Math.max(0, 1 - deep / rim) ** 2;
        map.data.set([128 - Math.sign(px) * nx * bend * 127, 128 - Math.sign(py) * ny * bend * 127, 128, 255], i);
      }
    g.putImageData(map, 0, 0);
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${canvas.toDataURL()}" width="${w}" height="${h}" result="m"/><feDisplacementMap in="b" in2="m" scale="${pull}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    el.style.backdropFilter = `url(#${id})`;
  });
  size.observe(el);
  return () => {
    size.disconnect();
    holder.remove();
    el.style.backdropFilter = "";
  };
}
