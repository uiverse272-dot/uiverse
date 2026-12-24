<script setup lang="ts">
/**
 * Share dialog. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ShareDialog :open="open" @open-change="(v) => (open = v)" title="Q3 launch plan" :link="url" :people="people" :team="team" :access="access" @invite="(people, message, notify) => api.invite(people, message, notify)" @role="…" @remove="…" @restore="…" @resend="…" @access="…" />
 *
 * You own `people` and `access`: update them inside each callback, before its promise resolves. Until then
 * the change is already on screen. If the promise rejects the change is taken back, the error's message
 * is shown, and the people and message of a failed invite return to the form.
 */
import { computed, h, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type Access, chain, cross, hit, icons, type Person, reason, type Role, roles, same, type Teammate, tick, valid } from "./share-dialog";
import { RichText, type Rich } from "./rich";
import { left } from "./left";
import { vHold } from "./hold";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import Picture from "./Picture.vue";
import "./share-dialog.css";

const {
  open,
  onOpenChange,
  title,
  link,
  people,
  team = [],
  access,
  orgName,
  onInvite,
  onRole,
  onRemove,
  onRestore,
  onResend,
  onAccess,
} = defineProps<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** the name of the thing being shared */
  title: string;
  link: string;
  people: Person[];
  /** suggested while typing; anyone else is invited by email as a guest */
  team?: Teammate[];
  access: Access;
  /** adds the choice "Anyone at …" */
  orgName?: string;
  /** `people` is ready to be added to your list */
  onInvite: (people: Person[], message: string, notify: boolean) => Promise<unknown>;
  onRole: (email: string, role: Role) => Promise<unknown>;
  onRemove: (email: string) => Promise<unknown>;
  /** undoes a removal */
  onRestore: (person: Person) => Promise<unknown>;
  onResend: (email: string) => Promise<unknown>;
  onAccess: (access: Access) => Promise<unknown>;
}>();

const id = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const input = useTemplateRef<HTMLInputElement>("input");
const changes = shallowRef<((list: Person[]) => Person[])[]>([]);
const next = shallowRef<Access | null>(null);
const chips = shallowRef<{ email: string; name?: string }[]>([]);
const text = ref("");
const at = ref(0);
const shut = ref(false);
const armed = ref(false);
const bad = ref("");
const role = ref<Role>("edit");
const message = ref("");
const notify = ref(true);
const note = shallowRef<{ text: string; failed?: boolean; undo?: () => void } | null>(null);
const resent = shallowRef<string[]>([]);
const copied = ref(false);

useEffect(() => {
  const el = dialog.value!;
  if (open && !el.open) {
    el.showModal();
    input.value?.focus();
  } else if (!open && el.open) el.close();
}, [() => open]);
useEffect(() => {
  if (!copied.value) return;
  const t = setTimeout(() => (copied.value = false), 2000);
  return () => clearTimeout(t);
}, [copied]);

const shown = computed(() => changes.value.reduce((l, change) => change(l), people));
const now = computed(() => next.value ?? access);
const q = computed(() => text.value.trim());
const free = (email: string) => !shown.value.some((p) => same(p.email, email)) && !chips.value.some((c) => same(c.email, email));
const found = computed(() =>
  q.value && !shut.value
    ? team.filter((m) => free(m.email) && (hit(m.name, q.value) >= 0 || m.email.toLowerCase().startsWith(q.value.toLowerCase()))).slice(0, 5)
    : [],
);
const options = computed<{ email: string; name?: string }[]>(() =>
  found.value.length ? found.value : !shut.value && valid.test(q.value) && free(q.value) ? [{ email: q.value }] : [],
);

