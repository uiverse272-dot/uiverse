"use client";

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { tile, works, type Work as Cloth } from "./data";

export function Work({ item }: { item?: string }) {
  const at = Math.max(
      0,
      works.findIndex((w) => w.id === item),
    ),
    work = works[at],
    next = works[(at + 1) % works.length];
  const [way, setWay] = useState(0),
    [size, setSize] = useState(work.size * 1.2),
    [, setLast] = useKept("last", works[0].id),
    group = useId();
  useEffect(() => setLast(work.id), [setLast, work.id]);
  return (
    <section style={{ "--img": tile(work, way), "--wall": work.ways[way][2] } as CSSProperties}>
      <div className="cloth-cloth" style={{ "--s": `${size}px`, viewTransitionName: "cloth" } as CSSProperties}>
        <h1>{work.name}</h1>
      </div>
      <div className="cloth-bar">
        <fieldset className="cloth-ways">
          <legend className="cloth-vh">Colourway</legend>
          {work.ways.map(([a, b], i) => (
            <label key={i} style={{ "--x": a, "--y": b } as CSSProperties}>
              <input
                className="cloth-vh"
                type="radio"
                name={group}
                aria-label={`Colourway ${i + 1}`}
                checked={i === way}
                onChange={() => setWay(i)}
              />
            </label>
          ))}
        </fieldset>
        <label className="cloth-sz">
          Repeat
          <input type="range" min="60" max="420" value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
        <span>{`${Math.round(size / 5)} cm repeat`}</span>
      </div>
      <div className="cloth-tale">
        <div>
          <h2 style={{ marginBottom: 24 }}>{work.job}</h2>
          {work.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <dl>
          <div>
            <dt>Cloth</dt>
            <dd>{work.cloth}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{work.year}</dd>
          </div>
          <div>
            <dt>Made in</dt>
            <dd>{work.town}</dd>
          </div>
          <div>
            <dt>Colours</dt>
            <dd>Three, and never more</dd>
          </div>
        </dl>
      </div>
      <div className="cloth-worn">
        {(work.made === "Coat" ? [Coat, Chair] : [Chair, Coat]).map((Thing, i) => (
          <Thing key={i} work={work} way={way} scale={i ? 1.5 : 0.72} />
        ))}
      </div>
      <SiteLink className="cloth-next" to={`work/${next.id}`} style={{ "--img": tile(next) } as CSSProperties}>
        <span>{`Next, ${next.name}`}</span>
      </SiteLink>
    </section>
  );
}

type Worn = { work: Cloth; way: number; scale: number };

/** Something cut from the cloth: `children` gets the fill to use. */
function Made({ work, way, scale, children }: Worn & { children: (cloth: string) => ReactNode }) {
  const id = useId();
  return (
    <svg viewBox="0 0 500 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern
          id={id}
          width="120"
          height="120"
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale})`}
          dangerouslySetInnerHTML={{ __html: work.draw(...work.ways[way]) }}
        />
      </defs>
      {children(`url(#${id})`)}
    </svg>
  );
}

const Coat = (worn: Worn) => (
  <Made {...worn}>
    {(cloth) => (
      <>
        <path d="M250 60l70 24 96 190-58 34-28-50 26 262H144l26-262-28 50-58-34L180 84z" fill={cloth} />
        <path d="M250 60l70 24-70 100-70-100z" fill="#0003" />
        <path d="M250 184v336" stroke="#0006" strokeWidth="4" />
        <g fill="#f3f1ec">
          <circle cx="264" cy="240" r="7" />
          <circle cx="264" cy="310" r="7" />
          <circle cx="264" cy="380" r="7" />
        </g>
      </>
    )}
  </Made>
);

const Chair = (worn: Worn) => (
  <Made {...worn}>
    {(cloth) => (
      <>
        <path d="M130 480l-20 70M370 480l20 70" stroke="#161412" strokeWidth="14" />
        <path d="M130 90q120-40 240 0l14 260H116z" fill={cloth} />
        <path d="M96 340h308q24 0 24 30v80q0 34-34 34H106q-34 0-34-34v-80q0-30 24-30z" fill={cloth} />
        <path d="M96 340h308q24 0 24 30H72q0-30 24-30z" fill="#0003" />
      </>
    )}
  </Made>
);
