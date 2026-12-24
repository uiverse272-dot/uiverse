import { SiteLink } from "../_site/router";

const ledger = [
  { when: "24 Jan", what: "Phoned a baker about flour receipts", sum: "free" },
  { when: "31 Jan", what: "Sent 212 returns, none late", sum: "212" },
  { when: "6 Mar", what: "Found a joiner's forgotten van", sum: "+ 3,140.00" },
  { when: "18 Apr", what: 'Said "you don\'t need us for that"', sum: "11 times" },
];

export function Home() {
  return (
    <section>
      <div className="sums-r">
        <span className="sums-n">1</span>
        <h1>We count it. You get on with it.</h1>
      </div>
      <p className="sums-lead">
        Accountants for people who make things: bakers, plumbers, painters, a man who tunes organs. No jargon, no surprise bills.
      </p>
      <SiteLink className="sums-go" to="fees">
        Work out your fee
      </SiteLink>
      <ul className="sums-led">
        {ledger.map((l) => (
          <li key={l.when}>
            <span className="sums-n">{l.when}</span>
            <span>{l.what}</span>
            <span>{l.sum}</span>
          </li>
        ))}
        <li className="sums-tot">
          <span>Clients who left last year</span>
          <span>2</span>
        </li>
      </ul>
      <div className="sums-cols">
        <div className="sums-r">
          <span className="sums-n">2</span>
          <h2>You send a photo</h2>
          <p>Receipts, a shoebox, the back of an envelope. We&apos;ve read worse handwriting than yours. We&apos;ve read our own.</p>
        </div>
        <div>
          <h2>We send one page</h2>
          <p>What came in, what went out, what to put aside. If it needs a second page we&apos;ve explained it badly.</p>
        </div>
      </div>
    </section>
  );
}
