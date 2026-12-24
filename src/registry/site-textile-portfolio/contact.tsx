"use client";

import { useState } from "react";

const mail = "hello@inesbakker.example";

export function Contact() {
  const [said, setSaid] = useState("Click to copy");
  const copy = () =>
    navigator.clipboard.writeText(mail).then(
      () => setSaid("Copied. Talk soon."),
      () => setSaid("Your browser won't let me copy, so select it by hand."),
    );
  return (
    <section>
      <div className="cloth-pg">
        <h1>Bring me something plain</h1>
        <button type="button" className="cloth-mail" onClick={copy}>
          {mail}
        </button>
        <p role="status">{said}</p>
        <div className="cloth-two">
          <div>
            <h2>Commissions</h2>
            <p>I take on six a year. Tell me who will wear it, sit on it or walk past it, and when you need it.</p>
          </div>
          <div>
            <h2>Licensing</h2>
            <p>
              All five cloths on this site can be licensed by the metre. Swatches are free, I only ask that you send a photo of what you
              made.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
