<script setup lang="ts">
import { computed, h, ref, shallowRef } from "vue";
import { type Delivery, type DeliveryOption, type Scan } from "./order-tracking";
import DoorPhoto from "./DoorPhoto.vue";
import ParcelTracking from "./ParcelTracking.vue";
import RouteMap from "./RouteMap.vue";
import Streets from "./Streets.vue";
import "./order-tracking.css";

/* From here on it is a sample: the carrier, the people, the address and the scans are all invented. */
const ROUTE = "M-12 252C70 248 150 206 214 170L214 112L318 112L318 70L412 70L412 40";
const DAYS = [
  { value: "fri", label: "Fri 6 Nov" },
  { value: "sat", label: "Sat 7 Nov" },
  { value: "mon", label: "Mon 9 Nov" },
];
const OPTIONS: DeliveryOption[] = [
  { value: "me", label: "Hand it to me", hint: "We'll knock. If no one's in, we try a neighbour." },
  {
    value: "neighbour",
    label: "Leave with a neighbour",
    hint: "Pick the door you'd like us to try.",
    choices: ["No. 25", "No. 29"].map((v) => ({ value: v, label: v })),
  },
  {
    value: "safe",
    label: "Leave in a safe place",
    hint: "We'll take a photo where we leave it.",
    choices: ["Porch", "Garden shed", "Recycling bin"].map((v) => ({ value: v, label: v })),
    note: "Note for the driver (optional)",
  },
  { value: "later", label: "Deliver on another day", hint: "We'll keep it at the delivery office until then.", choices: DAYS },
];
const LABELS = ["Ordered", "Packed", "Shipped", "Out for delivery", "Delivered"];
const PAST: Scan[] = [
  { title: "Left the sorting centre", place: "Midlands hub, Daventry", time: "05:12", day: "Thu 5 Nov" },
  { title: "Arrived at the sorting centre", place: "Midlands hub, Daventry", time: "22:47", day: "Wed 4 Nov" },
  { title: "Collected from the sender", place: "Bristol", time: "18:05", day: "Wed 4 Nov" },
  { title: "Packed and labelled", place: "Kiln & Crate, Bristol", time: "16:30", day: "Wed 4 Nov" },
  { title: "Order placed", place: "Order 30418", time: "11:02", day: "Wed 4 Nov" },
];
/* each step is what your server would send with a new scan */
const STEPS = [
  {
    stage: 2,
    at: 0.18,
    status: "On its way to Leeds",
    detail: "Left the Midlands sorting centre at 05:12",
    time: "05:12",
    startsIn: 11999,
    away: "",
  },
  {
    stage: 2,
    at: 0.46,
    status: "At your local delivery office",
    detail: "Sorted onto Van 14 for its next round",
    time: "07:48",
    startsIn: 10320,
    away: "",
  },
  { stage: 3, at: 0.6, status: "Out for delivery", detail: "Van 14, with 14 stops before you", time: "08:55", startsIn: 6300, away: "14 stops away" },
  { stage: 3, at: 0.86, status: "3 stops away", detail: "On Grove Lane, about 15 minutes out", time: "10:31", startsIn: 540, away: "3 stops away" },
  { stage: 4, at: 1, status: "Delivered", detail: "Thu 5 Nov at 10:47", time: "10:47", startsIn: undefined, away: "" },
];

const step = ref(0);
const texts = ref(true);
const delivery = shallowRef<Delivery>({ option: "me" });
const now = computed(() => STEPS[step.value]);
const times = ["Wed 11:02", "Wed 16:30", "Wed 18:05", "Thu 08:55", "Thu 10:47"];
const option = computed(() => OPTIONS.find((o) => o.value === delivery.value.option)!);
const how = computed(() =>
  [option.value.label, option.value.choices?.find((c) => c.value === delivery.value.choice)?.label].filter(Boolean).join(": "),
);
const save = async (d: Delivery) => {
  await new Promise((done) => setTimeout(done, 500));
  if (d.choice === "Recycling bin") throw new Error("Bins are emptied today. Pick another place.");
  delivery.value = d;
};

const proof = computed(() =>
  now.value.stage === 4 ? { picture: () => h(DoorPhoto), caption: () => [h("b", "Proof of delivery"), h("br"), how.value] } : undefined,
);
</script>

<template>
  <div style="max-width: 952px; margin: 0 auto">
    <ParcelTracking
      carrier="Northpost"
      number="NP 4821 7730 52 GB"
      summary="From Kiln & Crate, Bristol · 2 items · 2.4 kg"
      :status="now.status"
      :detail="now.detail"
      :eta="
        now.stage === 4
          ? { label: 'Delivered Thursday 5 Nov', value: '10:47', note: 'Inside your window' }
          : { label: 'Expected Thursday 5 Nov', value: '10:40 – 11:40', startsIn: now.startsIn }
      "
      :stages="LABELS.map((label, i) => ({ label, time: i <= now.stage ? times[i] : undefined }))"
      :stage="now.stage"
      :scans="[
        ...STEPS.slice(1, step + 1)
          .reverse()
          .map((s) => ({ title: s.status, place: 'Leeds', time: s.time, day: 'Thu 5 Nov' })),
        ...PAST,
      ]"
      :to="{ label: 'Delivering to Amara Okafor', address: '27 Grove Lane, Leeds LS6 3AZ', how }"
      :texts="texts"
      @texts-change="(next) => (texts = next)"
      :options="
        OPTIONS.map((o) => (o.value === 'later' && now.stage > 2 ? { ...o, disabled: true, hint: 'Too late: the van has already left.' } : o))
      "
      :delivery="delivery"
      @delivery-change="save"
      ><template #logo
        ><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="6" fill="#fff" />
          <path d="M7 17V7l10 10V7" fill="none" stroke="#08694a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg></template
      ><template #map
        ><RouteMap
          :path="ROUTE"
          :progress="now.at"
          :label="`Map of the route from Daventry to 27 Grove Lane. ${now.status}.`"
          :driver="now.away ? { name: 'Tomasz W', note: 'Van 14 · Leeds North round', away: now.away } : undefined"
          :proof="proof"
          ><Streets /></RouteMap></template></ParcelTracking
    ><button
      type="button"
      @click="step = (step + 1) % STEPS.length"
      style="
        margin-top: 12px;
        padding: 10px 16px;
        border: 1px solid #b9c4bc;
        border-radius: 10px;
        background: #fff;
        color: #14201a;
        font:
          600 14px system-ui,
          sans-serif;
        cursor: pointer;
      "
    >
      {{ step === STEPS.length - 1 ? "Start the sample again" : "Sample: next scan" }}
    </button>
  </div>
</template>
