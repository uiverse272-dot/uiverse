<script setup lang="ts">
/**
 * Signup wizard. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SignupWizard host="paperline.app" :works="works" :plans="plans" :check-address="isFree" @submit="(signup) => createAccount(signup)" />
 *
 * Enter goes on, Back keeps the answers, and a finished step can be opened again from the bar on top.
 * Beside the form, a sample invoice fills in with each answer. If `onSubmit` rejects, its message is
 * shown and nothing is lost. Check the address again on your server: someone may take it meanwhile.
 */
import { computed, h, ref, shallowRef, useId, useSlots, useTemplateRef } from "vue";
import {
  accents,
  type Check,
  initials,
  intros,
  isEmail,
  messageOf,
  type Plan,
  rules,
  type Signup,
  toAddress,
  verdicts,
  type Work,
} from "./signup-wizard";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import "./signup-wizard.css";

const {
  host,
  works,
  plans,
  checkAddress,
  onSubmit,
  colours = accents,
  steps = intros,
  start,
  terms,
  currency = "USD",
  locale = "en-US",
} = defineProps<{
  /** the address comes after it: paperline.app/fieldnotes */
  host: string;
  works: Work[];
  plans: Plan[];
  /** called when typing stops */
  checkAddress: (address: string, signal?: AbortSignal) => Promise<{ free: boolean; suggestions?: string[] }>;
  /** makes the account; a rejection is shown beside the button */
  onSubmit: (signup: Signup) => Promise<unknown>;
  colours?: [name: string, colour: string][];
  /** the name, title and note of the four steps */
  steps?: [step: string, title: string, note: string][];
  /** answers known beforehand, such as the email */
  start?: Partial<Signup>;
  /** under the password: your terms */
  terms?: Rich;
  /** shown when it is done: where to go next */

  currency?: string;
  locale?: string;
}>();
/* what was given as a slot, for the parts drawn in this script */
const slots = useSlots();

const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const data = shallowRef<Signup>({
  email: "",
  password: "",
  name: "",
  address: "",
  colour: colours[0][1],
  work: "",
  plan: "",
  yearly: true,
  invites: [],
  ...start,
});
const step = ref(0);
const reached = ref(0);
const back = ref(false);
const tried = ref(false);
const ownAddress = ref(Boolean(start?.address));
const check = shallowRef<Check | null>(null);
const draft = ref("");
const note = ref("");
const busy = ref("");
const failed = ref("");
const shown = ref(false);

const made = computed(() => data.value);
const address = computed(() => made.value.address);
const set = (patch: Partial<Signup>) => (data.value = { ...data.value, ...patch });
const work = computed(() => works.find((w) => w.id === data.value.work));
const plan = computed(() => plans.find((p) => p.id === (data.value.plan || work.value?.plan)) ?? plans[0]);
const done = computed(() => step.value === steps.length);
const valid = computed(() => data.value.invites.filter(isEmail));
const checked = computed(() => (check.value?.address === address.value ? check.value : null));
const met = computed(() => rules.map(([, , test]) => test.test(data.value.password)));
const missing = computed(() => rules.filter((_, i) => !met.value[i]).map((r) => r[1]));
const score = computed(() =>
  !data.value.password ? 0 : Math.max(1, met.value[0] ? met.value.filter(Boolean).length : Math.min(2, met.value.filter(Boolean).length)),
);
const money = (n: number, digits = 2) =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
const total = computed(() => work.value?.items.reduce((sum, [, count, price]) => sum + count * price, 0) ?? 0);
const look = async (signal?: AbortSignal): Promise<Check> => {
  try {
    return { address: address.value, ...(await checkAddress(address.value, signal)) };
  } catch (e) {
    return { address: address.value, error: messageOf(e) };
  }
};
useEffect(() => {
  if (address.value.length < 3) return;
  const stop = new AbortController();
  const timer = setTimeout(async () => {
    const found = await look(stop.signal);
    if (!stop.signal.aborted) check.value = found;
  }, 400);
  return () => {
    clearTimeout(timer);
    stop.abort();
  };
}, [address]);

