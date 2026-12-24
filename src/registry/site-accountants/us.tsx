const people = [
  {
    name: "Bridget Oyelaran",
    about: 'Started it in 2011 after her fifth employer said "synergy".',
    art: (
      <>
        <path d="M96 120q-6-64 54-64t54 64M104 116q0 62 46 62t46-62q-40-6-56-34-10 26-36 34zM126 60q24-34 50 0M120 178q-50 14-58 62M180 178q50 14 58 62" />
        <circle cx="130" cy="124" r="14" />
        <circle cx="170" cy="124" r="14" />
        <path d="M144 124h12M136 152q14 10 28 0" />
      </>
    ),
  },
  {
    name: "Tom Achterberg",
    about: "Does the wages. Has never once been late, including to parties.",
    art: (
      <>
        <path d="M108 100q0-46 42-46t42 46v26q0 52-42 52t-42-52zM106 96q40-4 48-30 14 26 40 28M110 134q40 26 80 0-4 52-40 52t-40-52zM116 180q-46 16-54 60M184 180q46 16 54 60" />
        <path d="M134 112v2M166 112v2M138 150h24" />
      </>
    ),
  },
  {
    name: "Noor",
    about: "Reads every receipt. Also reads tea leaves, less reliably.",
    art: (
      <>
        <path d="M92 190q-14-140 58-140t58 140M108 120q0-46 42-46t42 46q0 58-42 58t-42-58zM92 190q24 22 58 0 34 22 58 0M96 200q-30 12-36 40M204 200q30 12 36 40" />
        <path d="M134 118v2M166 118v2M136 146q14 12 28 0" />
      </>
    ),
  },
];

export function Us() {
  return (
    <section>
      <h1>Three people, one kettle</h1>
      <div className="sums-who">
        {people.map((p) => (
          <div key={p.name}>
            <svg viewBox="0 0 300 240" aria-hidden="true">
              <g fill="none" stroke="#15233a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                {p.art}
              </g>
            </svg>
            <h2>{p.name}</h2>
            <p>{p.about}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
