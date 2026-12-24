"use client";

import { useRef, useState, type CSSProperties } from "react";
import { SiteLink } from "../_site/router";
import { useBasket } from "./basket-store";
import { money } from "./data";
import { Packet } from "./packet";

/** Postage, free from FREE pounds up. */
const POST = 2.5,
  FREE = 15;

export function BasketPage() {
  const { lines, sum, add, empty } = useBasket(),
    [ordered, setOrdered] = useState(false),
    heading = useRef<HTMLHeadingElement>(null);
  const post = sum >= FREE ? 0 : POST;
  const less = (id: string, many: number) => {
    add(id, -1);
    /* the row is about to go, and its button with it */
    if (many === 1) heading.current?.focus();
  };
  const order = () => {
    /* go to your own checkout here */
    setOrdered(true);
    empty();
    heading.current?.focus();
  };
  return (
    <section>
      <div className="seed-w seed-pg">
        <h1 ref={heading} tabIndex={-1}>
          Your basket
        </h1>
        {lines.length ? (
          <div className="seed-cart">
            <ul>
              {lines.map(({ seed, many }) => (
                <li key={seed.id}>
                  <Packet seed={seed} />
                  <h3>
                    <SiteLink to={`seed/${seed.id}`}>{seed.name}</SiteLink>
                  </h3>
                  <div className="seed-qty">
                    <button type="button" aria-label={`One less ${seed.name}`} onClick={() => less(seed.id, many)}>
                      −
                    </button>
                    <output>{many}</output>
                    <button type="button" aria-label={`One more ${seed.name}`} onClick={() => add(seed.id)}>
                      +
                    </button>
                  </div>
                  <b>{money(many * seed.price)}</b>
                </li>
              ))}
            </ul>
            <div className="seed-sum">
              <p style={{ display: "block" }}>{post ? `${money(FREE - sum)} more and the postage is on us.` : "The postage is on us."}</p>
              <div className="seed-meter">
                <i style={{ "--p": Math.min(100, (sum / FREE) * 100) } as CSSProperties} />
              </div>
              <p>
                <span>Seeds</span>
                <span>{money(sum)}</span>
              </p>
              <p>
                <span>Postage</span>
                <span>{post ? money(post) : "Free"}</span>
              </p>
              <p className="seed-t">
                <span>Total</span>
                <span>{money(sum + post)}</span>
              </p>
              <button type="button" className="seed-btn" onClick={order}>
                Place the order
              </button>
            </div>
          </div>
        ) : ordered ? (
          <>
            <p role="status" style={{ fontSize: 24, margin: "22px 0", maxWidth: "36ch" }}>
              Thank you. Your packets leave the barn on Monday. This is a demo, so nothing was charged.
            </p>
            <SiteLink className="seed-btn" to="shop">
              Keep looking
            </SiteLink>
          </>
        ) : (
          <>
            <p style={{ fontSize: 21, margin: "22px 0" }}>Nothing in here yet. A radish is a good first step.</p>
            <SiteLink className="seed-btn" to="seed/radish-in-a-hurry">
              Meet the radish
            </SiteLink>
          </>
        )}
      </div>
    </section>
  );
}