async function run(change: (list: Person[]) => Person[], work: () => Promise<unknown>, done: string, undo?: () => void) {
  changes.value = [...changes.value, change];
  note.value = { text: done, undo };
  try {
    await work();
    return true;
  } catch (e) {
    note.value = { text: reason(e), failed: true };
    return false;
  } finally {
    changes.value = changes.value.filter((c) => c !== change);
  }
}
/* turns typed or pasted text into chips; what is not an address stays in the field */
function commit(value: string) {
  const added = [...chips.value],
    rest: string[] = [];
  let error = "";
  for (const email of value
    .replace(/[^,;<>]*<([^<>]*)>/g, "$1,")
    .split(/[\s,;]+/)
    .filter(Boolean)) {
    if (!valid.test(email)) {
      rest.push(email);
      error ||= `“${email}” isn’t a valid email address`;
    } else if (shown.value.some((p) => same(p.email, email))) error ||= `${email} already has access`;
    else if (!added.some((c) => same(c.email, email))) added.push(team.find((m) => same(m.email, email)) ?? { email });
  }
  chips.value = added;
  text.value = rest.join(" ");
  bad.value = error;
  return { added, ok: !rest.length };
}
function pick(who: { email: string; name?: string }) {
  chips.value = [...chips.value, who];
  text.value = "";
  bad.value = "";
  at.value = 0;
  input.value?.focus();
}
function drop(email: string) {
  chips.value = chips.value.filter((x) => x.email !== email);
  armed.value = false;
  input.value?.focus();
}
async function invite() {
  const wasMessage = message.value;

  const { added, ok } = commit(text.value);
  input.value?.focus();
  if (!ok || !added.length) return ok;
  const fresh = added.map((c): Person => ({ ...c, role: role.value, pending: !team.some((m) => same(m.email, c.email)) }));
  chips.value = [];
  message.value = "";
  const who = added.length > 1 ? `${added.length} people` : (added[0].name ?? added[0].email);
  const sent = await run(
    (l) => [...l, ...fresh.filter((f) => !l.some((p) => same(p.email, f.email)))],
    () => onInvite(fresh, wasMessage, notify.value),
    `${notify.value ? "Invited" : "Added"} ${who}`,
  );
  if (!sent) {
    chips.value = [...added, ...chips.value];
    message.value = message.value || wasMessage;
  }
  return sent;
}
function remove(p: Person, i: number, row: Element) {
  const name = p.name ?? p.email,
    near = (row.nextElementSibling ?? row.previousElementSibling)?.querySelector("select");
  const removed = run(
    (l) => l.filter((x) => x.email !== p.email),
    () => onRemove(p.email),
    `Removed ${name}`,
    () => {
      input.value?.focus();
      /* shown at once, sent when the removal has arrived */
      void run(
        (l) => (l.some((x) => x.email === p.email) ? l : [...l.slice(0, i), p, ...l.slice(i)]),
        () => removed.then(() => onRestore(p)),
        `${name} has access again`,
      );
    },
  );
  (near ?? input.value)?.focus();
}
async function setAccess(to: Access) {
  if (to.scope === "link" && to.role === "edit") to = { ...to, role: "view" }; /* strangers never get to edit */
  next.value = to;
  note.value = null;
  try {
    await onAccess(to);
  } catch (e) {
    note.value = { text: reason(e), failed: true };
  }
  next.value = next.value === to ? null : next.value;
}
async function resend(p: Person) {
  resent.value = [...resent.value, p.email];
  note.value = { text: `Invite sent again to ${p.email}` };
  try {
    await onResend(p.email);
  } catch (e) {
    note.value = { text: reason(e), failed: true };
    resent.value = resent.value.filter((x) => x !== p.email);
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(link);
    copied.value = true;
  } catch {
    note.value = { text: `Your browser did not allow copying. The link is ${link}`, failed: true };
  }
}
function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing) return;
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key],
    last = chips.value.at(-1);
  if (step && options.value.length) at.value = (at.value + step + options.value.length) % options.value.length;
  else if (e.key === "Enter") {
    if (options.value[at.value]) pick(options.value[at.value]);
    else if (q.value) commit(text.value);
    else void invite();
  } else if (e.key === "Escape" && options.value.length) shut.value = true;
  else if (e.key === "Backspace" && !text.value && last) {
    if (armed.value) drop(last.email);
    else armed.value = true;
  } else return;
  e.preventDefault();
}
const roleSelect = (value: Role, label: string, onChange: (role: Role) => void, not?: Role) =>
  h("select", { value: value, "aria-label": label, onChange: (e: Event) => onChange((e.target as HTMLSelectElement).value as Role) }, [
    (Object.keys(roles) as Role[]).filter((r) => r !== not).map((r) => h("option", { key: r, value: r }, [roles[r]])),
  ]);
