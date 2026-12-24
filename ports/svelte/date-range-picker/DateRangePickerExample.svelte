<script lang="ts">
  import DateRangePicker from "./DateRangePicker.svelte";
  import "./date-range-picker.css";

  /* sample data: an invented cottage. Friday and Saturday nights cost more */
  const booked = [
    "2026-11-05",
    "2026-11-06",
    "2026-11-07",
    "2026-11-20",
    "2026-11-21",
    "2026-11-27",
    "2026-11-28",
    "2026-12-04",
    "2026-12-05",
    "2026-12-24",
    "2026-12-25",
  ];
  const nightly = (day: string) => [230, 215, 215, 215, 215, 290, 290][new Date(day).getUTCDay()];

  let said = $state("Two bedrooms on the edge of the marsh");
</script>

<form
  onsubmit={(e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    said = `Held for you: ${f.get("stay-start")} to ${f.get("stay-end")}`;
  }}
  style="max-width: 760px; padding: 20px; border-radius: 18px; background: #eef3f2; color: #102a33; font: 14px/20px system-ui, 'Segoe UI', Roboto, sans-serif"
>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
    <div style="flex: 1 1 200px">
      <b style="display: block; font: 600 17px/22px 'Iowan Old Style', Palatino, Georgia, serif">Curlew Cottage</b><span role="status">{said}</span>
    </div>
    <div style="flex: 2 1 270px">
      <DateRangePicker
        label="Your stay"
        name="stay"
        required
        today="2026-11-03"
        defaultValue={{ start: "2026-11-12", end: "2026-11-17" }}
        minNights={2}
        unavailable={booked}
        price={nightly}
        flexible={[1, 3]}
        locale="en-GB"
      />
    </div>
    <button
      type="submit"
      style="height: 52px; padding: 0 20px; border: 0; border-radius: 12px; background: #1f6f78; color: #fff; font: inherit; font-weight: 600; cursor: pointer"
    >
      Reserve
    </button>
  </div>
</form>
