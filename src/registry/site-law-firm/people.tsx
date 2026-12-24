const people = [
  {
    name: "Ruth Marlowe",
    about: "Homes and landlords. Spent nine years writing leases for the other side, so she knows where they hide things.",
    signature:
      "M22 96C40 30 58 20 52 74c-2 22 8 8 20-24s14-26 12 6 6 34 22 8c8-14 16-10 10 4s8 16 18 0 4-20-2-8 0 22 14 12 18-52 12-68-14 20-8 52 20 26 32 6 22-20 14-4 6 18 18 4 14-22 24-14-14 28-2 20 26-34 40-30M36 112q120-20 250-6",
  },
  {
    name: "Daniel Osei",
    about: "Work and small businesses. Reads the footnotes for fun. Will ask about your dog before he asks about your case.",
    signature:
      "M60 34C24 40 14 92 44 98s56-44 30-64-34 12-10 18 60-6 78-2c-22 0-30 22-18 24s20-14 12-20 4 26 26 18 18-28 6-22-14 24 4 24 26-18 32-26-6 26 4 24 20-16 30-26c40-8 60-4 74-14M30 118q70-14 140-8",
  },
  {
    name: "Ines Barreto",
    about: "Families and wills. Calm on the phone at eight in the morning, which is when people ring about these things.",
    signature:
      "M40 26q-8 40-14 74M24 40q30-22 42-8t-28 26q40-6 34 20t-48 20M96 78q14-26 22-18t-14 26 24 4 22-20-4 24 6 20 16-28 24-22-16 26-4 24 22-10 26-26M206 40q-8 30-6 50M192 58q20-4 34-6M228 74q14-14 20-4t-16 18 30-2 40-10M50 116q100-12 210-4",
  },
];

export function People() {
  return (
    <section>
      <div className="law-w law-pg">
        <h1>Who signs your letters</h1>
        <p className="law-lead">Three of us. The person you meet is the person who does the work.</p>
        <ul className="law-folk">
          {people.map((p) => (
            <li key={p.name}>
              <div>
                <h2>{p.name}</h2>
                <p>{p.about}</p>
              </div>
              <svg viewBox="0 0 320 130" aria-hidden="true">
                <path pathLength="1" d={p.signature} />
              </svg>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
