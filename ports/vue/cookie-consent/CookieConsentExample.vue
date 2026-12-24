<script setup lang="ts">
import { shallowRef } from "vue";
import { type CookieCategory, type CookieChoices } from "./cookie-consent";
import CookieConsent from "./CookieConsent.vue";
import "./cookie-consent.css";

/* sample cookies of an invented recipe site: list your own */
const CATEGORIES: CookieCategory[] = [
  {
    id: "necessary",
    name: "Strictly necessary",
    required: true,
    description: "The site breaks without these: signing in, and remembering this very choice. They never follow you anywhere.",
    cookies: [
      { name: "session", purpose: "Keeps you signed in as you move between pages", keptFor: "this visit" },
      { name: "consent", purpose: "Remembers the choices you make here", keptFor: "6 months" },
    ],
  },
  {
    id: "functional",
    name: "Functional",
    description: "Remembers your saved recipes, and cups or grams. Without them you’d set these again each visit.",
    cookies: [
      { name: "saved", purpose: "Holds the recipes you’ve saved on this browser", keptFor: "1 year" },
      { name: "units", purpose: "Metric or cups, whichever you picked", keptFor: "1 year" },
    ],
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "Tells us which recipes get cooked. Counted together, never tied to your name.",
    cookies: [{ name: "visit", purpose: "Counts one visit per page, without naming you", keptFor: "30 days" }],
  },
  {
    id: "advertising",
    name: "Advertising",
    description: "Lets our ad partner pick ads closer to your interests. Say no and you’ll see the same number of ads, just less relevant ones.",
    cookies: [
      { name: "ad_id", purpose: "Recognises your browser across sites using our ad partner", keptFor: "13 months" },
      { name: "ad_cap", purpose: "Stops the same ad appearing over and over", keptFor: "30 days" },
    ],
  },
];

const consent = shallowRef<CookieChoices | null>(null);
</script>

<template>
  <div
    style="
      min-height: 420px;
      padding: 28px;
      border-radius: 12px;
      background: #f6eedf;
      color: #2a1f14;
      font:
        15px/24px &quot;Avenir Next&quot;,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <CookieConsent
      :value="consent"
      @change="(next) => (consent = next)"
      :categories="CATEGORIES"
      :text="{
        intro:
          'We use a few to keep the site working. With your say-so, we’d also remember your saved recipes, see which ones get cooked, and show ads that pay for the test kitchen. The recipes are the same either way.',
      }"
    />
    <p style="margin: 0; font-size: 13px; color: #66573f">
      {{ consent?.advertising ? "Advertisement, picked for your interests" : "Advertisement, not personalised" }}
    </p>
    <p
      style="
        margin: 2px 0 0;
        font:
          400 24px/32px &quot;Iowan Old Style&quot;,
          Palatino,
          Georgia,
          serif;
      "
    >
      {{ consent?.advertising ? "Saffron from one small farm" : "Clay pots, thrown by hand" }}
    </p>
  </div>
</template>
