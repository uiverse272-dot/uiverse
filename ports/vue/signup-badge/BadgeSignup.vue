<script setup lang="ts">
/**
 * Event sign-up that makes your badge. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <BadgeSignup event="Small Machines" when="3 to 5 June" :kinds="kinds" @join="register" />
 *
 * The badge on the lanyard fills in as people type, and swings when they change something.
 */
import { ref, shallowRef, useId } from "vue";
import { type Attendee } from "./signup-badge";
import "./signup-badge.css";

const { event, when, intro, kinds, onJoin } = defineProps<{
  event: string;
  when: string;
  intro: string;
  /** each has a colour dark enough for white text */
  kinds: { name: string; color: string }[];
  /** resolves to the message to show */
  onJoin: (a: Attendee) => string | Promise<string>;
}>();

const id = useId();
const name = ref("");
const from = ref("");
const kind = shallowRef(kinds[0]);
const said = ref("");
async function submit(e: SubmitEvent) {
  e.preventDefault();
  said.value = await onJoin({ name: name.value.trim(), from: from.value.trim(), kind: kind.value.name });
}
</script>

<template>
  <section class="uv-sgbd" :style="{ '--_k': kind.color }">
    <div class="uv-sgbd-in">
      <form @submit="submit">
        <h2>{{ event }}</h2>
        <p>{{ intro }}</p>
        <div class="uv-sgbd-two">
          <label
            >Your name<input
              name="name"
              autocomplete="name"
              required
              :maxlength="32"
              :value="name"
              @input="(e) => (name = (e.target as HTMLInputElement).value)" /></label
          ><label
            >Where you’re from<input name="from" :maxlength="32" :value="from" @input="(e) => (from = (e.target as HTMLInputElement).value)"
          /></label>
        </div>
        <fieldset>
          <legend>I’m coming to</legend>
          <div>
            <label v-for="k in kinds" :key="k.name" :style="{ '--_k': k.color }"
              ><input type="radio" :name="`${id}-kind`" :value="k.name" :checked="k === kind" @change="kind = k" />{{ k.name }}</label
            >
          </div>
        </fieldset>
        <button class="uv-sgbd-go">Print my badge</button>
        <p class="uv-sgbd-say" role="status">{{ said }}</p>
      </form>
      <div :key="kind.name + said" class="uv-sgbd-hang" aria-hidden="true">
        <svg viewBox="0 0 200 190" preserveAspectRatio="xMidYMax slice">
          <path d="M30-40L92 176h16L170-40h-24l-46 172L54-40z" :fill="kind.color" />
          <path d="M86 168h28v22H86z" fill="#8d8f94" />
        </svg>
        <div class="uv-sgbd-card">
          <header>
            {{ event }}<small>{{ when }}</small>
          </header>
          <div class="uv-sgbd-who">
            <b :data-long="name.length > 12 ? '' : undefined" :data-empty="name ? undefined : ''">{{ name || "Your name" }}</b
            ><span :data-empty="from ? undefined : ''">{{ from || "somewhere" }}</span>
          </div>
          <footer>{{ kind.name }}</footer>
        </div>
      </div>
    </div>
  </section>
</template>