/* a new step starts on its first field; the page itself never takes the focus */
let moved = false;
useEffect(() => {
  if (moved) form.value?.querySelector<HTMLElement>(".uv-wiz-step :is(input:checked, input:not([type=radio]), h2[tabindex])")?.focus();
  moved = false;
}, [step]);
function go(to: number) {
  moved = true;
  back.value = to < step.value;
  step.value = to;
  reached.value = Math.max(reached.value, to);
  tried.value = false;
  note.value = "";
  failed.value = "";
}

const problems = (at: number, found = checked.value): Record<string, string> => {
  const all: Record<string, string>[] = [
    {
      email: isEmail(data.value.email.trim()) ? "" : data.value.email ? "That doesn't look like a full email address." : "Add your email address.",
      password: score.value < 3 ? "Choose a stronger password." : "",
    },
    {
      name: data.value.name.trim().length < 2 ? "Add the name your clients know you by." : "",
      address: address.value.length < 3 ? "At least 3 characters." : (found?.error ?? (found?.free === false ? "Someone already has that one." : "")),
      work: work.value ? "" : "Pick the closest one. It sets up your invoice.",
    },
    {},
    {
      invite:
        valid.value.length < data.value.invites.length
          ? "Fix or remove the address in red."
          : valid.value.length > plan.value.seats
            ? `${plan.value.name} has ${plan.value.seats} ${plan.value.seats === 1 ? "seat" : "seats"}. Remove ${valid.value.length - plan.value.seats}, or go back and choose a larger plan.`
            : "",
    },
  ];
  return Object.fromEntries(Object.entries(all[at] ?? {}).filter(([, text]) => text));
};
const bad = computed(() => (tried.value ? problems(step.value) : {}));

async function next(e: SubmitEvent) {
  e.preventDefault();
  if (busy.value || done.value) return;
  if (step.value === 3 && draft.value.trim()) return addInvites(draft.value);
  failed.value = "";
  let found = checked.value;
  if (step.value === 1 && address.value.length > 2 && !found?.free) {
    busy.value = "Checking the address…";
    check.value = found = await look();
    busy.value = "";
  }
  /* the last step looks at all of them: an earlier one may have been changed since */
  const at = step.value < 3 ? step.value : ([0, 1, 2, 3].find((s) => Object.keys(problems(s)).length) ?? 3);
  const first = Object.keys(problems(at, found))[0];
  if (first) {
    if (at !== step.value) go(at);
    tried.value = true;
    return form.value?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }
  if (step.value < 3) return go(step.value + 1);
  busy.value = "Creating your workspace…";
  try {
    await onSubmit({ ...data.value, email: data.value.email.trim(), name: data.value.name.trim(), plan: plan.value.id });
    go(4);
  } catch (e) {
    failed.value = messageOf(e);
  }
  busy.value = "";
}
function addInvites(text: string) {
  const typed = [
      ...new Set(
        text
          .toLowerCase()
          .split(/[\s,;<>]+/)
          .filter(Boolean),
      ),
    ],
    fresh = typed.filter((e) => !data.value.invites.includes(e) && e !== data.value.email.trim().toLowerCase());
  set({ invites: [...data.value.invites, ...fresh] });
  draft.value = "";
  note.value = fresh.length < typed.length ? "That one is already in." : "";
}

const say = (name: string, hint: Rich = "", tone = "") =>
  h("p", { id: `${id}-${name}`, class: "uv-wiz-say", "data-tone": bad.value[name] ? "bad" : tone, "aria-live": "polite" }, [
    bad.value[name] || h(RichText, { of: hint }),
  ]);
const field = (name: string) => ({ name, id: `${id}-${name}-field`, "aria-invalid": Boolean(bad.value[name]), "aria-describedby": `${id}-${name}` });
const label = (name: string, text: Rich) => h("label", { class: "uv-wiz-label", for: `${id}-${name}-field` }, [h(RichText, { of: text })]);
const free = computed(() =>
  checked.value?.suggestions?.map(
    (s) => () =>
      h(
        "button",
        {
          key: s,
          type: "button",
          onClick: () => {
            ownAddress.value = true;
            set({ address: s });
          },
        },
        [s],
      ),
  ),
);
const addressSay = () =>
  address.value.length < 3
    ? "Clients pay you here."
    : !checked.value
      ? "Checking it's free…"
      : (checked.value.error ??
        (checked.value.free
          ? `${host}/${address.value} is yours if you want it.`
          : ["Someone already has that one.", free.value?.length ? [" These are free:", h("br"), h(RichText, { of: free.value })] : null]));

