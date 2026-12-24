<script setup lang="ts">
/**
 * Sign-up with a live preview. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <WorkspaceSignup host="ledgerly.app" @create="async (values) => (await create(values)) || 'That address is taken.'" />
 *
 * People see their own workspace before they've made it: the name, address and colour they choose
 * appear in the preview as they type. `onCreate` returns true, or the message to show.
 */
import { computed, ref, shallowRef, useId } from "vue";
import { toAddress, type Workspace } from "./signup-workspace";
import { vHold } from "./hold";
import "./signup-workspace.css";

const { title, intro, host, colors, onCreate } = defineProps<{
  title: string;
  intro: string;
  host: string;
  colors: { name: string; value: string }[];
  onCreate: (w: Workspace) => true | string | Promise<true | string>;
}>();

const id = useId();
const name = ref("");
/* follows the name until it's edited by hand */
const own = ref<string | null>(null);
const color = ref(colors[0].value);
const said = shallowRef<[text: string, bad?: boolean]>([""]);
const address = computed(() => own.value ?? toAddress(name.value));
const title_ = computed(() => name.value.trim() || "Your workspace");
async function submit(e: SubmitEvent) {
  e.preventDefault();
  if (!name.value.trim() || !address.value) {
    said.value = ["Give your workspace a name first.", true];
    return;
  }
  const asked = address.value;
  const answer = await onCreate({ name: name.value.trim(), address: asked, color: color.value });
  said.value = answer === true ? [`${asked}.${host} is yours.`] : [answer, true];
}
</script>

<template>
  <section class="uv-sgws" :style="{ '--uv-accent': color }">
    <div class="uv-sgws-in">
      <form @submit="submit">
        <h2>{{ title }}</h2>
        <p>{{ intro }}</p>
        <div class="uv-sgws-f">
          <label :for="`${id}-n`">Name</label>
          <div class="uv-sgws-box">
            <input
              :id="`${id}-n`"
              name="name"
              autocomplete="organization"
              :maxlength="40"
              placeholder="Moss & Fern"
              :value="name"
              @input="
                (e) => {
                  name = (e.target as HTMLInputElement).value;
                  said = [''];
                }
              "
            />
          </div>
        </div>
        <div class="uv-sgws-f">
          <label :for="`${id}-a`">Address</label>
          <div class="uv-sgws-box" dir="ltr">
            <input
              :id="`${id}-a`"
              name="address"
              autocapitalize="none"
              :spellcheck="false"
              placeholder="moss-fern"
              v-hold="address"
              :value="address"
              @input="
                (e) => {
                  own = (e.target as HTMLInputElement).value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, '')
                    .slice(0, 30);
                  said = [''];
                }
              "
              @focusout="own === '' && (own = null)"
            /><span>.{{ host }}</span>
          </div>
        </div>
        <fieldset class="uv-sgws-f">
          <legend>Colour</legend>
          <div class="uv-sgws-dots">
            <label v-for="c in colors" :key="c.value" :title="c.name" :style="{ '--_c': c.value }"
              ><input type="radio" name="color" :aria-label="c.name" :value="c.value" :checked="c.value === color" @change="color = c.value"
            /></label>
          </div>
        </fieldset>
        <button class="uv-sgws-go">Create it</button>
        <p class="uv-sgws-say" role="status" :data-bad="said[1] ? '' : undefined">{{ said[0] }}</p>
      </form>
      <div class="uv-sgws-see" aria-hidden="true">
        <div class="uv-sgws-win">
          <div class="uv-sgws-bar">
            <i></i><i></i><i></i><b>{{ address || "your-address" }}.{{ host }}</b>
          </div>
          <div class="uv-sgws-app">
            <aside>
              <div class="uv-sgws-mark">{{ title_[0].toUpperCase() }}</div>
              <b>{{ title_ }}</b
              ><span></span><span style="width: 72%"></span><span style="width: 86%"></span><span style="width: 60%"></span>
            </aside>
            <main>
              <h3>Good morning, {{ title_ }}</h3>
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </main>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