const scopes = computed(() => ({ none: "Restricted", ...(orgName ? { org: `Anyone at ${orgName}` } : null), link: "Anyone with the link" }));
const row = (who: { email: string; name?: string; pending?: boolean; you?: boolean }, name: Rich = who.name) => [
  h(Picture, { name: who.name }),
  h("div", { class: "uv-shar-who" }, [
    h("b", [h(RichText, { of: name }) ?? who.email, who.you ? " (you)" : null]),
    who.name ? h("small", [who.email]) : null,
    who.pending
      ? h("small", { "data-wrap": true }, [
          h("i"),
          "Invite pending · ",
          h("button", { type: "button", disabled: resent.value.includes(who.email), onClick: () => resend(who as Person) }, [
            resent.value.includes(who.email) ? "Sent again" : "Resend",
          ]),
        ])
      : null,
  ]),
];

const onInput = (e: Event) => {
  const v = (e.target as HTMLInputElement).value.trimStart();
  armed.value = false;
  shut.value = false;
  at.value = 0;
  if (v.includes("@") && /[\s,;]/.test(v)) commit(v);
  else {
    text.value = v;
    bad.value = "";
  }
};
const fromOf = (o: { email: string; name?: string | undefined }) => (o.name ? hit(o.name, q.value) : -1);
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-shar"
    :aria-labelledby="`${id}-title`"
    @close="(e) => !(e.currentTarget as HTMLDialogElement).open && onOpenChange(false)"
    @pointerdown="(e) => e.target === (e.currentTarget as HTMLDialogElement) && onOpenChange(false)"
  >
    <div class="uv-shar-top">
      <h2 :id="`${id}-title`">Share “{{ title }}”</h2>
      <button type="button" class="uv-shar-x" aria-label="Close" @click="onOpenChange(false)"><Icon :d="cross" /></button>
    </div>
    <div class="uv-shar-body">
      <div class="uv-shar-inv">
        <div class="uv-shar-field" :data-bad="!!bad || undefined" @click="(e) => e.target === (e.currentTarget as HTMLDivElement) && input?.focus()">
          <span v-for="(c, i) in chips" :key="c.email" class="uv-shar-chip" :data-armed="(armed && i === chips.length - 1) || undefined"
            ><Picture :name="c.name" /><span>{{ c.name ?? c.email }}</span
            ><button type="button" :aria-label="`Remove ${c.name ?? c.email}`" @click="drop(c.email)"><Icon :d="cross" /></button></span
          ><input
            ref="input"
            v-hold="text"
            role="combobox"
            aria-label="Add people by name or email"
            aria-autocomplete="list"
            :aria-expanded="!!options.length"
            :aria-controls="`${id}-opts`"
            :aria-activedescendant="options.length ? `${id}-${at}` : undefined"
            :aria-invalid="!!bad"
            :aria-describedby="`${id}-bad`"
            autocomplete="off"
            :spellcheck="false"
            :placeholder="chips.length ? 'Add more people' : 'Add people by name or email'"
            :value="text"
            @keydown="onKeyDown"
            @input="onInput"
            @focusout="
              left($event, () => {
                shut = true;
                armed = false;
              })
            "
            @focusin="shut = false"
          />
          <div class="uv-shar-opts" :id="`${id}-opts`" role="listbox" aria-label="Suggestions" :hidden="!options.length">
            <div
              v-for="(o, i) in options"
              :key="o.email"
              :id="`${id}-${i}`"
              class="uv-shar-row"
              role="option"
              :aria-selected="i === at"
              @pointermove="i !== at && (at = i)"
              @pointerdown="(e) => e.preventDefault()"
              @click="pick(o)"
            >
              <RichText
                :of="
                  () =>
                    row(
                      o,
                      o.name
                        ? fromOf(o) < 0
                          ? o.name
                          : () => [
                              o.name!.slice(0, fromOf(o)),
                              h('mark', [o.name!.slice(fromOf(o), fromOf(o) + q.length)]),
                              o.name!.slice(fromOf(o) + q.length),
                            ]
                        : `Invite ${o.email}`,
                    )
                "
              />
            </div>
          </div>
        </div>
        <RichText :of="() => roleSelect(role, 'Access for the people you invite', (next) => (role = next))" /><button
          type="button"
          class="uv-shar-btn"
          data-main="true"
          :disabled="!chips.length && !valid.test(q)"
          @click="invite"
        >
          Invite<template v-if="chips.length > 1">{{ ` ${chips.length}` }}</template>
        </button>
      </div>
      <p class="uv-shar-bad" :id="`${id}-bad`" role="alert" :hidden="!bad">{{ bad }}</p>
      <span class="uv-shar-vh" aria-live="polite"
        ><template v-if="armed && chips.length">{{
          `${chips.at(-1)!.name ?? chips.at(-1)!.email} selected. Press Backspace again to remove.`
        }}</template></span
      >
      <div v-if="chips.length" class="uv-shar-more">
        <textarea
          aria-label="Message"
          placeholder="Add a message (optional)"
          :value="message"
          @input="(e) => (message = (e.target as HTMLTextAreaElement).value)"
        ></textarea
        ><label
          ><input type="checkbox" :checked="notify" @change="(e) => (notify = (e.target as HTMLInputElement).checked)" />Notify people by email</label
        >
      </div>
      <h3 :id="`${id}-people`">
        People with access <small>{{ shown.length }}</small>
      </h3>
      <ul :aria-labelledby="`${id}-people`">
        <li v-for="(p, i) in shown" :key="p.email" :class="people.some((x) => x.email === p.email) ? 'uv-shar-row' : 'uv-shar-row uv-shar-new'">
          <RichText :of="() => row(p)" /><small v-if="p.role === 'owner'">Owner</small
          ><template v-else
            ><RichText
              :of="
                () =>
                  roleSelect(
                    p.role as Role,
                    `Access for ${p.name ?? p.email}`,
                    (r) =>
                      void run(
                        (l) => l.map((x) => (x.email === p.email ? { ...x, role: r } : x)),
                        () => onRole(p.email, r),
                        `${p.name ?? p.email} ${roles[r].toLowerCase()}`,
                      ),
                  )
              " /><button
              type="button"
              class="uv-shar-x"
              :aria-label="`Remove ${p.name ?? p.email}`"
              title="Remove access"
              @click="(e) => remove(p, i, (e.currentTarget as HTMLButtonElement).closest('li')!)"
            >
              <Icon :d="cross" /></button
          ></template>
        </li>
      </ul>
      <h3>General access</h3>
      <div class="uv-shar-row">
        <span
          class="uv-shar-pic"
          aria-hidden="true"
          :style="
            { none: undefined, org: { background: '#eef1f9', color: 'var(--_a)' }, link: { background: '#e3f0e8', color: 'var(--_ok)' } }[now.scope]
          "
          ><Icon :d="icons[now.scope]"
        /></span>
        <div class="uv-shar-who">
          <select
            :value="now.scope"
            aria-label="General access"
            @change="(e) => setAccess({ ...now, scope: (e.target as HTMLSelectElement).value as Access['scope'] })"
          >
            <option v-for="[value, label] in Object.entries(scopes)" :key="value" :value="value">{{ label }}</option></select
          ><small data-wrap="true">{{
            now.scope === "none"
              ? "Only people with access can open the link"
              : `${now.scope === "org" ? `Everyone at ${orgName}` : "Everyone on the internet"} with the link ${roles[now.role].toLowerCase()}`
          }}</small>
        </div>
        <RichText
          v-if="now.scope !== 'none'"
          :of="() => roleSelect(now.role, 'Access with the link', (r) => setAccess({ ...now, role: r }), now.scope === 'link' ? 'edit' : undefined)"
        />
      </div>
    </div>
    <div class="uv-shar-note" role="status">
      <template v-if="note && !note.failed">{{ note.text }}<button v-if="note.undo" type="button" @click="note.undo">Undo</button></template>
    </div>
    <div class="uv-shar-note" role="alert">
      <template v-if="note?.failed">{{ note.text }}</template>
    </div>
    <div class="uv-shar-foot">
      <button type="button" class="uv-shar-btn" :data-done="copied || undefined" @click="copy">
        <Icon :key="String(copied)" :d="copied ? tick : chain" /><span aria-live="polite">{{ copied ? "Link copied" : "Copy link" }}</span></button
      ><button
        type="button"
        class="uv-shar-btn"
        data-main="true"
        @click="
          async () => {
            if (await invite()) onOpenChange(false);
          }
        "
      >
        Done
      </button>
    </div>
  </dialog>
</template>
