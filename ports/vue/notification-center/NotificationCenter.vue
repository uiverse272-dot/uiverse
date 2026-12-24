<script setup lang="ts">
/**
 * Notification center. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <NotificationCenter :notices="notices" @read="(ids, read) => api.read(ids, read)" @reply="(id, text) => api.reply(id, text)" @snooze="(id, option) => api.snooze(id, option?.value)" :snooze-options="…" />
 *
 * You own `notices`: update them inside each callback, before its promise resolves. Until then the
 * change is already on screen; if the promise rejects it is taken back and the error's message is shown.
 * Put new ones first: the bell bumps and they slide in. The panel is a native popover, so it is never cut off.
 */
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef } from "vue";
import { place, reason, type SnoozeOption, type Tab } from "./notification-center";
import type { Change, Notice, Save } from "./types";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import Item from "./Item.vue";
import "./notification-center.css";

const { notices, snoozeOptions, onRead, onReply, onSnooze, end } = defineProps<{
  notices: Notice[];
  snoozeOptions: SnoozeOption[];
  onRead: (ids: string[], read: boolean) => Promise<unknown>;
  onReply: (id: string, text: string) => Promise<unknown>;
  /** keep the notice and set `snoozed`; null brings it back */
  onSnooze: (id: string, option: SnoozeOption | null) => Promise<unknown>;
  /** the line under the last notice */
  end?: string;
}>();

const id = useId();
const bell = useTemplateRef<HTMLButtonElement>("bell");
const panel = useTemplateRef<HTMLElement>("panel");
const menu = useTemplateRef<HTMLDivElement>("menu");
const note = useTemplateRef<HTMLDivElement>("note");
let snoozeButton = null as HTMLButtonElement | null;
const tab = ref<Tab>("all");
const kept = shallowRef<string[]>([]);
const seen = shallowRef(notices.map((n) => n.id));
const changes = shallowRef<Change[]>([]);
const snoozing = ref("");
const toast = shallowRef<{ text: string; undo?: () => void } | null>(null);

const live = computed(() =>
  notices.map((n) => changes.value.reduce((x, c) => (c.ids.includes(n.id) ? { ...x, ...c.set } : x), n)).filter((n) => !n.snoozed),
);
const unread = computed(() => live.value.filter((n) => n.unread));
const mentions = computed(() => live.value.filter((n) => n.mention));
const shown = computed(() =>
  tab.value === "all" ? live.value : tab.value === "mentions" ? mentions.value : live.value.filter((n) => n.unread || kept.value.includes(n.id)),
);
const fresh = computed(() => notices.filter((n) => !seen.value.includes(n.id)).length);

useEffect(() => {
  const fit = () => panel.value?.matches(":popover-open") && place(panel.value, bell.value!, 404, 400);
  addEventListener("resize", fit);
  return () => removeEventListener("resize", fit);
});
useEffect(() => {
  if (!toast.value) return;
  const t = setInterval(() => {
    if (!note.value?.matches(":hover, :focus-within")) toast.value = null;
  }, 6000);
  return () => clearInterval(t);
}, [toast]);

const save: Save = async (ids, set, work) => {
  const change = { ids, set };
  changes.value = [...changes.value, change];
  try {
    await work();
    return "";
  } catch (e) {
    return reason(e);
  } finally {
    changes.value = changes.value.filter((c) => c !== change);
  }
};
const orSay = (message: Promise<string>) =>
  message.then((text) => {
    if (text) toast.value = { text };
  });
function read(ids: string[], now: boolean) {
  if (tab.value === "unread" && ids.length === 1) kept.value = [...kept.value, ids[0]];
  return orSay(save(ids, { unread: !now }, () => onRead(ids, now)));
}
/* an undo shows at once too, but is sent only when the change it undoes has arrived */
const after = (done: Promise<unknown>, ids: string[], set: Partial<Notice>, work: () => Promise<unknown>) => () =>
  void orSay(save(ids, set, () => done.then(work)));
const toTab = () => panel.value?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
function readAll() {
  const ids = unread.value.map((n) => n.id);
  toast.value = { text: `Marked ${ids.length} as read`, undo: after(read(ids, true), ids, { unread: true }, () => onRead(ids, false)) };
  toTab(); /* the button is about to be disabled */
}
async function snooze(option: SnoozeOption) {
  const which = snoozing.value;
  const items = [...panel.value!.querySelectorAll<HTMLElement>("article")],
    at = items.findIndex((el) => el.dataset.id === which);
  menu.value?.hidePopover();
  (() => {
    const done = orSay(save([which], { snoozed: true }, () => onSnooze(which, option)));
    toast.value = { text: `Snoozed until ${option.until}`, undo: after(done, [which], { snoozed: false }, () => onSnooze(which, null)) };
  })();
  await nextTick();
  const next = items[at + 1] ?? items[at - 1];
  if (next) next.focus();
  else toTab();
}
function go(next: Tab) {
  tab.value = next;
  kept.value = [];
  seen.value = notices.map((n) => n.id);
}
function onTabKey(e: KeyboardEvent) {
  const all: Tab[] = ["all", "mentions", "unread"],
    flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
    step = { ArrowRight: flip, ArrowLeft: -flip }[e.key];
  if (!step) return;
  e.preventDefault();
  const i = (all.indexOf(tab.value) + step + 3) % 3;
  go(all[i]);
  ((e.currentTarget as HTMLElement).children[i] as HTMLElement).focus();
}
function onMenuKey(e: KeyboardEvent) {
  const items = [...(e.currentTarget as HTMLElement).querySelectorAll("button")],
    i = items.indexOf(document.activeElement as HTMLButtonElement);
  const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
  if (e.key === "Tab") menu.value?.hidePopover();
  if (to === undefined) return;
  e.preventDefault();
  items.at(to % items.length)?.focus();
}

