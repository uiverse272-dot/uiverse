<script setup lang="ts">
/**
 * Support chat. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SupportChat title="Harbor Help" :agent="agent" :messages="messages" :typing="typing" :starters="[`I've lost my card`]" @send="(text, file) => api.send(text, file)" />
 *
 * You own `messages`: add the sent one inside `onSend`, before its promise resolves, and add answers when
 * they arrive. A message is on screen from the moment it is sent; if the promise rejects it stays there with
 * the error's message and a way to try again. Answers that arrive while the panel is shut are counted on
 * the button. The widget is fixed to the corner of the window, or of the nearest box with `contain: layout`.
 */
import { computed, h, nextTick, ref, shallowRef, useId, useTemplateRef } from "vue";
import { arrow, back, bubble, clip, cross, down, type Draft, moods, page, reason, size, wave } from "./support-chat";
import { RichText, type Rich } from "./rich";
import type { ChatMessage } from "./types";
import { useEffect } from "./effect";
import Attached from "./Attached.vue";
import Icon from "./Icon.vue";
import Picture from "./Picture.vue";
import "./support-chat.css";

const {
  title,
  greeting = "Hello.",
  question = "What can we help you with?",
  intro,
  starters = [],
  agent,
  messages,
  typing = false,
  replies = [],
  onSend,
  ended = false,
  onEnd,
  onRate,
  onRestart,
  footnote,
  accept = "image/*,.pdf",
  maxFileSize = 10e6,
  day,
} = defineProps<{
  title: string;
  greeting?: string;
  question?: string;
  /** who is there and how fast they answer */
  intro?: Rich;
  /** first messages to pick from */
  starters?: string[];
  /** who is answering now; change it when a person takes over */
  agent: { name: string; note?: string };
  messages: ChatMessage[];
  typing?: boolean;
  /** answers to pick from, under the last message */
  replies?: string[];
  onSend: (text: string, file?: File) => Promise<unknown>;
  ended?: boolean;
  /** leave it out to hide the End button */
  onEnd?: () => Promise<unknown>;
  /** 1 to 5; leave it out to skip the rating */
  onRate?: (score: number, comment: string) => Promise<unknown>;
  /** clears `messages` and `ended` */
  onRestart?: () => void;
  footnote?: string;
  accept?: string;
  /** in bytes */
  maxFileSize?: number;
  /** the line above the first message */
  day?: string;
}>();

const id = useId();
const root = useTemplateRef<HTMLDivElement>("root");
const thread = useTemplateRef<HTMLDivElement>("thread");
const picker = shallowRef<HTMLInputElement | null>(null);
const setPicker = (el: unknown) => (picker.value = el as HTMLInputElement | null);
let next = 0;
let follow = true as boolean;
const open = ref(false);
const home = ref(!messages.length);
const seen = ref(messages.length);
const drafts = shallowRef<Draft[]>([]);
const text = ref("");
const file = shallowRef<File>();
const error = ref("");
const asking = ref(false);
const busy = ref(false);
const score = ref(0);
const comment = ref("");
const rated = ref(false);

const visible = computed(() => open.value && !home.value);
const missed = computed(() => (visible.value ? [] : messages.slice(seen.value).filter((m) => m.from !== "me" && m.from !== "note")));
const last = computed(() => messages.filter((m) => m.from !== "note").at(-1));
const says = (m: ChatMessage) => m.text ?? m.file?.name ?? "New message";

useEffect(() => {
  const el = thread.value;
  if (el && visible.value && follow) el.scrollTop = el.scrollHeight;
}, [visible, () => messages, drafts, () => typing, () => replies.length, () => ended]);

