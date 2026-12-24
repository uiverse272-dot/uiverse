<script lang="ts">
  import { ms, shift } from "./habit-heatmap";
  import type { Habit } from "./types";
  import HabitHeatmap from "./HabitHeatmap.svelte";
  import Icon from "./Icon.svelte";
  import "./habit-heatmap.css";

  /* ---- made-up logs: the same squares every time ---- */
  const TODAY = "2026-12-06",
    holiday = { from: "2026-08-03", to: "2026-08-16", note: "On holiday, no log kept" };
  function sample(seed: number, chance: number, streak: number, value: (weekday: number, roll: number) => number, notes: string[]): Habit["log"] {
    const log: Habit["log"] = {};
    for (let day = "2025-01-01", i = 0; day < TODAY; day = shift(day, 1), i++) {
      const roll = (((i + seed) * 7919) % 101) / 101,
        weekday = new Date(ms(day)).getUTCDay(),
        sure = day >= shift(TODAY, -streak) || (day >= "2026-02-24" && day <= "2026-03-24");
      if ((day >= holiday.from && day <= holiday.to) || day === shift(TODAY, -streak - 1)) continue;
      if (sure || roll < chance)
        log[day] = { value: value(weekday, ((i * 31 + seed) % 17) / 17), note: i % 6 === 2 ? notes[i % notes.length] : undefined };
    }
    return log;
  }

  const start: Habit[] = [
    {
      id: "run",
      name: "Run",
      unit: "km",
      cuts: [5, 8, 12],
      step: 0.5,
      max: 120,
      away: [holiday, { from: "2026-01-19", to: "2026-01-28", note: "Calf strain, resting" }],
      icon: icon,
      log: sample(3, 0.74, 9, (d, r) => Math.round((d === 0 ? 12.5 + r * 9 : [0, 3, 7, 5, 8, 3, 6][d] + r * 4) * 10) / 10, [
        "Easy pace along the canal",
        "Hills behind the reservoir",
        "Rain the whole way",
        "New shoes, felt good",
      ]),
    },
    {
      id: "read",
      name: "Read",
      unit: "pages",
      unitOne: "page",
      step: 5,
      max: 1500,
      colors: ["#173c4b", "#1f6780", "#3198b2", "#8cd9e4"],
      away: [holiday],
      icon: icon2,
      log: sample(11, 0.86, 17, (d, r) => Math.round((d % 6 ? 10 : 38) + r * 44), [
        "Essays before bed",
        "Read on the train",
        "Fell asleep on page two",
      ]),
    },
  ];
  let habits = $state.raw(start);
</script>

{#snippet icon()}<Icon
    d="M3.5 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0"
  />{/snippet}

{#snippet icon2()}<Icon d="M12 7c-2-1.6-4.6-2.2-8-2v13c3.4-.2 6 .4 8 2 2-1.6 4.6-2.2 8-2V5c-3.4-.2-6 .4-8 2zM12 7v13" />{/snippet}

<div style="font-family: 'Helvetica Neue', Arial, system-ui, sans-serif">
  <HabitHeatmap
    {habits}
    today={TODAY}
    onLog={(id, day, entry) =>
      void (habits = habits.map((h) => {
        if (h.id !== id) return h;
        const log = { ...h.log };
        if (entry) log[day] = entry;
        else delete log[day];
        return { ...h, log };
      }))}
  />
</div>
