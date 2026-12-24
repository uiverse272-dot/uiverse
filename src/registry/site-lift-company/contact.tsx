"use client";

import { useState, type FormEvent } from "react";

export function Contact() {
  const [thanks, setThanks] = useState("");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const note = new FormData(e.currentTarget);
    /* send `note` to your own address here */
    setThanks(`Thank you, ${note.get("name")}. Your note is on its way to floor 4.`);
    e.currentTarget.reset();
  };
  return (
    <section>
      <div className="lift-head">
        <h1>Which floor can we help with?</h1>
        <p className="lift-lead">Tell us about the building. A person who has stood in a shaft will write back within two days.</p>
      </div>
      <div className="lift-ask">
        <form onSubmit={send}>
          <label>
            Your name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            What do you need?
            <select name="need">
              <option>A new lift</option>
              <option>Repairs for an old one</option>
              <option>A yearly service plan</option>
            </select>
          </label>
          <label>
            Floors in the building
            <input name="floors" type="number" min="2" max="60" defaultValue="6" />
          </label>
          <button className="lift-go">Send it up</button>
          <p role="status">{thanks}</p>
        </form>
        <div>
          <p className="lift-sos">
            Someone stuck in a lift?<b>0800 555 0131</b>Answered day and night, in six languages.
          </p>
          <address>
            <h3>Tallinn, head office</h3>14 Pulley Lane, floor 4
          </address>
          <address>
            <h3>Rotterdam</h3>Wharf 9, the tall one
          </address>
          <address>
            <h3>Alexandria</h3>22 Corniche Court, floor 11
          </address>
        </div>
      </div>
    </section>
  );
}
