const fees = [
  {
    name: "Read my contract",
    get: "A marked-up copy like the one on our front page, and a call to go through it.",
    not: "Arguing with the other side.",
    price: "£120",
  },
  { name: "Write one letter", get: "The letter, on our paper, and one reply if they answer.", not: "Court forms.", price: "£180" },
  { name: "A will", get: "The meeting, the draft, two rounds of changes, the signing.", not: "Trusts and houses abroad.", price: "£240" },
  { name: "A will for two", get: "The same, together, with tea.", not: "Trusts and houses abroad.", price: "£380" },
  {
    name: "Leaving a job",
    get: "We read the offer, ask for a better one, and sign it off.",
    not: "A tribunal, if it goes that far.",
    price: "£350",
  },
  {
    name: "A business contract",
    get: "Two pages you can use again and again.",
    not: "Rules for special trades, such as food or loans.",
    price: "£480",
  },
];

export function Fees() {
  return (
    <section>
      <div className="law-w law-pg">
        <h1>One price, agreed first</h1>
        <p className="law-lead">We don&apos;t count minutes, so you can ring us with the small question.</p>
        <table className="law-fees">
          <caption className="law-vh">Fixed fees</caption>
          <thead>
            <tr>
              <th scope="col">For</th>
              <th scope="col">You get</th>
              <th scope="col">Not included</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {fees.map((f) => (
              <tr key={f.name}>
                <th scope="row">{f.name}</th>
                <td>{f.get}</td>
                <td data-l="Not included:">{f.not}</td>
                <td className="law-p">{f.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="law-lead" style={{ fontSize: 19 }}>
          If your case turns out bigger than we thought, we stop and tell you before it costs more. You decide what happens next.
        </p>
      </div>
    </section>
  );
}