/* the field may only exist after the change is drawn */
async function show(change: () => void, target = "textarea") {
  change();
  await nextTick();
  root.value?.querySelector<HTMLElement>(`.uv-sup-panel ${target}`)?.focus({ preventScroll: true });
}
function shut() {
  open.value = false;
  if (!home.value) seen.value = messages.length;
  root.value?.querySelector<HTMLElement>(".uv-sup-launch")?.focus();
}
function toHome() {
  seen.value = messages.length;
  show(() => (home.value = true));
}
const drop = (d: Draft) => (drafts.value = drafts.value.filter((x) => x.key !== d.key));
async function send(words: string, attached?: File, key = ++next) {
  const draft: Draft = { key, text: words, file: attached };
  follow = true;
  drop(draft);
  drafts.value = [...drafts.value, draft];
  try {
    await onSend(words, attached);
    drop(draft);
  } catch (e) {
    drafts.value = drafts.value.map((x) => (x === draft ? { ...x, error: reason(e) } : x));
  }
}
function submit(e?: SubmitEvent) {
  e?.preventDefault();
  const words = text.value.trim();
  if (!words && !file.value) return;
  void send(words, file.value);
  show(() => {
    text.value = "";
    file.value = undefined;
    error.value = "";
    home.value = false;
  });
}
const say = (words: string) => {
  void send(words);
  show(() => (home.value = false));
};
function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    submit();
  }
}
function pick(f?: File) {
  if (!f) return;
  if (f.size > maxFileSize) {
    error.value = `${f.name} is ${size(f.size)}. The limit is ${size(maxFileSize)}.`;
    return;
  }
  error.value = "";
  show(() => (file.value = f));
}
async function attempt(work: () => Promise<unknown>, then: () => void) {
  busy.value = true;
  error.value = "";
  try {
    await work();
    then();
    thread.value?.focus();
  } catch (e) {
    error.value = reason(e);
  }
  busy.value = false;
}

const groups = computed(() => {
  const groups: ChatMessage[][] = [];
  for (const m of messages) {
    const g = groups.at(-1);
    if (g && g[0].from === m.from && m.from !== "note") g.push(m);
    else groups.push([m]);
  }
  return groups;
});
const mine = computed(() => messages.filter((m) => m.from === "me").at(-1));
const field = (label: string, placeholder: string, extra?: Rich) =>
  h("form", { class: "uv-sup-field", onSubmit: submit }, [
    h("textarea", {
      rows: 1,
      "aria-label": label,
      placeholder: placeholder,
      value: text.value,
      onInput: (e: Event) => (text.value = (e.target as HTMLTextAreaElement).value),
      onKeydown: onKeyDown,
    }),
    h(RichText, { of: extra }),
    h("button", { class: "uv-sup-ic uv-sup-send", "aria-label": "Send", disabled: !text.value.trim() && !file.value }, [h(Icon, { d: arrow })]),
  ]);
const alert = () => (error.value ? h("p", { class: "uv-sup-bad", role: "alert" }, [error.value]) : null);

const meOf = (g: ChatMessage[]) => g[0].from === "me";
</script>

