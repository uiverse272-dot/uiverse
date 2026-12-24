import type { CSSProperties } from "react";
import { people } from "./data";

const colours = ["#cc3214", "#2340c9", "#0b6b47"];

export function Speakers() {
  return (
    <section>
      <div className="hiraf-w hiraf-pg">
        <h1>من سيتكلم</h1>
        <p className="hiraf-lead">طلبنا من كل متحدث حرفًا بدل الصورة، فالوجوه سترونها في الممر.</p>
        <ul className="hiraf-who">
          {people.map((p, i) => (
            <li key={p.name} style={{ "--c": colours[i % 3] } as CSSProperties}>
              <span className="hiraf-g" aria-hidden="true">
                {p.letter}
              </span>
              <h3>{p.name}</h3>
              <p>{p.about}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
