<script setup lang="ts">
/**
 * Sign-in form. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <LoginForm name="Tallybook" @login="async ({ email, password }) => (await signIn(email, password)) || `Those don't match.`" @passkey="passkey" />
 *
 * `onLogin` returns true, or the message to show. The form keeps what was typed, puts the focus on
 * what needs fixing, and works with password managers.
 */
import { ref, shallowRef, useId, useTemplateRef } from "vue";
import { type Errors } from "./login-simple";
import "./login-simple.css";

const {
  name,
  onLogin,
  onPasskey,
  forgot = "/forgot",
  signup = "/signup",
} = defineProps<{
  name: string;
  onLogin: (values: { email: string; password: string }) => true | string | Promise<true | string>;
  onPasskey?: () => void;
  forgot?: string;
  signup?: string;
}>();

const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const errors = shallowRef<Errors>({});
const shown = ref(false);
const state = ref<"idle" | "busy" | "done">("idle");
const fail = (e: Errors) => {
  errors.value = e;
  (form.value!.elements.namedItem(e.email ? "email" : "password") as HTMLElement).focus();
};

async function submit(e: SubmitEvent) {
  e.preventDefault();
  if (state.value !== "idle") return;
  const data = new FormData(e.currentTarget as HTMLFormElement),
    email = String(data.get("email")).trim(),
    password = String(data.get("password"));
  const bad: Errors = {};
  if (!/^\S+@\S+\.\S+$/.test(email)) bad.email = email ? "That address looks incomplete." : "Enter your email address.";
  if (!password) bad.password = "Enter your password.";
  if (bad.email || bad.password) return fail(bad);
  errors.value = {};
  state.value = "busy";
  const answer = await onLogin({ email, password });
  state.value = answer === true ? "done" : "idle";
  if (answer !== true) fail({ password: answer });
}
const invalid = (key: keyof Errors) => ({ "aria-invalid": !!errors.value[key], "aria-describedby": `${id}-${key}` });
</script>

<template>
  <form class="uv-lsim" ref="form" novalidate @submit="submit">
    <h2>Sign in to {{ name }}</h2>
    <p>New here? <a :href="signup">Create an account</a></p>
    <template v-if="onPasskey"
      ><button type="button" class="uv-lsim-key" @click="onPasskey">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM11 12h10v4M17 12v3" /></svg>Use a passkey
      </button>
      <p class="uv-lsim-or">or</p></template
    >
    <div class="uv-lsim-f">
      <label :for="`${id}-e`">Email</label>
      <div><input :id="`${id}-e`" name="email" type="email" autocomplete="username" v-bind="invalid('email')" /></div>
      <p class="uv-lsim-err" :id="`${id}-email`">{{ errors.email }}</p>
    </div>
    <div class="uv-lsim-f">
      <label :for="`${id}-p`">Password</label><a :href="forgot">Forgot it?</a>
      <div>
        <input
          :id="`${id}-p`"
          name="password"
          :type="shown ? 'text' : 'password'"
          autocomplete="current-password"
          v-bind="invalid('password')"
        /><button type="button" :aria-pressed="shown" aria-label="Show password" @click="shown = !shown">{{ shown ? "Hide" : "Show" }}</button>
      </div>
      <p class="uv-lsim-err" :id="`${id}-password`" role="alert">{{ errors.password }}</p>
    </div>
    <button class="uv-lsim-go" :aria-disabled="state !== 'idle'">
      <span aria-live="polite">{{ { idle: "Sign in", busy: "Signing in…", done: "You're in" }[state] }}</span>
    </button>
  </form>
</template>