<template>
  <div class="uv-sup" ref="root">
    <section
      :id="`${id}-panel`"
      class="uv-sup-panel"
      :data-open="open || undefined"
      role="dialog"
      :aria-label="title"
      @keydown="
        (e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            if (asking) show(() => (asking = false));
            else shut();
          }
        }
      "
    >
      <template v-if="home"
        ><div class="uv-sup-hero">
          <svg viewBox="0 0 380 46" preserveAspectRatio="none" aria-hidden="true"><path :d="`M0 16${wave}M0 32${wave}M0 46${wave}`" /></svg>
          <div>
            <span style="flex: 1">{{ title }}</span><button type="button" class="uv-sup-ic" aria-label="Close" @click="shut">
              <Icon :d="cross" />
            </button>
          </div>
          <h2>
            {{ greeting }}<span>{{ question }}</span>
          </h2>
          <p v-if="intro || $slots.intro">
            <slot name="intro"><RichText :of="intro" /></slot>
          </p>
        </div>
        <div class="uv-sup-home">
          <RichText v-if="!ended" :of="() => field('Start a conversation', 'Tell us in your own words')" />
          <div v-if="!(ended || last)" class="uv-sup-chips" role="group" aria-label="Start with">
            <button v-for="s in starters" :key="s" type="button" @click="say(s)">{{ s }}</button>
          </div>
          <button v-if="last" type="button" class="uv-sup-last" @click="show(() => (home = false), ended ? '.uv-sup-chat' : 'textarea')">
            <Picture :name="last.from === 'me' ? 'You' : last.from" /><span
              ><b
                >{{ last.from === "me" ? "Your conversation" : last.from }}<template v-if="missed.length">{{ `, ${missed.length} new` }}</template></b
              ><small>{{ says(last) }}</small></span
            >
          </button>
        </div></template
      ><template v-else
        ><div class="uv-sup-bar">
          <button type="button" class="uv-sup-ic" aria-label="Back" @click="toHome"><Icon :d="back" /></button><Picture :name="agent.name" />
          <div class="uv-sup-who">
            <b>{{ agent.name }}</b><small v-if="agent.note">{{ agent.note }}</small>
          </div>
          <button
            v-if="onEnd && !ended"
            type="button"
            class="uv-sup-ic"
            style="width: auto; padding: 0 10px"
            @click="show(() => (asking = true), '[data-keep]')"
          >
            End</button
          ><button type="button" class="uv-sup-ic" aria-label="Minimise" @click="shut"><Icon d="M6 12h12" /></button>
        </div>
        <div
          class="uv-sup-chat"
          ref="thread"
          role="log"
          aria-label="Conversation"
          :tabindex="0"
          @scroll="
            (e) => {
              const t = e.currentTarget as HTMLDivElement;
              follow = t.scrollHeight - t.scrollTop - t.clientHeight < 80;
            }
          "
        >
          <p v-if="day" class="uv-sup-day">{{ day }}</p>
          <template v-for="g in groups" :key="g[0].id"
            ><p v-if="g[0].from === 'note'" class="uv-sup-sys">
              <span>{{ g[0].text }}</span>
            </p>
            <div v-else class="uv-sup-grp" :data-me="meOf(g) || undefined">
              <template v-if="!meOf(g)"
                ><Picture :name="g[0].from" /><small
                  ><b>{{ g[0].from }}</b> · {{ g[0].time }}</small
                ></template
              ><template v-for="m in g" :key="m.id"
                ><div v-if="m.text || m.file" class="uv-sup-bub" dir="auto">
                  <Attached v-if="m.file" :name="m.file.name" :bytes="m.file.size" />{{ m.text }}
                </div>
                <div v-if="m.content" style="width: 100%"><RichText :of="m.content" /></div>
                <span v-if="m === mine && !drafts.length" class="uv-sup-rcpt" :style="{ color: m.read ? 'var(--_a)' : undefined }"
                  >{{ m.read ? "Read" : "Sent" }} {{ m.time }}</span
                ></template
              >
            </div></template
          >
          <div v-for="d in drafts" :key="d.key" class="uv-sup-grp" data-me="true">
            <div class="uv-sup-bub" :data-bad="d.error ? '' : undefined" dir="auto">
              <Attached v-if="d.file" :name="d.file.name" :bytes="d.file.size" />{{ d.text }}
            </div>
            <p v-if="d.error" class="uv-sup-bad">
              Not sent. {{ d.error
              }}<button
                type="button"
                @click="
                  () => {
                    root?.querySelector('textarea')?.focus();
                    void send(d.text, d.file, d.key);
                  }
                "
              >
                Try again
              </button>
            </p>
            <span v-else class="uv-sup-rcpt">Sending…</span>
          </div>
          <div v-if="typing" class="uv-sup-grp">
            <Picture :name="agent.name" />
            <div class="uv-sup-typing">
              <span class="uv-sup-vh">{{ agent.name }} is typing</span><i></i><i></i><i></i>
            </div>
          </div>
          <div v-else-if="replies.length && !ended" class="uv-sup-chips" role="group" aria-label="Suggested replies">
            <button v-for="r in replies" :key="r" type="button" @click="say(r)">{{ r }}</button>
          </div>
        </div>
        <div class="uv-sup-foot">
          <template v-if="ended"
            ><form
              v-if="onRate && !rated"
              @submit="
                (e) => {
                  e.preventDefault();
                  void attempt(
                    () => onRate(score, comment.trim()),
                    () => (rated = true),
                  );
                }
              "
            >
              <fieldset class="uv-sup-rate" :disabled="busy">
                <legend>How was this chat?</legend>
                <div class="uv-sup-faces">
                  <label v-for="([label, d], i) in moods" :key="label"
                    ><input type="radio" :name="`${id}-score`" :checked="score === i + 1" @change="score = i + 1" /><Icon
                      :d="`M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.5v.01M15 9.5v.01${d}`"
                    />{{ label }}</label
                  >
                </div>
                <template v-if="score">
                  <textarea
                    aria-label="Anything to add?"
                    placeholder="Anything to add? (optional)"
                    :value="comment"
                    @input="(e) => (comment = (e.target as HTMLTextAreaElement).value)"
                  ></textarea
                  ><button class="uv-sup-btn" data-main="true" style="width: 100%">{{ busy ? "Sending…" : "Send rating" }}</button></template
                >
              </fieldset>
            </form>
            <p v-else class="uv-sup-day" role="status">{{ rated ? "Thank you. Your rating was sent." : "This chat has ended." }}</p>
            <RichText :of="alert" /><button
              v-if="onRestart"
              type="button"
              class="uv-sup-btn"
              style="width: 100%"
              @click="
                () => {
                  onRestart();
                  show(() => {
                    home = true;
                    drafts = [];
                    seen = 0;
                    score = 0;
                    comment = '';
                    rated = false;
                    error = '';
                  });
                }
              "
            >
              Start a new conversation
            </button></template
          >
          <div v-else-if="asking" role="group" aria-label="End this chat?">
            <b>End this chat?</b><RichText :of="alert" />
            <div class="uv-sup-row">
              <button
                type="button"
                class="uv-sup-btn"
                data-keep="true"
                :disabled="busy"
                @click="
                  show(() => {
                    asking = false;
                    error = '';
                  })
                "
              >
                Keep chatting</button
              ><button type="button" class="uv-sup-btn" data-main="true" :disabled="busy" @click="attempt(onEnd!, () => (asking = false))">
                {{ busy ? "Ending…" : "End chat" }}
              </button>
            </div>
          </div>
          <template v-else
            ><div v-if="file" class="uv-sup-file">
              <Icon :d="page" /><b>{{ file.name }}</b
              >{{ size(file.size)
              }}<button type="button" class="uv-sup-ic" :aria-label="`Remove ${file.name}`" @click="show(() => (file = undefined))">
                <Icon :d="cross" />
              </button>
            </div>
            <RichText
              :of="
                () =>
                  field('Message', 'Write a message…', [
                    h('input', {
                      ref: setPicker,
                      type: 'file',
                      hidden: true,
                      accept: accept,
                      'aria-label': 'File',
                      onChange: (e: Event) => {
                        pick((e.target as HTMLInputElement).files?.[0]);
                        (e.target as HTMLInputElement).value = '';
                      },
                    }),
                    h('button', { type: 'button', class: 'uv-sup-ic', 'aria-label': 'Attach a file', onClick: () => picker?.click() }, [
                      h(Icon, { d: clip }),
                    ]),
                  ])
              "
            /><RichText :of="alert" />
            <p v-if="footnote" class="uv-sup-note">{{ footnote }}</p></template
          >
        </div></template
      >
    </section>
    <button
      v-if="missed.length && !open"
      :key="missed.at(-1)!.id"
      type="button"
      class="uv-sup-peek"
      :tabindex="-1"
      aria-hidden="true"
      @click="
        show(() => {
          open = true;
          home = false;
        })
      "
    >
      <Picture :name="missed.at(-1)!.from" /><span
        ><b>{{ missed.at(-1)!.from }}</b
        ><i>{{ says(missed.at(-1)!) }}</i></span
      ></button
    ><button
      type="button"
      class="uv-sup-launch"
      :aria-expanded="open"
      :aria-controls="`${id}-panel`"
      @click="
        () =>
          open
            ? shut()
            : show(() => {
                const wasMissed = missed;
                open = true;
                if (wasMissed.length) home = false;
              })
      "
    >
      <Icon :d="open ? down : bubble" /><span class="uv-sup-vh"
        >{{ title
        }}<span aria-live="polite"
          ><template v-if="missed.length">{{ `, ${missed.length} new. ${says(missed.at(-1)!)}` }}</template></span
        ></span
      ><b v-if="missed.length" :key="missed.length" aria-hidden="true">{{ missed.length }}</b>
    </button>
  </div>
</template>
