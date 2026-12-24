"use client";

import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { cases, pounds, whos } from "./data";
import { Markup } from "./markup";

export function Home() {
  const [at, setAt] = useKept("case", 0),
    [, setWords] = useKept("words", ""),
    found = cases[at];
  return (
    <section>
      <div className="law-w law-top">
        <h1>
          <del>Without prejudice to the foregoing,</del> <ins>Hello.</ins>
        </h1>
        <p className="law-lead">
          We&apos;re solicitors who write so you can read it. Here&apos;s what we do to a contract before you sign.
        </p>
        <Markup />
      </div>
      <div className="law-fill">
        <div className="law-w">
          <h2 className="law-vh">Where do you stand?</h2>
          <p className="law-say">
            I&apos;m{" "}
            <select aria-label="Who you are" value={found.who} onChange={(e) => setAt(cases.findIndex((c) => c.who === e.target.value))}>
              {whos.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>{" "}
            and{" "}
            <select
              aria-label="What happened"
              value={found.what}
              onChange={(e) => setAt(cases.findIndex((c) => c.who === found.who && c.what === e.target.value))}>
              {cases
                .filter((c) => c.who === found.who)
                .map((c) => (
                  <option key={c.what}>{c.what}</option>
                ))}
            </select>
          </p>
          <div className="law-stand" aria-live="polite">
            <div>
              <h3>Where you stand</h3>
              <p>{found.stand}</p>
              {/* the message on the next page starts with what this is about */}
              <SiteLink className="law-btn" to="contact" onClick={() => setWords((words) => words || `${found.name}. `)}>
                Talk to us about it
              </SiteLink>
            </div>
            <div>
              <b>{found.time}</b>
              <p>is how long it usually takes</p>
            </div>
            <div>
              <b>{pounds(found.price)}</b>
              <p>is the whole price, agreed before we start</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
