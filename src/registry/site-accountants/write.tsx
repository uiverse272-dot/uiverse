"use client";

import { useState, type FormEvent } from "react";

export function Write() {
  const [thanks, setThanks] = useState("");
  const post = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const letter = new FormData(e.currentTarget);
    /* send `letter` to your own address here */
    setThanks(`Thank you ${letter.get("name")}. We'll write back by Thursday, probably about ${letter.get("trade")}.`);
  };
  return (
    <section>
      <h1>Dear Plain Sums,</h1>
      <form className="sums-ask" onSubmit={post}>
        <label>
          My name is
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          and I make
          <input name="trade" required />
        </label>
        <label>
          Reach me at
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          I&apos;m stuck on
          <textarea name="question" />
        </label>
        <button className="sums-go" style={{ marginTop: 27 }}>
          Post it
        </button>
        <p role="status">{thanks}</p>
      </form>
    </section>
  );
}
