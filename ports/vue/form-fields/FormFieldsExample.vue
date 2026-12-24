<script setup lang="ts">
import { ref } from "vue";
import Field from "./Field.vue";
import PasswordField from "./PasswordField.vue";
import "./form-fields.css";

/* stands in for a request to your server */
const isFree = async (name: string) => {
  await new Promise((r) => setTimeout(r, 600));
  return ["admin", "marlowe", "studio"].includes(name.toLowerCase()) ? `@${name} is taken. Try ${name}-studio.` : "";
};

const done = ref(false);
</script>

<template>
  <form
    @submit="
      (e) => {
        e.preventDefault();
        done = true;
      }
    "
    style="
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
      gap: 14px 22px;
      max-width: 660px;
      padding: 28px;
      border-radius: 6px;
      background: #fff;
      color: #14203a;
      font:
        15px/1.4 &quot;Helvetica Neue&quot;,
        Arial,
        sans-serif;
    "
  >
    <h2 style="grid-column: 1 / -1; margin: 0; font-size: 22px; font-weight: 700">Create your workspace</h2>
    <Field
      label="Work email"
      name="email"
      type="email"
      required
      placeholder="you@company.com"
      hint="We send the invite link here."
      :check="(v) => (/^\S+@\S+\.\S{2,}$/.test(v) ? '' : 'That doesn\'t look like an email address.')"
    /><Field
      label="Username"
      name="username"
      required
      prefix="@"
      hint="Letters, numbers and dashes."
      :check="(v) => (/[^a-z0-9-]/i.test(v) ? 'Use only letters, numbers and dashes.' : isFree(v))"
    /><PasswordField label="Password" name="password" required /><Field
      label="Phone"
      name="phone"
      type="tel"
      aside="Optional"
      placeholder="100 555 0142"
      hint="Only for account recovery."
      :check="(v) => (v.replace(/\D/g, '').length < 7 ? 'That number looks too short.' : '')"
    />
    <div style="grid-column: 1 / -1">
      <Field label="What will you build?" name="bio" multiline :maxlength="160" placeholder="A booking app for my studio" />
    </div>
    <button
      style="
        justify-self: start;
        height: 46px;
        padding: 0 24px;
        border: 0;
        border-radius: 6px;
        background: #2a4fc9;
        color: #fff;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      "
    >
      Create workspace
    </button>
    <p role="status" style="margin: 0; align-self: center; color: #17704a">
      <template v-if="done">{{ "Workspace created." }}</template>
    </p>
  </form>
</template>
