import type { CSSProperties, ReactNode } from "react";

const c = { r: "#e2392b", b: "#1f5bd8", y: "#ffc51f", g: "#178a52", p: "#ffb3c7" };
const slab = (w: number, h: number, fill: string) => <path d={`M${-w / 2} ${-h / 2}h${w}v${h}h${-w}z`} fill={fill} />;
const roof = (w: number, h: number, fill: string) => <path d={`M${-w / 2} ${h / 2}L0 ${-h / 2}L${w / 2} ${h / 2}z`} fill={fill} />;
const arch = (w: number, h: number, fill: string) => (
  <path d={`M${-w / 2} ${h / 2}v${-h}h${w}v${h}h${-w / 4}a${w / 4} ${w / 4} 0 0 0 ${-w / 2} 0z`} fill={fill} />
);
const dome = (w: number, fill: string) => <path d={`M${-w / 2} ${w / 4}a${w / 2} ${w / 2} 0 0 1 ${w} 0z`} fill={fill} />;

type Place = [x: number, y: number, turn?: number];
/** Fourteen blocks. Each is drawn around its own centre and has a place for every age. The floor is y = 592. */
const blocks: [shape: ReactNode, house: Place, castle: Place, tower: Place][] = [
  [slab(160, 80, c.b), [330, 552], [180, 552], [380, 552]],
  [slab(160, 80, c.b), [490, 552], [580, 552], [380, 472]],
  [slab(80, 80, c.r), [290, 472], [180, 472], [340, 392]],
  [slab(80, 80, c.g), [530, 472], [580, 472], [420, 392]],
  [arch(160, 80, c.y), [410, 472], [380, 552], [380, 312]],
  [roof(160, 90, c.r), [410, 347], [180, 347], [380, 67]],
  [roof(80, 70, c.b), [100, 517], [580, 237], [260, 397]],
  [slab(240, 40, c.p), [410, 412], [380, 492], [380, 252]],
  [slab(40, 160, c.g), [140, 572, 90], [580, 352], [260, 512]],
  [slab(40, 160, c.g), [30, 512], [40, 512], [500, 512]],
  [dome(160, c.y), [660, 552, 180], [380, 432], [380, 192]],
  [<circle key="ball" r="34" fill={c.r} />, [660, 478], [380, 358], [100, 170]],
  [slab(80, 40, c.p), [180, 532], [180, 412], [380, 132]],
  [roof(80, 70, c.g), [180, 477], [40, 397], [500, 397]],
];

export function Blocks({ age, label }: { age: number; label: string }) {
  return (
    <svg className="tallow-blocks" viewBox="0 0 760 600" role="img" aria-label={label}>
      {blocks.map(([shape, ...places], i) => {
        const [x, y, turn = 0] = places[age];
        return (
          <g key={i} className="tallow-k" style={{ "--i": i, transform: `translate(${x}px,${y}px) rotate(${turn}deg)` } as CSSProperties}>
            {shape}
          </g>
        );
      })}
    </svg>
  );
}
