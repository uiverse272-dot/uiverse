<script lang="ts">
  /**
   * Team timezone scrubber. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <TimezoneOverlap date="2027-03-16" places={[{ name: "Lisbon", zone: "Europe/Lisbon" }, { name: "Dubai", zone: "Asia/Dubai", from: 8, to: 16 }]} />
   *
   * `zone` is an IANA name and every half hour goes through Intl on that `date`, so daylight saving is right,
   * even on the day the clocks change. `date` is a prop so the server and the browser draw the same thing;
   * "Now" moves to the real date and time. The bright part of the slider is when everybody is working.
   */
  import { untrack } from "svelte";
  import { hourIn, instant, type Place, SLOTS, utc, words, works } from "./timezone-overlap";
  import "./timezone-overlap.css";

  let {
    places,
    date,
    defaultTime = "12:00",
    onChange,
    locale = "en-GB",
    labels,
  }: {
    places: Place[];
    /** the UTC day to scrub through, "YYYY-MM-DD" */
    date: string;
    /** where the slider starts, "HH:MM" in UTC */
    defaultTime?: string;
    onChange?: (at: Date) => void;
    locale?: string;
    labels?: Partial<typeof words>;
  } = $props();

  const t = $derived({ ...words, ...labels });
  const id = $props.id();
  const [h, m] = $derived(defaultTime.split(":").map(Number));
  let at = $state.raw(untrack(() => ({ date, day: date, slot: h * 2 + (m >= 30 ? 1 : 0) })));
  /* "Now" may have moved to another day; a new `date` from outside wins it back */
  $effect(() => {
    void date;
    return untrack(() => {
      if (at.date !== date) at = { date, day: date, slot: at.slot };
    });
  });

  const move = (day: string, slot: number) => {
    at = { date, day, slot };
    onChange?.(instant(day, slot));
  };
  const now = () => {
    const d = new Date();
    move(d.toISOString().slice(0, 10), d.getUTCHours() * 2 + (d.getUTCMinutes() >= 30 ? 1 : 0));
  };

  const time = $derived(instant(at.day, at.slot));
  const show = (zone: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: zone, ...o }).format(time);
  const today = $derived(show("UTC", { weekday: "short" }));
  const hours = $derived(places.map((p) => hourIn(p.zone)));
  const rows = $derived(
    places.map((p, i) => {
      const hour = hours[i](time),
        day = show(p.zone, { weekday: "short" });
      return { ...p, hour, on: works(hour, p), clock: show(p.zone, { hour: "2-digit", minute: "2-digit" }), day: day === today ? "" : day };
    }),
  );
  const count = $derived(t.count(rows.filter((r) => r.on).length, rows.length));

  /* runs of half hours when everybody is working: [first, one past the last] */
  const shared = $derived.by(() => {
    const shared: [number, number][] = [];
    for (let s = 0; s < SLOTS; s++) {
      if (!places.length || !places.every((p, i) => works(hours[i](instant(at.day, s)), p))) continue;
      const last = shared.at(-1);
      if (last?.[1] === s) last[1]++;
      else shared.push([s, s + 1]);
    }
    return shared;
  });
  /* the middle of the thumb goes from slot 0 to slot 47 */
  const pos = (s: number) => (Math.min(SLOTS - 1, Math.max(0, s - 0.5)) / (SLOTS - 1)) * 100;
</script>

<section class="uv-tzo" aria-labelledby={`${id}-title`}>
  <div class="uv-tzo-in">
    <div class="uv-tzo-row">
      <h2 id={`${id}-title`}>{t.title}</h2>
      <button type="button" onclick={now}>{t.now} <span aria-hidden="true">↺</span></button>
    </div>
    <ul>
      {#each rows as r (r.name)}<li>
          <div class="uv-tzo-row">
            <span>
              {r.name}
              <small>
                · {r.on ? t.working : t.away}{#if r.day}{` · ${r.day}`}{/if}
              </small>
            </span><strong><bdi>{r.clock}</bdi></strong>
          </div>
          <div class="uv-tzo-day" aria-hidden="true">
            {#each { length: 24 } as _, i}<i data-on={works(i, r) || undefined} data-at={i === r.hour || undefined}></i>{/each}
          </div>
        </li>{/each}
    </ul>
    <div class="uv-tzo-slide">
      <span>
        {#each shared as [a, b] (a)}<i style:inset-inline-start={`${pos(a)}%`} style:width={`${pos(b) - pos(a)}%`}></i>{/each}
      </span><input
        type="range"
        min={0}
        max={SLOTS - 1}
        value={at.slot}
        oninput={(e) => move(at.day, Number(e.currentTarget.value))}
        aria-label={t.slider}
        aria-describedby={`${id}-shared`}
        aria-valuetext={[`${utc(at.slot)} UTC`, count, ...rows.map((r) => `${r.name} ${r.clock} ${r.on ? t.working : t.away}`)].join(", ")}
      />
    </div>
    <div class="uv-tzo-row uv-tzo-foot">
      <time datetime={time.toISOString()}>
        <bdi>{utc(at.slot)} UTC</bdi>, <bdi>{today} {show("UTC", { day: "numeric", month: "short" })}</bdi>
      </time><b><bdi>{count}</bdi></b>
    </div>
    <p id={`${id}-shared`}>{t.shared(shared.map(([a, b]) => `${utc(a)}–${utc(b)}`))}</p>
  </div>
</section>
