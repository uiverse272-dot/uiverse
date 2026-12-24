<script setup lang="ts">
import { h, ref, useId, useTemplateRef } from "vue";
import { check, clock, cross, ring } from "./notification-center";
import { RichText } from "./rich";
import type { Notice, Save } from "./types";
import Icon from "./Icon.vue";
import "./notification-center.css";

const { n, save, menuId, held, onRead, onReply, onSnooze } = defineProps<{
  n: Notice;
  save: Save;
  menuId: string;
  held: boolean;
  onRead: (read: boolean) => void;
  onReply: (text: string) => Promise<unknown>;
  onSnooze: (e: MouseEvent) => void;
}>();

const el = useTemplateRef<HTMLElement>("el");
const id = useId();
const text = ref("");
const log = ref(false);
const busy = ref(false);
const error = ref("");

/* the pressed button is about to go, so the notice itself takes the focus */
async function act(set: Partial<Notice>, work: () => Promise<unknown>) {
  el.value?.focus();
  error.value = "";
  busy.value = true;
  error.value = await save([n.id], set, work);
  busy.value = false;
}
async function reply(e: SubmitEvent) {
  e.preventDefault();
  const sent = text.value.trim();
  if (!sent) return;
  if (n.unread) onRead(true);
  text.value = "";
  error.value = "";
  const message = await save([n.id], { replies: [...(n.replies ?? []), sent] }, () => onReply(sent));
  error.value = message;
  if (message) text.value = text.value ? `${sent} ${text.value}` : sent;
}
function onKeyDown(e: KeyboardEvent) {
  if (e.target !== (e.currentTarget as HTMLElement)) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    return onRead(!!n.unread);
  }
  const items = [...(e.currentTarget as HTMLElement).closest('[role="tabpanel"]')!.querySelectorAll<HTMLElement>("article")],
    i = items.indexOf(e.currentTarget as HTMLElement);
  const to = { ArrowDown: i + 1, ArrowUp: Math.max(0, i - 1), Home: 0, End: items.length - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  items[to]?.focus();
}
const card = () =>
  n.card
    ? [
        h(RichText, { of: n.card.picture }),
        h("span", [n.card.title, n.card.note ? h("small", [n.card.note]) : null]),
        n.card.value ? h("b", [n.card.value]) : null,
      ]
    : null;
</script>

<template>
  <article
    ref="el"
    class="uv-nctr-item"
    :data-id="n.id"
    :data-unread="n.unread || undefined"
    :tabindex="0"
    :aria-labelledby="`${id}-line`"
    @keydown="onKeyDown"
    @click="
      (e) => {
        if (n.unread && !(e.target as Element).closest('.uv-nctr-tools')) onRead(true);
      }
    "
  >
    <div class="uv-nctr-pic" :data-tone="n.from ? undefined : (n.tone ?? '')" aria-hidden="true">
      <template v-if="n.from"
        >{{
          n.from
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
        }}<span v-if="n.icon"><RichText :of="n.icon" /></span></template
      ><RichText v-else :of="n.icon" />
    </div>
    <div class="uv-nctr-body">
      <p class="uv-nctr-line" :id="`${id}-line`">
        <RichText :of="n.title" /><span v-if="n.unread" class="uv-nctr-vh">, unread</span><small>{{ n.meta }}</small>
      </p>
      <p v-if="n.text">{{ n.text }}</p>
      <p v-if="n.quote" class="uv-nctr-quote"><RichText :of="n.quote" /></p>
      <p v-for="(r, i) in n.replies" :key="i" class="uv-nctr-said"><b>You</b>{{ r }}</p>
      <form v-if="n.canReply" class="uv-nctr-reply" @submit="reply">
        <input
          :value="text"
          @input="(e) => (text = (e.target as HTMLInputElement).value)"
          :aria-label="`Reply to ${n.from}`"
          :placeholder="`Reply to ${n.from?.split(' ')[0]}…`"
          autocomplete="off"
        /><button aria-label="Send reply" :disabled="!text.trim()"><Icon d="M4 11.5 20.5 4 15.5 20.5l-3.5-6.5zM20.5 4l-8.5 10" /></button>
      </form>
      <button v-if="n.card?.onOpen" type="button" class="uv-nctr-card" @click="n.card.onOpen"><RichText :of="card" /></button>
      <div v-else-if="n.card" class="uv-nctr-card"><RichText :of="card" /></div>
      <div v-if="n.log && log" class="uv-nctr-log" :id="`${id}-log`" dir="ltr">
        <RichText
          v-for="(l, i) in n.log"
          :key="i"
          :of="[() => h('span', { key: i }, [l.time]), () => h('div', { key: `${i}t`, 'data-bad': l.bad || undefined }, [l.text])]"
        />
      </div>
      <p v-if="n.result" class="uv-nctr-done" :data-good="n.result.good || undefined">
        <Icon :d="n.result.good ? check : cross" />{{ n.result.text
        }}<button v-if="n.result.onUndo" type="button" @click="act({ result: undefined }, n.result!.onUndo!)">Undo</button>
      </p>
      <div v-else-if="busy" class="uv-nctr-wait" role="progressbar" aria-label="Working"></div>
      <div v-else-if="n.actions || n.log" class="uv-nctr-acts">
        <button v-if="n.log" type="button" :aria-expanded="log" @click="log = !log">
          <Icon d="M3.5 5h17v14h-17zM7 10l3 2.5L7 15M12 15h5" />{{ log ? "Hide logs" : "View logs" }}</button
        ><button
          v-for="a in n.actions"
          :key="a.label"
          type="button"
          :data-primary="a.primary || undefined"
          @click="act(a.result ? { result: { text: a.result, good: a.primary } } : {}, a.onSelect)"
        >
          <RichText :of="a.icon" />{{ a.label }}
        </button>
      </div>
      <p v-if="error" class="uv-nctr-bad" role="alert">{{ error }}</p>
    </div>
    <div class="uv-nctr-tools" :data-on="held || undefined">
      <button
        type="button"
        :aria-label="n.unread ? 'Mark as read' : 'Mark as unread'"
        :title="n.unread ? 'Mark as read' : 'Mark as unread'"
        @click="onRead(!!n.unread)"
      >
        <Icon :d="n.unread ? check : ring" /></button
      ><button type="button" aria-label="Snooze" title="Snooze" aria-haspopup="menu" :popovertarget="menuId" @click="onSnooze">
        <Icon :d="clock" />
      </button>
    </div>
  </article>
</template>
