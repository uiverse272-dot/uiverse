<script setup lang="ts">
/**
 * Parcel tracking. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ParcelTracking carrier="Northpost" number="NP 4821 7730 52 GB" status="Out for delivery" :stages="stages" :stage="3"
 *     :scans="scans" :to="address" :map="() => h(RouteMap, { path: 'M0 250 L412 40', progress: 0.6, label: 'Route to Grove Lane' })" />
 *
 * Give it new props when a scan arrives: the stages fill, the van drives on and the scan drops into
 * the history. `path` is any SVG path in a 520 by 340 box, and the children of RouteMap are drawn under it.
 */
import { computed, ref, useId } from "vue";
import { type Delivery, type DeliveryOption, type Scan, type Stage, type Text, TEXT, TICK, timeLeft } from "./order-tracking";
import { RichText, type Rich } from "./rich";
import ChangeDelivery from "./ChangeDelivery.vue";
import CopyNumber from "./CopyNumber.vue";
import Countdown from "./Countdown.vue";
import Icon from "./Icon.vue";
import "./order-tracking.css";

const {
  carrier,
  logo,
  number,
  summary,
  status,
  detail,
  eta,
  stages,
  stage,
  scans,
  to,
  map,
  texts,
  onTextsChange,
  options,
  delivery,
  onDeliveryChange,
  formatLeft = timeLeft,
  text,
} = defineProps<{
  carrier: string;
  logo?: Rich;
  number: string;
  /** who sent it, and what is inside */
  summary?: Rich;
  status: string;
  detail?: Rich;
  /** `startsIn` counts down from that many seconds; `note` is shown when there is nothing to count */
  eta?: { label: string; value: string; startsIn?: number; note?: string };
  stages: Stage[];
  /** which stage it is in, from 0; the last one means delivered */
  stage: number;
  /** newest first */
  scans: Scan[];
  to: { label: string; address: string; /** how it will be handed over */ how?: Rich };
  map?: Rich;
  /** the switch for text messages, shown when there is an onTextsChange */
  texts?: boolean;
  onTextsChange?: (on: boolean) => void;
  options?: DeliveryOption[];
  delivery?: Delivery;
  /** adds the Change button; reject with an Error to show its message */
  onDeliveryChange?: (delivery: Delivery) => Promise<unknown> | void;
  formatLeft?: (seconds: number) => string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}>();

const t = computed(() => ({ ...TEXT, ...text }));
const last = computed(() => stages.length - 1);
const id = useId();
const open = ref(false);
const all = ref(false);
const first = ref(scans.length);

const doneOf = (i: number) => i < stage || (i === stage && i === last.value);
</script>

<template>
  <article class="uv-trk" :aria-labelledby="`${id}-status`">
    <section class="uv-trk-top">
      <div class="uv-trk-bar">
        <span class="uv-trk-brand"
          ><slot name="logo"><RichText :of="logo" /></slot>{{ carrier }}</span
        ><CopyNumber :number="number" :text="t" /><label v-if="onTextsChange" class="uv-trk-switch"
          >{{ t.texts
          }}<input type="checkbox" role="switch" :checked="!!texts" @change="(e) => onTextsChange((e.target as HTMLInputElement).checked)"
        /></label>
      </div>
      <div class="uv-trk-head">
        <div>
          <p v-if="summary || $slots.summary">
            <slot name="summary"><RichText :of="summary" /></slot>
          </p>
          <div aria-live="polite">
            <h2 :id="`${id}-status`">{{ status }}</h2>
            <p v-if="detail || $slots.detail">
              <slot name="detail"><RichText :of="detail" /></slot>
            </p>
          </div>
        </div>
        <div v-if="eta" class="uv-trk-eta">
          {{ eta.label
          }}<b
            ><bdi>{{ eta.value }}</bdi></b
          ><span v-if="eta.startsIn !== undefined" class="uv-trk-chip"
            ><Icon d="M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 9v4l2.5 2M9.5 2.5h5" /><Countdown
              :key="eta.startsIn"
              :from="eta.startsIn"
              :format="formatLeft" /></span
          ><span v-else-if="eta.note" class="uv-trk-chip"><Icon :d="TICK" />{{ eta.note }}</span>
        </div>
      </div>
      <ol class="uv-trk-steps" :aria-label="t.progress" :style="{ '--_n': stages.length, '--_done': last ? stage / last : 0 }">
        <li v-for="(s, i) in stages" :key="s.label" :data-done="doneOf(i) || undefined" :aria-current="i === stage ? 'step' : undefined">
          <i v-if="doneOf(i)" role="img" :aria-label="t.done"><Icon :d="TICK" /></i><i v-else aria-hidden="true"></i><span>{{ s.label }}</span
          ><small>{{ s.time }}</small>
        </li>
      </ol>
    </section>
    <section class="uv-trk-body" :style="map || $slots.map ? undefined : { gridTemplateColumns: 'minmax(0, 1fr)' }">
      <slot name="map"><RichText :of="map" /></slot>
      <div>
        <div class="uv-trk-to">
          <i aria-hidden="true"><Icon d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></i>
          <div>
            <small>{{ to.label }}</small
            ><b>{{ to.address }}</b
            ><span v-if="to.how"><RichText :of="to.how" /></span>
          </div>
          <button
            v-if="onDeliveryChange && options"
            type="button"
            class="uv-trk-ghost"
            aria-haspopup="dialog"
            :disabled="stage === last"
            @click="open = true"
          >
            {{ t.change }}
          </button>
        </div>
        <div class="uv-trk-hist">
          <h3 :id="`${id}-hist`">{{ t.history }}</h3>
          <span>{{ t.scans.replace("{n}", String(scans.length)) }}</span>
        </div>
        <ol class="uv-trk-list" :id="`${id}-list`" :aria-labelledby="`${id}-hist`">
          <li
            v-for="(s, i) in scans.slice(0, all ? undefined : 3)"
            :key="scans.length - i"
            :data-new="(i === 0 && scans.length > first) || undefined"
          >
            <div>
              <b>{{ s.title }}</b
              ><small v-if="s.place">{{ s.place }}</small>
            </div>
            <div>
              <b>{{ s.time }}</b
              ><small>{{ s.day }}</small>
            </div>
          </li>
        </ol>
        <button v-if="scans.length > 3" type="button" class="uv-trk-more" :aria-expanded="all" :aria-controls="`${id}-list`" @click="all = !all">
          {{ all ? t.fewer : t.all.replace("{n}", String(scans.length)) }}<Icon d="m6 9 6 6 6-6" />
        </button>
      </div>
    </section>
    <ChangeDelivery v-if="open" :options="options!" :delivery="delivery" :text="t" @save="onDeliveryChange!" @close="open = false" />
  </article>
</template>
