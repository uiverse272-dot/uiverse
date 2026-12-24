<script setup lang="ts">
/**
 * Sign-in with polite neighbours. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ShutterLogin title="Welcome home" @login="({ email, password }) => signIn(email, password)" />
 *
 * A house where everyone closes their shutters while you type your password, and peeks when you show
 * it. The shutters are CSS: they watch the form with :has(), so there's nothing to wire up.
 */
import { ref, useId } from "vue";
import House from "./House.vue";
import "./login-shutters.css";

const { title, intro, onLogin } = defineProps<{
  title: string;
  intro: string;
  /** resolves to the message to show under the button */
  onLogin: (values: { email: string; password: string }) => string | Promise<string>;
}>();

const id = useId();
const shown = ref(false);
const said = ref("");
async function submit(e: SubmitEvent) {
  e.preventDefault();
  const data = new FormData(e.currentTarget as HTMLFormElement);
  said.value = await onLogin({ email: String(data.get("email")), password: String(data.get("password")) });
}
</script>

<template>
  <section class="uv-lshu">
    <div class="uv-lshu-in">
      <div class="uv-lshu-house"><House /></div>
      <form @submit="submit">
        <h2>{{ title }}</h2>
        <p>{{ intro }}</p>
        <div class="uv-lshu-f">
          <label :for="`${id}-e`">Email</label
          ><input :id="`${id}-e`" name="email" type="email" autocomplete="username" required :aria-describedby="`${id}-eh`" /><small :id="`${id}-eh`"
            >We need the whole address, like you@example.com.</small
          >
        </div>
        <div class="uv-lshu-f">
          <label :for="`${id}-p`">Password</label
          ><input
            :id="`${id}-p`"
            name="password"
            :type="shown ? 'text' : 'password'"
            autocomplete="current-password"
            required
            :aria-describedby="`${id}-ph`"
          /><button type="button" :aria-pressed="shown" aria-label="Show password" @click="shown = !shown">{{ shown ? "Hide" : "Show" }}</button
          ><small :id="`${id}-ph`">Your password goes here.</small>
        </div>
        <button class="uv-lshu-go">Let me in</button>
        <p class="uv-lshu-say" role="status">{{ said }}</p>
      </form>
    </div>
  </section>
</template>
