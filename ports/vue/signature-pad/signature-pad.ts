export type Point = [x: number, y: number, halfWidth: number];

export const W = 560,
  H = 196;

export const f = (n: number) => Number(n.toFixed(1));

/* one stroke as a filled outline: each point pushes the edge out by its own half-width */
export function outline(p: Point[]) {
  if (p.length < 2) return `M${f(p[0][0] - 2)} ${f(p[0][1])}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z`;
  const left: number[][] = [],
    right: number[][] = [];
  p.forEach(([x, y, w], i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    const r = (w * (i === 0 || i === p.length - 1 ? 0.3 : 1)) / (Math.hypot(dx, dy) || 1);
    left.push([x - dy * r, y + dx * r]);
    right.unshift([x + dy * r, y - dx * r]);
  });
  const curve = (q: number[][]) =>
    q
      .slice(1)
      .map((c, i) => `Q${f(q[i][0])} ${f(q[i][1])} ${f((q[i][0] + c[0]) / 2)} ${f((q[i][1] + c[1]) / 2)}`)
      .join("");
  return `M${f(left[0][0])} ${f(left[0][1])}${curve(left)}L${f(right[0][0])} ${f(right[0][1])}${curve(right)}Z`;
}

export function toSvg(strokes: Point[][], typed: string, ink: string) {
  if (typed)
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 90"><text x="6" y="60" fill="${ink}" font-family="Snell Roundhand,Segoe Script,cursive" font-style="italic" font-size="46">${typed.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`;
  if (!strokes.length) return null;
  const xs = strokes.flat().map((p) => p[0]),
    ys = strokes.flat().map((p) => p[1]),
    x = Math.min(...xs) - 6,
    y = Math.min(...ys) - 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, Math.max(...xs) - x + 6, Math.max(...ys) - y + 6].map(f).join(" ")}"><path fill="${ink}" d="${strokes.map(outline).join("")}"/></svg>`;
}

export const defaultInks = [
  { name: "Blue", color: "#1c2f6b" },
  { name: "Black", color: "#17171a" },
  { name: "Burgundy", color: "#5b1f33" },
];
