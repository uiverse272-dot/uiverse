import type { CSSProperties } from "react";

const team = [
  {
    name: "Dr Hana Lindqvist",
    about: "Dentist. Hums while she works. You may choose the song.",
    colour: "#ffd76e",
    hair: "#3a2018",
    skin: "#e2b08d",
    hairShape: "M86 118q-16-80 64-80t64 80q-10-46-64-46t-64 46z",
  },
  {
    name: "Dr Kofi Mensah",
    about: "Surgeon for the awkward ones at the back. Never in a hurry.",
    colour: "#a9d8c4",
    hair: "#16100e",
    skin: "#7d4d32",
    hairShape: "M92 108q0-62 58-62t58 62q-14-26-58-26t-58 26z",
  },
  {
    name: "Pilar Ruiz",
    about: "Hygienist and keeper of the sticker drawer.",
    colour: "#bcb8f5",
    hair: "#b8452a",
    skin: "#f0c4a6",
    hairShape: "M84 190q-22-150 66-150t66 150h-18q8-90-48-104-56 14-48 104z",
  },
];

export function Team() {
  return (
    <section>
      <div className="tooth-w tooth-pg">
        <h1>Kind hands, warm gloves</h1>
        <div className="tooth-team">
          {team.map((p) => (
            <div key={p.name}>
              <svg viewBox="0 0 300 320" style={{ "--c": p.colour } as CSSProperties} aria-hidden="true">
                <path d="M50 320q4-90 100-90t100 90z" fill="#fffdf7" />
                <path d="M128 190h44v48q-22 20-44 0z" fill={p.skin} />
                <path d="M98 120q0-50 52-50t52 50v30q0 54-52 54t-52-54z" fill={p.skin} />
                <path d={p.hairShape} fill={p.hair} />
                <circle cx="130" cy="138" r="5" />
                <circle cx="170" cy="138" r="5" />
                <path d="M130 168q20 20 40 0z" fill="#fff" />
              </svg>
              <h3>{p.name}</h3>
              <p>{p.about}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
