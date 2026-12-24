import { useId, type ReactNode } from "react";
import { ar } from "./data";
import { plans, type Door, type RoomKind } from "./plans";

/** Pixels to a unit of the grid. */
const U = 30,
  INK = "#12304a";

const Box = ({ x, y, w, h, fill = "#fff", r = 5 }: { x: number; y: number; w: number; h: number; fill?: string; r?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={INK} strokeWidth="2.4" />
);
const Disc = ({ x, y, r, fill = "#fff" }: { x: number; y: number; r: number; fill?: string }) => (
  <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth="2.4" />
);
const Plant = ({ x, y, r = 15 }: { x: number; y: number; r?: number }) =>
  Array.from({ length: 7 }, (_, i) => {
    const lx = +(x + Math.cos(i * 0.9) * r * 0.55).toFixed(2),
      ly = +(y + Math.sin(i * 0.9) * r * 0.55).toFixed(2);
    return (
      <ellipse
        key={i}
        cx={lx}
        cy={ly}
        rx={r * 0.6}
        ry={+(r * 0.28).toFixed(2)}
        transform={`rotate(${i * 51.5} ${lx} ${ly})`}
        fill="#3f8f5b"
      />
    );
  });

/** Furniture is placed from its room's own corner, so it follows when a room changes size. */
const furniture: Record<RoomKind, (w: number, h: number) => ReactNode> = {
  live: (w, h) => (
    <>
      <Box x={w - 200} y={14} w={150} h={46} r={10} />
      <Box x={w - 200} y={14} w={150} h={16} fill="#ffe9b0" r={8} />
      <Box x={w - 164} y={82} w={78} h={42} fill="#f3e3c3" r={21} />
      <Box x={34} y={h - 78} w={92} h={46} r={6} />
      {[50, 80, 110].map((x) => (
        <g key={x}>
          <Disc x={x} y={h - 92} r={9} fill="#ffe9b0" />
          <Disc x={x} y={h - 18} r={9} fill="#ffe9b0" />
        </g>
      ))}
      <Plant x={w - 26} y={34} />
    </>
  ),
  bed: (w) => (
    <>
      <Box x={w - 142} y={14} w={112} h={128} r={8} />
      <Box x={w - 134} y={22} w={45} h={28} fill="#eaf7f8" r={8} />
      <Box x={w - 83} y={22} w={45} h={28} fill="#eaf7f8" r={8} />
      <Box x={w - 142} y={66} w={112} h={76} fill="#4fb0bb" r={8} />
      <Box x={w - 182} y={18} w={30} h={30} />
    </>
  ),
  small: (w) => (
    <>
      <Box x={w - 86} y={14} w={66} h={108} r={8} />
      <Box x={w - 78} y={20} w={50} h={24} fill="#ffe5dc" r={8} />
      <Box x={w - 86} y={58} w={66} h={64} fill="#e9684a" r={8} />
      {w > 210 ? <Box x={w - 184} y={14} w={78} h={30} /> : null}
    </>
  ),
  cook: (w, h) => (
    <>
      <Box x={8} y={14} w={36} h={h - 28} r={4} />
      <Box x={14} y={30} w={24} h={34} fill="#cfe0ee" r={6} />
      <Disc x={26} y={h - 74} r={8} fill="#cfd8dd" />
      <Disc x={26} y={h - 48} r={8} fill="#cfd8dd" />
      <Disc x={w - 62} y={h - 60} r={32} fill="#f3e3c3" />
    </>
  ),
  bath: (w, h) => (
    <>
      <Box x={12} y={h - 54} w={Math.min(w - 24, 116)} h={42} r={20} />
      <Box x={18} y={h - 48} w={Math.min(w - 36, 104)} h={30} fill="#96d6dc" r={15} />
      <Box x={w - 44} y={18} w={30} h={24} r={9} />
    </>
  ),
  hall: () => null,
  out: (w, h) => (
    <>
      <Plant x={24} y={h - 24} r={18} />
      <Plant x={w - 24} y={h - 24} r={18} />
      {h > 100 ? <Disc x={w / 2} y={h - 46} r={20} /> : null}
    </>
  ),
};

/** Where a room's name goes, clear of its furniture. */
const middle: Record<RoomKind, (w: number, h: number) => [x: number, y: number]> = {
  live: (w, h) => [w / 2 - 14, h / 2 + 24],
  bed: (w, h) => [w / 2 - (w > 250 ? 60 : 0), h - 48],
  small: (w, h) => [Math.max(w / 2 - 40, 62), h - 34],
  cook: (w, h) => [w / 2 + 18, h > 200 ? 90 : 46],
  bath: (w) => [w / 2 - 8, 62],
  hall: (w, h) => [w / 2, h / 2 + 6],
  out: (w, h) => [w / 2, h > 100 ? 40 : h / 2 - 4],
};

/** A flat drawn from its rooms. `live` lets you point at a room to see it alone. */
export function FloorPlan({ beds, live }: { beds: number; live?: boolean }) {
  const plan = plans[beds],
    deck = useId();
  const floor: Record<RoomKind, string> = {
    live: "var(--sun)",
    bed: "var(--aqua)",
    small: "var(--coral)",
    cook: "var(--mint)",
    bath: "#cfe0ee",
    hall: "#f6f1e4",
    out: `url(#${deck})`,
  };
  const gap = ([x, y, length, way]: Door) => (
    <path key={`${x} ${y}`} d={`M${x * U} ${y * U}${way}${length * U}`} stroke="#fff" strokeWidth="10" />
  );
  return (
    <svg
      className={live ? "shurfa-plan shurfa-live" : "shurfa-plan"}
      viewBox={`-6 -6 ${plan.w * U + 12} ${plan.h * U + 12}`}
      role="img"
      aria-label={`مخطط الشقة: ${plan.rooms.map(([name]) => name).join("، ")}`}>
      <defs>
        <pattern id={deck} width="15" height="15" patternUnits="userSpaceOnUse">
          <path d="M0 0h15v15H0z" fill="#f3e3c3" />
          <path d="M0 0h15" stroke="#d9c08c" strokeWidth="2.5" />
        </pattern>
      </defs>
      {plan.rooms.map(([name, kind, x, y, w, h]) => {
        const [tx, ty] = middle[kind](w * U, h * U);
        return (
          <g key={name} className="shurfa-room" transform={`translate(${x * U} ${y * U})`}>
            <rect width={w * U} height={h * U} fill={floor[kind]} stroke={INK} strokeWidth={kind === "out" ? 4 : 8} />
            {furniture[kind](w * U, h * U)}
            <text x={tx} y={ty}>
              {name}
            </text>
            {kind === "hall" ? null : <text className="shurfa-m" x={tx} y={ty + 23}>{`${ar((w * h) / 4)} م²`}</text>}
          </g>
        );
      })}
      {plan.doors.map(gap)}
      {gap(plan.into)}
    </svg>
  );
}
