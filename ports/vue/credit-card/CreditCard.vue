<script setup lang="ts">
/**
 * Tilting credit card. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CreditCard number="4921••••••••7730" name="Layla Haddad" expiry="09/29" />
 *   <CardForm @submit="(card) => gateway.tokenize(card)" />
 *
 * The card leans toward the pointer and a click turns it over; the form turns it over for the
 * security code. Real card numbers belong in your payment provider's own fields, never in your
 * code or on your server: in a live checkout, put <CreditCard> beside those fields.
 */
import { computed, ref, useTemplateRef } from "vue";
import { groupNumber, isAmex } from "./credit-card";
import { RichText, type Rich } from "./rich";
import "./credit-card.css";

const {
  number = "",
  name = "",
  expiry = "",
  cvc = "",
  brand = "Nova",
  mark,
  note,
  flipped = undefined,
  onFlippedChange,
  holderLabel = "Card holder",
  expiryLabel = "Expires",
  flipLabel = "Show the back of the card",
} = defineProps<{
  /** digits, with • for the ones you hide; missing ones are drawn as • */
  number?: string;
  name?: string;
  expiry?: string;
  cvc?: string;
  /** the name or logo at the top */
  brand?: Rich;
  /** the network's logo at the bottom */
  mark?: Rich;
  /** small print on the back */
  note?: Rich;
  /** leave out and the card keeps its own state */
  flipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  holderLabel?: string;
  expiryLabel?: string;
  flipLabel?: string;
}>();

const tilt = useTemplateRef<HTMLDivElement>("tilt");
const own = ref(false);
const back = computed(() => flipped ?? own.value);
const digits = computed(() => number.replace(/\s/g, ""));

/* measured on the outer box, which never moves: measuring the tilted card would make it shake */
function lean(e: PointerEvent) {
  if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = (e.currentTarget as HTMLDivElement).getBoundingClientRect(),
    el = tilt.value!;
  const x = (e.clientX - box.left) / box.width,
    y = (e.clientY - box.top) / box.height;
  el.dataset.track = "";
  el.style.setProperty("--_ry", `${(x - 0.5) * 22}deg`);
  el.style.setProperty("--_rx", `${(0.5 - y) * 18}deg`);
  el.style.setProperty("--_mx", `${x * 100}%`);
  el.style.setProperty("--_my", `${y * 100}%`);
}
function settle() {
  delete tilt.value!.dataset.track;
  for (const v of ["--_rx", "--_ry", "--_mx", "--_my"]) tilt.value!.style.removeProperty(v);
}

const onClick = () => {
  const wasBack = back.value;
  own.value = !wasBack;
  onFlippedChange?.(!wasBack);
};
</script>

<template>
  <div class="uv-ccard" dir="ltr" @pointermove="lean" @pointerleave="settle">
    <div class="uv-ccard-tilt" ref="tilt">
      <div class="uv-ccard-flip" :data-flipped="back || undefined">
        <div class="uv-ccard-face uv-ccard-front" :aria-hidden="back">
          <div class="uv-ccard-row">
            <span class="uv-ccard-brand"
              ><slot name="brand"><RichText :of="brand" /></slot></span
            ><span class="uv-ccard-chip" aria-hidden="true"></span>
          </div>
          <div class="uv-ccard-num" :data-long="digits.length > 16 || undefined">{{ groupNumber(digits.padEnd(isAmex(digits) ? 15 : 16, "•")) }}</div>
          <div class="uv-ccard-row">
            <div class="uv-ccard-meta">
              <div>
                <small>{{ holderLabel }}</small
                ><bdi>{{ name || "•••• ••••" }}</bdi>
              </div>
              <div>
                <small>{{ expiryLabel }}</small
                ><bdi>{{ expiry || "••/••" }}</bdi>
              </div>
            </div>
            <template v-if="mark != null || $slots.mark"
              ><slot name="mark"><RichText :of="mark" /></slot></template
            ><span v-else class="uv-ccard-mark" aria-hidden="true"><i></i><i></i></span>
          </div>
        </div>
        <div class="uv-ccard-face uv-ccard-back" :aria-hidden="!back">
          <div class="uv-ccard-stripe"></div>
          <div class="uv-ccard-sig">
            <i></i><span>{{ cvc || "•••" }}</span>
          </div>
          <p v-if="note || $slots.note" class="uv-ccard-note" dir="auto">
            <slot name="note"><RichText :of="note" /></slot>
          </p>
        </div>
      </div>
    </div>
    <button type="button" :aria-label="flipLabel" :aria-pressed="back" @mousedown="(e) => e.preventDefault()" @click="onClick"></button>
  </div>
</template>
