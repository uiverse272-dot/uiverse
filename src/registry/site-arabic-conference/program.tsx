"use client";

import { useKept } from "../_site/kept";
import { ar, days, halls, people, talks, type Talk } from "./data";
import { DayPicker, useDay } from "./days";

const minutes = (time: string) => +time.slice(0, 2) * 60 + +time.slice(3);
const clock = (time: string) => `${ar(+time.slice(0, 2) % 12 || 12)}:${ar(time.slice(3))}`;

type Picked = { id: string; day: number; talk: Talk };
/** Every talk, in the order it happens. */
const all: Picked[] = talks.flatMap((list, day) => list.map((talk, i) => ({ id: `${day}-${i}`, day, talk })));
const clash = (a: Picked, b: Picked) =>
  a.id !== b.id && a.day === b.day && minutes(a.talk.from) < minutes(b.talk.to) && minutes(b.talk.from) < minutes(a.talk.to);

export function Program() {
  const [day] = useDay(),
    [mine, setMine] = useKept<string[]>("mine", []);
  const toggle = (id: string) => setMine((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  return (
    <section>
      <div className="hiraf-w hiraf-pg">
        <h1>البرنامج</h1>
        <p className="hiraf-lead">أضف ما يعجبك إلى جدولك. إن اخترت شيئين في وقت واحد نبّهناك.</p>
        <div className="hiraf-tabs">
          <DayPicker label="اليوم" />
        </div>
        <div className="hiraf-prog">
          <div className="hiraf-sheet">
            <h2>{`${days[day].date}، ${days[day].title}`}</h2>
            {all
              .filter((p) => p.day === day)
              .map(({ id, talk: { from, to, title, hall, who } }) =>
                hall ? (
                  <div key={id} className="hiraf-talk">
                    <time dateTime={from}>{clock(from)}</time>
                    <div>
                      <h3>{title}</h3>
                      <p>{`${who === undefined ? "" : `${people[who].name}، `}${halls[hall]}، حتى ${clock(to)}`}</p>
                    </div>
                    <button type="button" className="hiraf-add" aria-pressed={mine.includes(id)} onClick={() => toggle(id)}>
                      {mine.includes(id) ? "في جدولي" : "أضف"}
                      <span className="hiraf-vh">{`، ${title}`}</span>
                    </button>
                  </div>
                ) : (
                  <div key={id} className="hiraf-talk hiraf-rest">
                    <time dateTime={from}>{clock(from)}</time>
                    <p>{title}</p>
                  </div>
                ),
              )}
          </div>
          <Mine picked={all.filter((p) => mine.includes(p.id))} />
        </div>
      </div>
    </section>
  );
}

function Mine({ picked }: { picked: Picked[] }) {
  const clashes = (p: Picked) => picked.some((other) => clash(p, other));
  return (
    <aside className="hiraf-sheet hiraf-mine" aria-label="جدولي">
      <h2>جدولي</h2>
      <div role="status">{picked.some(clashes) ? <p className="hiraf-clash">عندك موعدان في وقت واحد. اترك أحدهما.</p> : null}</div>
      {picked.length ? (
        <ul>
          {picked.map((p) => (
            <li key={p.id}>
              <b>{p.talk.title}</b>
              <span
                className={
                  clashes(p) ? "hiraf-clash" : undefined
                }>{`${days[p.day].date}، ${clock(p.talk.from)} إلى ${clock(p.talk.to)}`}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>فارغ حتى الآن. ابدأ بما لا تريد أن يفوتك، ثم املأ الباقي.</p>
      )}
    </aside>
  );
}
