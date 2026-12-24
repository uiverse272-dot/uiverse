<script lang="ts">
  import BookingCalendar from "./BookingCalendar.svelte";
  import "./booking-slots.css";

  /* closed on Friday and Saturday; a repeatable sum books some of the rest. Replace it with your API */
  function demoFree(d: Date) {
    if (d.getDay() >= 5) return [];
    const key = d.getFullYear() * 1e4 + d.getMonth() * 100 + d.getDate();
    const busy = ((key * 7919) % 5) + 2;
    return Array.from({ length: 32 }, (_, q) => (key * 31 + (q >> 1) * 17 + (q >> 2) * 5) % 8 >= busy);
  }

  let booked = $state("");
</script>

<div
  style="max-width: 760px; padding: 20px; border-radius: 20px; background: #dfe6dc; font: 15px/1.35 Seravek, 'Gill Sans Nova', Ubuntu, 'Segoe UI', system-ui, sans-serif"
>
  <BookingCalendar
    today={new Date(2027, 2, 9)}
    start={new Date(2027, 2, 16)}
    getFree={demoFree}
    zones={[
      { name: "Cairo", offset: 0 },
      { name: "London", offset: -2 },
      { name: "Dubai", offset: 2 },
      { name: "New York", offset: -7 },
    ]}
    onBook={(start, minutes) =>
      (booked = `Booked: ${start.toLocaleString("en", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })} in Cairo, ${minutes} minutes.`)}
  />
  <p role="status" style="min-height: 20px; margin: 12px 4px 0; color: #1d2a22">{booked}</p>
</div>
