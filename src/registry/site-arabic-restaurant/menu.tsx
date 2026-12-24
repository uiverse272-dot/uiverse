"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { ar, dinars, dishes, type DishId } from "./data";
import { Plate } from "./plates";

const ALL = "الكل",
  GREEN = "بلا لحم",
  kinds = [ALL, "مقبلات", "رئيسي", "حلو", GREEN];

export function Menu() {
  const [kind, setKind] = useKept("kind", ALL),
    [order, setOrder] = useKept<{ id: DishId; n: number }[]>("order", []),
    group = useId();
  const add = (id: DishId) =>
    setOrder((now) => (now.some((o) => o.id === id) ? now.map((o) => (o.id === id ? { ...o, n: o.n + 1 } : o)) : [...now, { id, n: 1 }]));
  return (
    <section>
      <div className="simat-w simat-pg">
        <h1>ماذا نأكل الليلة؟</h1>
        <fieldset className="simat-kinds">
          <legend className="simat-vh">نوع الطبق</legend>
          {kinds.map((k) => (
            <label key={k}>
              <input className="simat-vh" type="radio" name={group} checked={k === kind} onChange={() => setKind(k)} />
              {k}
            </label>
          ))}
        </fieldset>
        <div className="simat-menu">
          <div>
            {dishes
              .filter((d) => kind === ALL || d.kind === kind || (kind === GREEN && d.green))
              .map((d) => (
                <div key={d.id} className="simat-dish">
                  <svg viewBox="-100 -100 200 200" aria-hidden="true">
                    <Plate dish={d.id} />
                  </svg>
                  <div>
                    <h3>{d.name}</h3>
                    <p>{d.about}</p>
                  </div>
                  <div className="simat-p">
                    <b>{dinars(d.price)}</b>
                    <button type="button" aria-label={`أضف ${d.name}`} onClick={() => add(d.id)}>
                      أضف
                    </button>
                  </div>
                </div>
              ))}
          </div>
          <Order
            order={order.map((o) => ({ ...o, dish: dishes.find((d) => d.id === o.id)! }))}
            remove={(id) => setOrder((now) => now.filter((o) => o.id !== id))}
          />
        </div>
      </div>
    </section>
  );
}

function Order({ order, remove }: { order: { id: DishId; n: number; dish: (typeof dishes)[number] }[]; remove: (id: DishId) => void }) {
  return (
    <aside className="simat-bill" aria-label="طلبك">
      <h2>طلبك</h2>
      {order.length ? (
        <>
          <ul>
            {order.map(({ id, n, dish }) => (
              <li key={id}>
                <span>{`${ar(n)} × ${dish.name}`}</span>
                <button type="button" aria-label={`احذف ${dish.name}`} onClick={() => remove(id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="simat-t">
            <span>المجموع</span>
            <span>{dinars(order.reduce((sum, o) => sum + o.dish.price * o.n, 0))}</span>
          </p>
          <p style={{ marginTop: 10 }}>
            نجهّزه قبل وصولك. <SiteLink to="book">احجز طاولة</SiteLink>
          </p>
        </>
      ) : (
        <p style={{ marginTop: 8 }}>اختر ما يعجبك ونجهّزه قبل وصولك.</p>
      )}
    </aside>
  );
}
