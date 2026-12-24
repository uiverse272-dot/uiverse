<script setup lang="ts">
import { ref } from "vue";
import DateRangePicker from "./DateRangePicker.vue";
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

const said = ref("Two bedrooms on the edge of the marsh");

const onSubmit = (e: SubmitEvent) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget as HTMLFormElement);
  said.value = `Held for you: ${f.get("stay-start")} to ${f.get("stay-end")}`;
};
</script>

<template>
  <form
    @submit="onSubmit"
    style="
      max-width: 760px;
      padding: 20px;
      border-radius: 18px;
      background: #eef3f2;
      color: #102a33;
      font:
        14px/20px system-ui,
        &quot;Segoe UI&quot;,
        Roboto,
        sans-serif;
    "
  >
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
      <div style="flex: 1 1 200px">
        <b
          style="
            display: block;
            font:
              600 17px/22px &quot;Iowan Old Style&quot;,
              Palatino,
              Georgia,
              serif;
          "
          >Curlew Cottage</b
        ><span role="status">{{ said }}</span>
      </div>
      <div style="flex: 2 1 270px">
        <DateRangePicker
          label="Your stay"
          name="stay"
          required
          today="2026-11-03"
          :default-value="{ start: '2026-11-12', end: '2026-11-17' }"
          :min-nights="2"
          :unavailable="booked"
          :price="nightly"
          :flexible="[1, 3]"
          locale="en-GB"
        />
      </div>
      <button
        type="submit"
        style="
          height: 52px;
          padding: 0 20px;
          border: 0;
          border-radius: 12px;
          background: #1f6f78;
          color: #fff;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        "
      >
        Reserve
      </button>
    </div>
  </form>
</template>
