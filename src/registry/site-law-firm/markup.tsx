"use client";

import { Fragment, useId } from "react";
import { useKept } from "../_site/kept";

/** A contract in pieces: "" is kept, "-" is struck out, "+" is written in. */
const docs: Record<string, ["" | "-" | "+", string][]> = {
  "A lease": [
    [
      "-",
      "The Tenant shall not at any time during the Term hereby granted keep or suffer to be kept upon the Demised Premises any animal or bird whatsoever save with the prior written consent of the Landlord.",
    ],
    ["+", "You can have a pet if the landlord says yes in writing."],
    ["", " "],
    ["+", "They have to answer within 28 days, and they need a reason to say no."],
    ["", " The deposit is "],
    ["-", "a sum equivalent to one fifty-second part of the annual rent reserved multiplied by five"],
    ["+", "five weeks' rent"],
    ["", "."],
  ],
  "A job offer": [
    [
      "-",
      "The Employee covenants that for a period of twelve months following the Termination Date howsoever arising he shall not be engaged in any business in competition with the Company.",
    ],
    ["+", "For three months after you leave, please don't take our customers with you."],
    ["", " "],
    ["+", "You can work for whoever you like."],
    ["", " Your notice is "],
    ["-", "such period as the Company may in its absolute discretion determine"],
    ["+", "one month, for both of us"],
    ["", "."],
  ],
  "A will": [
    [
      "-",
      "I give devise and bequeath all my real and personal estate whatsoever and wheresoever situate not hereby otherwise disposed of unto my Trustees upon trust.",
    ],
    ["+", "Everything else goes to my sister, Joan."],
    ["", " "],
    ["-", "In the event that the said beneficiary shall predecease me"],
    ["+", "If she dies before me"],
    ["", ", it goes to her children in equal shares. "],
    ["+", "The piano goes to whoever still plays it."],
  ],
};
const notes: Record<string, [who: string, note: string][]> = {
  "A lease": [
    ["Marlowe", "A flat ban is usually more than they need. This says the same thing and gives you an answer."],
    ["Osei", "Nobody can do the fifty-second part in their head. I checked. It's five weeks."],
  ],
  "A job offer": [
    ["Osei", "Twelve months of not working is a long time. Three months and no poaching is fair to both sides."],
    ["Marlowe", "Notice should run both ways, or it's only a favour."],
  ],
  "A will": [
    ["Marlowe", "Say who, and say what happens if they've gone. That's most of a will."],
    ["Osei", "Kept the piano. It's the only line the family will ever quote."],
  ],
};

export function Markup() {
  const [name, setName] = useKept("doc", Object.keys(docs)[0]),
    [clean, setClean] = useKept("clean", false),
    group = useId();
  return (
    <div className="law-doc">
      <div>
        <div className="law-bar">
          <fieldset>
            <legend className="law-vh">Which contract</legend>
            {Object.keys(docs).map((d) => (
              <label key={d}>
                <input className="law-vh" type="radio" name={group} checked={d === name} onChange={() => setName(d)} />
                {d}
              </label>
            ))}
          </fieldset>
          <label className="law-sw">
            <input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} />
            Hide the changes
          </label>
        </div>
        <p className={clean ? "law-clause law-clean" : "law-clause"} aria-live="polite">
          {docs[name].map(([mark, text], i) =>
            mark === "-" ? (
              <Fragment key={i}>
                <del>{text}</del>{" "}
              </Fragment>
            ) : mark === "+" ? (
              <ins key={i}>{text}</ins>
            ) : (
              text
            ),
          )}
        </p>
      </div>
      <div className="law-margin">
        {notes[name].map(([who, note]) => (
          <p key={who}>
            <b>{who}</b>
            {note}
          </p>
        ))}
      </div>
    </div>
  );
}
