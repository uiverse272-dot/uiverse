const hours = [
  { at: "7:00", what: "The pool opens. Nobody is there, so it's yours." },
  { at: "8:30", what: "Breakfast until it's gone. Usually about noon." },
  { at: "13:00", what: "Cold pasta on the terrace, wet hair welcome." },
  { at: "16:00", what: "Paolo's card game in the lobby. He cheats." },
  { at: "19:00", what: "The bar lights up. Order the pink one." },
  { at: "23:00", what: "Quiet, except for frogs. We can't do anything about the frogs." },
];

export function Day() {
  return (
    <section>
      <div className="mid-w mid-pg">
        <h1>Nothing to do until dinner</h1>
        <div className="mid-day">
          <svg viewBox="0 0 600 560" aria-hidden="true">
            <path fill="#5c6430" d="M0 0h600v560H0z" />
            <path d="M60 120h480v380H60z" fill="#fbf4e4" />
            <path d="M90 150h330q90 0 90 90t-90 90h-60q-30 0-30 30t-30 30H90z" fill="#4fa6ad" />
            <path
              d="M110 190q20-12 40 0t40 0 40 0M250 250q20-12 40 0t40 0 40 0M120 340q20-12 40 0t40 0"
              fill="none"
              stroke="#fbf4e4"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <g transform="translate(430 420)">
              <circle r="66" fill="#d8371f" />
              <path d="M0 0L57-33A66 66 0 0 1 57 33zM0 0L0 66A66 66 0 0 1-57 33zM0 0L-57-33A66 66 0 0 1 0-66z" fill="#fbf4e4" />
              <circle r="7" fill="#23210f" />
            </g>
            <path d="M130 420h120v40H130z" fill="#f4bfc0" />
            <path d="M130 420h30v40h-30z" fill="#d8371f" />
            <circle cx="330" cy="230" r="34" fill="#ffd24a" />
            <circle cx="330" cy="230" r="17" fill="#4fa6ad" />
            <path d="M0 0h600v90q-50 40-100 0t-100 0-100 0-100 0-100 0-100 0z" fill="#d8371f" />
          </svg>
          <ul>
            {hours.map((h) => (
              <li key={h.at}>
                <b>{h.at}</b>
                <span>{h.what}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