const panels = computed(() => [
  () => [
    h("div", [
      label("email", "Work email"),
      h("div", { class: "uv-wiz-box", "data-bad": bad.value.email }, [
        h("input", {
          ...field("email"),
          type: "email",
          autocomplete: "email",
          value: data.value.email,
          onInput: (e: Event) => set({ email: (e.target as HTMLInputElement).value }),
        }),
      ]),
      say("email"),
    ]),
    h("div", [
      label("password", "Password"),
      h("div", { class: "uv-wiz-box", "data-bad": bad.value.password }, [
        h("input", {
          ...field("password"),
          type: shown.value ? "text" : "password",
          autocomplete: "new-password",
          placeholder: "At least 10 characters",
          value: data.value.password,
          onInput: (e: Event) => set({ password: (e.target as HTMLInputElement).value }),
        }),
        h("button", { type: "button", "aria-label": "Show password", "aria-pressed": shown.value, onClick: () => (shown.value = !shown.value) }, [
          h(Icon, {
            d: `M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z${shown.value ? "M4 4l16 16" : ""}`,
          }),
        ]),
      ]),
      h("div", { class: "uv-wiz-meter", "aria-hidden": "true", style: { "--_c": verdicts[score.value][1] } }, [
        rules.map((_, i) => h("i", { key: i, "data-on": i < score.value || undefined })),
      ]),
      h("p", { id: `${id}-password`, class: "uv-wiz-say", "data-tone": bad.value.password && "bad", "aria-live": "polite" }, [
        h("b", [verdicts[score.value][0]]),
        score.value && missing.value.length ? `. ${score.value > 2 ? "Stronger with" : "Add"} ${missing.value.join(", ")}` : null,
      ]),
      h("ul", { class: "uv-wiz-rules" }, [
        rules.map(([text], i) =>
          h("li", { key: text, "data-met": met.value[i] || undefined }, [h(Icon, { d: "m5 12.500 4.500 4.500L19 7.500" }), text]),
        ),
      ]),
    ]),
    (slots.terms ?? terms) ? h("p", { class: "uv-wiz-say" }, [h(RichText, { of: slots.terms ?? terms })]) : null,
  ],
  () => [
    h("div", [
      label("name", "Business or trading name"),
      h("div", { class: "uv-wiz-box", "data-bad": bad.value.name }, [
        h("input", {
          ...field("name"),
          autocomplete: "organization",
          maxlength: 40,
          value: data.value.name,
          onInput: (e: Event) =>
            set({
              name: (e.target as HTMLInputElement).value,
              ...(ownAddress.value ? {} : { address: toAddress((e.target as HTMLInputElement).value).replace(/-$/, "") }),
            }),
        }),
      ]),
      bad.value.name ? say("name") : null,
    ]),
    h("div", [
      label("address", "Your address"),
      h("div", { class: "uv-wiz-box", "data-bad": bad.value.address ?? (checked.value?.free === false ? "" : undefined), dir: "ltr" }, [
        h("span", { "aria-hidden": "true" }, [host, "/"]),
        h("input", {
          ...field("address"),
          autocomplete: "off",
          autocapitalize: "none",
          spellcheck: false,
          value: address.value,
          onInput: (e: Event) => {
            ownAddress.value = (e.target as HTMLInputElement).value !== "";
            set({ address: toAddress((e.target as HTMLInputElement).value) });
          },
        }),
      ]),
      h(
        "div",
        {
          id: `${id}-address`,
          class: "uv-wiz-say",
          "aria-live": "polite",
          "data-tone": checked.value?.free ? "ok" : bad.value.address || checked.value ? "bad" : "",
        },
        [address.value.length < 3 && bad.value.address ? bad.value.address : addressSay()],
      ),
    ]),
    h("fieldset", { "aria-describedby": `${id}-work` }, [
      h("legend", { class: "uv-wiz-label" }, "What do you invoice for?"),
      h("div", { class: "uv-wiz-pick" }, [
        works.map((w) =>
          h("label", { key: w.id, class: "uv-wiz-tile" }, [
            h("input", { type: "radio", name: "work", value: w.id, checked: w.id === data.value.work, onChange: () => set({ work: w.id }) }),
            w.icon ? h(Icon, { d: w.icon }) : null,
            w.name,
          ]),
        ),
      ]),
      bad.value.work ? say("work") : null,
    ]),
    h("fieldset", [
      h("legend", { class: "uv-wiz-label" }, "Brand colour"),
      h("div", { class: "uv-wiz-dots" }, [
        colours.map(([name, c]) =>
          h("label", { key: c, title: name, style: { "--_c": c } }, [
            h("input", { type: "radio", name: "colour", "aria-label": name, checked: c === data.value.colour, onChange: () => set({ colour: c }) }),
          ]),
        ),
      ]),
    ]),
  ],
  () => [
    h("fieldset", { class: "uv-wiz-cycle", "aria-label": "Billing" }, [
      [false, true].map((y) =>
        h("label", { key: String(y) }, [
          h("input", { type: "radio", name: "yearly", checked: data.value.yearly === y, onChange: () => set({ yearly: y }) }),
          y ? "Yearly" : "Monthly",
        ]),
      ),
    ]),
    h("fieldset", { class: "uv-wiz-plans", "aria-label": "Plan" }, [
      plans.map((p) =>
        h("label", { key: p.id, class: "uv-wiz-tile" }, [
          h("input", { type: "radio", name: "plan", checked: p === plan.value, onChange: () => set({ plan: p.id }) }),
          h("b", [p.name, work.value?.plan === p.id ? h("small", ["Suits ", work.value.name.toLowerCase()]) : null]),
          h("strong", [money(data.value.yearly ? p.yearly : p.monthly, 0)]),
          h("small", [p.about]),
          h("small", "a month"),
        ]),
      ),
    ]),
  ],
  () =>
    h("div", { key: "team" }, [
      label("invite", ["Email addresses, ", valid.value.length, " of ", plan.value.seats, " on ", plan.value.name]),
      h(
        "div",
        {
          class: "uv-wiz-box uv-wiz-chips",
          "data-bad": bad.value.invite,
          onClick: (e: MouseEvent) =>
            e.target === (e.currentTarget as HTMLDivElement) && (e.currentTarget as HTMLDivElement).querySelector("input")?.focus(),
        },
        [
          data.value.invites.map((email) =>
            h("div", { key: email, class: "uv-wiz-chip", "data-bad": isEmail(email) ? undefined : "" }, [
              h("i", { class: "uv-wiz-face", "aria-hidden": "true" }, [initials(email)]),
              h("span", [email]),
              h(
                "button",
                {
                  type: "button",
                  "aria-label": `Remove ${email}`,
                  onClick: (e: MouseEvent) => {
                    (e.currentTarget as HTMLButtonElement).closest(".uv-wiz-box")?.querySelector("input")?.focus();
                    set({ invites: data.value.invites.filter((x) => x !== email) });
                  },
                },
                [h(Icon, { d: "M6 6l12 12M18 6 6 18" })],
              ),
            ]),
          ),
          h("input", {
            ...field("invite"),
            inputmode: "email",
            autocomplete: "off",
            autocapitalize: "none",
            spellcheck: false,
            placeholder: data.value.invites.length ? "Add another" : "name@company.com",
            value: draft.value,
            onInput: (e: Event) =>
              /[\s,;]$/.test((e.target as HTMLInputElement).value)
                ? addInvites((e.target as HTMLInputElement).value)
                : (draft.value = (e.target as HTMLInputElement).value),
            onFocusout: () => draft.value.trim() && addInvites(draft.value),
            onPaste: (e: ClipboardEvent) => {
              const text = e.clipboardData!.getData("text");
              if (/[\s,;]/.test(text.trim())) {
                e.preventDefault();
                addInvites(text);
              }
            },
            onKeydown: (e: KeyboardEvent) => {
              if (e.key === "Backspace" && !draft.value && data.value.invites.length) set({ invites: data.value.invites.slice(0, -1) });
            },
          }),
        ],
      ),
      say("invite", note.value || "Press Enter after each one, or paste a list."),
    ]),
]);

