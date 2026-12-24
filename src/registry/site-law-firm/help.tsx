"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { cases, pounds, whos } from "./data";

/** Short names for `whos`, after "Everything". */
const short = ["Everything", "Home", "Work", "Business", "Family"];

export function Help() {
  const [show, setShow] = useKept("show", 0),
    id = useId();
  return (
    <section>
      <div className="law-w law-pg">
        <h1>Things that go wrong</h1>
        <p className="law-lead">Find the one that sounds like yours. If it isn&apos;t here, we&apos;ll tell you who does it well.</p>
        <fieldset className="law-ask">
          <legend className="law-vh">Show</legend>
          {short.map((s, i) => (
            <label key={s}>
              <input className="law-vh" type="radio" name={id} checked={i === show} onChange={() => setShow(i)} />
              {s}
            </label>
          ))}
        </fieldset>
        <div className="law-cases">
          {cases
            .filter((c) => !show || c.who === whos[show - 1])
            .map((c) => (
              /* one name, so opening one closes the last */
              <details key={c.name} name={`${id}-case`}>
                <summary>{c.name}</summary>
                <div className="law-in">
                  <p>{c.stand}</p>
                  <dl>
                    <div>
                      <dt>How long</dt>
                      <dd>{c.time}</dd>
                    </div>
                    <div>
                      <dt>Price</dt>
                      <dd>{pounds(c.price)}</dd>
                    </div>
                  </dl>
                </div>
              </details>
            ))}
        </div>
      </div>
    </section>
  );
}