const blank = computed(
  () =>
    ({
      all: ["Nothing here right now", "Snoozed notifications come back on their own. New ones will show up here."],
      mentions: ["No mentions", "When someone mentions you in a comment, it lands here."],
      unread: ["You're all caught up", "Every notification has been read. Enjoy the calm water."],
    })[tab.value],
);

const onClick = () => {
  const wasToast = toast.value;
  toTab();
  toast.value = null;
  wasToast!.undo?.();
};
const onBeforetoggle = (e: ToggleEvent) => {
  if (e.newState === "open") place(e.currentTarget as HTMLDivElement, snoozeButton!, 200, 150);
  /* browsers only do this for the outer popover */
  else if ((e.currentTarget as HTMLDivElement).contains(document.activeElement)) snoozeButton?.focus();
};
</script>

<template>
  <div class="uv-nctr">
    <button ref="bell" type="button" class="uv-nctr-bell" :popovertarget="`${id}-panel`">
      <Icon d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4" /><i
        v-if="unread.length"
        :key="fresh"
        :data-new="fresh || undefined"
        aria-hidden="true"
        >{{ unread.length > 9 ? "9+" : unread.length }}</i
      ><span class="uv-nctr-vh"
        >Notifications<span aria-live="polite"
          ><template v-if="unread.length">{{ `, ${unread.length} unread` }}</template></span
        ></span
      >
    </button>
    <section
      ref="panel"
      :id="`${id}-panel`"
      popover="auto"
      role="dialog"
      :aria-labelledby="`${id}-title`"
      class="uv-nctr-panel"
      @beforetoggle="
        (e) => {
          if (e.target === (e.currentTarget as HTMLElement) && e.newState === 'open') {
            place(e.currentTarget as HTMLElement, bell!, 404, 400);
            seen = notices.map((n) => n.id);
          }
        }
      "
    >
      <div class="uv-nctr-top">
        <h2 :id="`${id}-title`">Notifications</h2>
        <button type="button" :disabled="!unread.length" @click="readAll"><Icon d="m2.5 12.5 4 4 8-9M11.5 16l.5.5 9-9.5" />Mark all as read</button>
      </div>
      <div class="uv-nctr-tabs" role="tablist" aria-label="Filter notifications" @keydown="onTabKey">
        <button
          v-for="[key, label, n] in [
            ['all', 'All', 0],
            ['mentions', 'Mentions', mentions.filter((n) => n.unread).length],
            ['unread', 'Unread', unread.length],
          ] as const"
          :key="key"
          type="button"
          role="tab"
          :id="`${id}-${key}`"
          :aria-controls="`${id}-list`"
          :aria-selected="tab === key"
          :tabindex="tab === key ? 0 : -1"
          @click="go(key)"
        >
          {{ label }}<small v-if="n">{{ n }}</small>
        </button>
      </div>
      <div
        class="uv-nctr-list"
        :id="`${id}-list`"
        role="tabpanel"
        :aria-labelledby="`${id}-${tab}`"
        @scroll="menu?.matches(':popover-open') && place(menu, snoozeButton!, 200, 150)"
      >
        <div v-for="group in [...new Set(shown.map((n) => n.group))]" :key="group" role="group" :aria-label="group">
          <h3>{{ group }}</h3>
          <div v-for="n in shown.filter((n) => n.group === group)" :key="n.id" class="uv-nctr-row" :data-new="!seen.includes(n.id) || undefined">
            <Item
              :n="n"
              :save="save"
              @read="(now) => read([n.id], now)"
              @reply="(text) => onReply(n.id, text)"
              :menu-id="`${id}-menu`"
              :held="snoozing === n.id"
              @snooze="
                (e) => {
                  snoozeButton = e.currentTarget as HTMLButtonElement;
                  snoozing = n.id;
                }
              "
            />
          </div>
        </div>
        <template v-if="shown.length"
          ><p v-if="end" class="uv-nctr-end">{{ end }}</p></template
        >
        <div v-else class="uv-nctr-empty">
          <svg viewBox="0 0 168 104" aria-hidden="true">
            <path
              d="M14 82c9 0 9-4 18-4s9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4M52 66h66l-9 12H61zM84 66V14M82 24C72 34 66 48 64 62h18zM86 62h22M86 18v44M142 22a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
            />
            <path d="M86 18c12 12 20 28 22 44" stroke="var(--_a)" /></svg
          ><b>{{ blank[0] }}</b>
          <p>{{ blank[1] }}</p>
        </div>
      </div>
      <div role="status" ref="note">
        <div v-if="toast" class="uv-nctr-toast">{{ toast.text }}<button v-if="toast.undo" type="button" @click="onClick">Undo</button></div>
      </div>
      <div
        ref="menu"
        :id="`${id}-menu`"
        popover="auto"
        role="menu"
        :aria-labelledby="`${id}-until`"
        class="uv-nctr-menu"
        @keydown="onMenuKey"
        @beforetoggle="onBeforetoggle"
        @toggle="
          (e) => {
            if (e.newState === 'open') (e.currentTarget as HTMLDivElement).querySelector('button')?.focus();
            else snoozing = '';
          }
        "
      >
        <p :id="`${id}-until`">Snooze until</p>
        <button v-for="o in snoozeOptions" :key="o.value" type="button" role="menuitem" :tabindex="-1" @click="snooze(o)">
          {{ o.label }}<small>{{ o.until }}</small>
        </button>
      </div>
    </section>
  </div>
</template>