const url = computed(() => `${host}/${address.value || "…"}`);
const end = computed(
  () =>
    [
      "Continue",
      "Continue",
      `Continue with ${plan.value.name}`,
      valid.value.length ? `Send ${valid.value.length} ${valid.value.length === 1 ? "invite" : "invites"} and finish` : "Finish",
    ][step.value],
);
</script>

<template>
  <div class="uv-wiz">
    <div class="uv-wiz-in">
      <form ref="form" novalidate @submit="next">
        <ol class="uv-wiz-bar">
          <li v-for="([name], i) in steps" :key="name">
            <button
              type="button"
              :disabled="done || Boolean(busy) || i > reached"
              :aria-current="i === step ? 'step' : undefined"
              :data-done="i < step || undefined"
              @click="i !== step && go(i)"
            >
              {{ name }}
            </button>
          </li>
        </ol>
        <div :key="step" class="uv-wiz-step" role="group" :aria-labelledby="`${id}-title`" :data-back="back || undefined">
          <h2 :id="`${id}-title`" :tabindex="done ? -1 : undefined">{{ done ? "You're in." : steps[step][1] }}</h2>
          <p class="uv-wiz-lede">
            <template v-if="done"
              >{{ data.name }} is set up at <b>{{ url }}</b>.<template v-if="valid.length">{{
                ` ${valid.length} ${valid.length === 1 ? "invite is" : "invites are"} on the way.`
              }}</template></template
            ><template v-else>{{ steps[step][2] }}</template>
          </p>
          <template v-if="done"><slot /></template><RichText v-else :of="panels[step]" />
        </div>
        <div v-if="!done" class="uv-wiz-foot">
          <p v-if="failed" role="alert">{{ failed }}</p>
          <button v-if="step" type="button" :disabled="Boolean(busy)" @click="go(step - 1)">Back</button
          ><button type="submit" :aria-busy="Boolean(busy)">
            <span aria-live="polite">{{ busy || end }}</span>
          </button>
        </div>
      </form>
      <div class="uv-wiz-see" aria-hidden="true" :style="{ '--_c': data.colour }">
        <div class="uv-wiz-win">
          <div>
            <i class="uv-wiz-logo" style="font-style: normal">{{ [...data.name.trim()][0]?.toUpperCase() ?? "?" }}</i
            ><span style="flex: 1"
              ><b>{{ data.name }}</b
              ><small dir="ltr">{{ url }}</small></span
            ><i v-for="e in valid.slice(0, 3)" :key="e" class="uv-wiz-face">{{ initials(e) }}</i
            ><span class="uv-wiz-tag">{{ reached > 1 ? plan.name : "Trial" }}</span>
          </div>
          <section class="uv-wiz-inv">
            <h3>Invoice</h3>
            <small>INV-0001</small>
            <div class="uv-wiz-two">
              <div>
                <small>From</small><b>{{ data.name }}</b
                ><small
                  ><template v-if="isEmail(data.email)">{{ data.email }}</template></small
                >
              </div>
              <div>
                <small>Bill to</small><b>{{ work?.client }}</b
                ><small>{{ work?.place }}</small>
              </div>
            </div>
            <table :key="data.work">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, i) in work?.items ?? [null, null, null]" :key="i">
                  <td>{{ item?.[0] }}</td>
                  <td>{{ item?.[1] }}</td>
                  <td>
                    <template v-if="item">{{ money(item[1] * item[2]) }}</template>
                  </td>
                </tr>
              </tbody>
            </table>
            <p class="uv-wiz-sum">
              <b>Total due</b><strong>{{ work ? money(total) : "—" }}</strong
              ><span>{{ reached > 1 && !plan.monthly ? "Pay by transfer" : "Pay by card" }}</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
