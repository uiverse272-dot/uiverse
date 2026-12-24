"use client";

import { useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";

/** How many days each kind of letter gives you. Sample numbers: check your own. */
const letters = [
  { name: "A claim from a court", days: 14 },
  { name: "A notice to leave my home", days: 7 },
  { name: "An offer from my employer", days: 10 },
  { name: "A bill I don't agree with", days: 30 },
];

export function Contact() {
  const [words, setWords] = useKept("words", ""),
    [thanks, setThanks] = useState("");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = new FormData(e.currentTarget);
    /* send `message` to your own address here */
    setThanks(`Thank you, ${message.get("name")}. One of us will ring or write back by the end of tomorrow.`);
  };
  return (
    <section>
      <div className="law-w law-pg">
        <h1>Tell us what happened</h1>
        <p className="law-lead">The first twenty minutes are free, and often that&apos;s all it takes.</p>
        <div className="law-talk">
          <form className="law-sheet" onSubmit={send}>
            <h2>Write to us</h2>
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Phone or email
              <input name="contact" required />
            </label>
            <label>
              What happened, in your own words
              <textarea name="words" rows={5} required value={words} onChange={(e) => setWords(e.target.value)} />
            </label>
            <button className="law-btn">Send it</button>
            <p role="status" style={{ marginTop: 16 }}>
              {thanks}
            </p>
          </form>
          <Deadline />
        </div>
      </div>
    </section>
  );
}

/** Which day a letter needs an answer by. When that's a weekend it says the Friday before, to be safe. */
function Deadline() {
  const today = useToday(),
    [days, setDays] = useState(letters[0].days),
    [picked, setPicked] = useState<string>();
  const came = picked ?? today?.toLocaleDateString("en-CA") ?? "";
  const answer = () => {
    if (!today) return "";
    if (!came) return "Pick the day it arrived.";
    const by = new Date(`${came}T00:00`);
    by.setDate(by.getDate() + days);
    while (by.getDay() % 6 === 0) by.setDate(by.getDate() - 1);
    const left = Math.round((+by - +today) / 864e5);
    if (left < 0) return "That date has passed. Ring us today, there may still be a way.";
    return `Answer by ${by.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}. ${left === 0 ? "That's today." : left === 1 ? "That's tomorrow." : `You have ${left} days.`}`;
  };
  return (
    <form className="law-sheet" onSubmit={(e) => e.preventDefault()}>
      <h2>Got a letter?</h2>
      <p style={{ marginTop: 12 }}>Most letters give you a time to answer. Tell us which kind it is and when it came.</p>
      <label>
        What kind
        <select value={days} onChange={(e) => setDays(+e.target.value)}>
          {letters.map((l) => (
            <option key={l.name} value={l.days}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        The day it arrived
        <input type="date" value={came} onChange={(e) => setPicked(e.target.value)} />
      </label>
      <p className="law-by" role="status">
        {answer()}
      </p>
      <small>
        This is a sample calculator. Real time limits depend on where you live and what the letter says, so check yours with a solicitor.
      </small>
    </form>
  );
}
