<script setup lang="ts">
import { h, shallowRef } from "vue";
import { check } from "./notification-center";
import type { Notice } from "./types";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import NotificationCenter from "./NotificationCenter.vue";
import "./notification-center.css";

/* invented people, teams and amounts */
const at = "M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.5 6.9";
const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const board = () =>
  h("svg", { viewBox: "0 0 64 44", style: "width: 64px; height: 44px; border-radius: 4px; stroke: none", "aria-hidden": "true" }, [
    h("path", { fill: "#1f262d", d: "M0 0h64v44H0z" }),
    h("path", { fill: "#57c4f5", d: "M4 4h22v22H4z" }),
    h("path", { fill: "#e9dcc4", d: "M28 4h14v22H28z" }),
    h("path", { fill: "#2f5d50", d: "M44 4h16v10H44z" }),
    h("path", { fill: "#d9775f", d: "M44 16h16v10H44z" }),
    h("path", { fill: "#e9edf1", d: "M4 30h34v3H4z" }),
  ]);
const notices = shallowRef<Notice[]>([
  {
    id: "1",
    group: "Today",
    from: "Amara Nwosu",
    icon: () => h(Icon, { d: at }),
    title: () => [h("b", "Amara Nwosu"), " mentioned you in ", h("b", "EU rollout plan")],
    meta: "Launch · 12 min ago",
    unread: true,
    mention: true,
    canReply: true,
    quote: () => ["Looping in ", h("b", "@Rin"), ": can you confirm the rollout order for the EU workspaces before Thursday's standup?"],
  },
  {
    id: "2",
    group: "Today",
    from: "Mateo Rossi",
    icon: () => h(Icon, { d: "M9 3h6l-1 7h-4zM4 14h16v4H4zM6 21h12" }),
    title: () => [h("b", "Mateo Rossi"), " asked you to approve a payment"],
    meta: "Finance · 34 min ago",
    unread: true,
    card: { title: "Offsite venue deposit", note: "Lisbon, 14 to 16 May · due Friday", value: "€2,400.00" },
  },
  {
    id: "3",
    group: "Today",
    tone: "bad",
    icon: () => h(Icon, { d: "M12 4 21 19.5H3zM12 10v4.5M12 17.2v.1" }),
    title: () => [h("b", "Deploy failed"), " on production"],
    meta: "api-gateway · 1 hr ago",
    unread: true,
    text: "Build #4182 stopped at the migrate step after 42 s.",
    log: [
      { time: "12:04:51", text: "run migrations (14 pending)" },
      { time: "12:05:29", text: 'add_billing_region: column "region" already exists', bad: true },
      { time: "12:05:33", text: "step migrate exited with code 1", bad: true },
    ],
  },
  {
    id: "4",
    group: "Yesterday",
    from: "Leilani Kahale",
    icon: () => h(Icon, { d: "M14 3.5H6v17h12V7.5zM14 3.5v4h4" }),
    title: () => [h("b", "Leilani Kahale"), " shared a board with you"],
    meta: "Brand · Yesterday, 17:40",
    card: { title: "Harbor rebrand moodboard", note: "Board · 18 frames", picture: board, onOpen: () => {} },
  },
]);
const set = (id: string, to: Partial<Notice>) => (notices.value = notices.value.map((n) => (n.id === id ? { ...n, ...to } : n)));
/* stands in for your server */
const decide = (text: string, good: boolean) => async () => {
  await wait();
  set("2", {
    result: {
      text,
      good,
      onUndo: async () => {
        await wait();
        set("2", { result: undefined });
      },
    },
  });
};
const actions: Record<string, Notice["actions"]> = {
  2: [
    {
      label: "Approve",
      icon: () => h(Icon, { d: check }),
      primary: true,
      result: "You approved this just now",
      onSelect: decide("You approved this just now", true),
    },
    { label: "Decline", result: "You declined this just now", onSelect: decide("You declined this just now", false) },
  ],
  3: [
    {
      label: "Retry deploy",
      icon: () => h(Icon, { d: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4" }),
      onSelect: async () => {
        await wait(1500);
        throw new Error("The migrate step failed again.");
      },
    },
  ],
};
useEffect(() => {
  const t = setTimeout(
    () =>
      (notices.value = [
        {
          id: "6",
          group: "Today",
          from: "Kofi Mensah",
          icon: () => h(Icon, { d: at }),
          title: () => [h("b", "Kofi Mensah"), " mentioned you in ", h("b", "Billing migration")],
          meta: "Platform · Just now",
          unread: true,
          mention: true,
          canReply: true,
          quote: () => [h("b", "@Rin"), " the region column already exists in two shards. Can I drop it?"],
        },
        ...notices.value.filter((n) => n.id !== "6"),
      ]),
    5000,
  );
  return () => clearTimeout(t);
});

const onReply = async (id: string, text: string) => {
  await wait();
  if (text.includes("offline")) throw new Error("You are offline. Your reply is still here.");
  notices.value = notices.value.map((n: Notice) => (n.id === id ? { ...n, replies: [...(n.replies ?? []), text] } : n));
};
</script>

<template>
  <div
    style="
      display: flex;
      justify-content: flex-end;
      min-height: 300px;
      padding: 12px;
      border-radius: 16px;
      background: #0d1013;
      font-family: &quot;Avenir Next&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif;
    "
  >
    <NotificationCenter
      :notices="notices.map((n) => ({ ...n, actions: actions[n.id] }))"
      end="That is everything from the last 30 days."
      :snooze-options="[
        { label: '1 hour', until: '14:20', value: '1h' },
        { label: 'Tomorrow', until: 'Wed 09:00', value: '1d' },
        { label: 'Next week', until: 'Mon 09:00', value: '1w' },
      ]"
      @read="
        async (ids, read) => {
          await wait();
          ids.forEach((id) => set(id, { unread: !read }));
        }
      "
      @reply="onReply"
      @snooze="
        async (id, option) => {
          await wait();
          set(id, { snoozed: !!option });
        }
      "
    />
  </div>
</template>
