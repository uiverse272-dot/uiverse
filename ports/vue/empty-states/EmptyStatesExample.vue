<script setup lang="ts">
import { computed, h, ref } from "vue";
import { RichText, type Rich } from "./rich";
import AccessArt from "./AccessArt.vue";
import EmptyState from "./EmptyState.vue";
import Icon from "./Icon.vue";
import InboxArt from "./InboxArt.vue";
import OfflineArt from "./OfflineArt.vue";
import ProjectsArt from "./ProjectsArt.vue";
import SearchArt from "./SearchArt.vue";
import UploadArt from "./UploadArt.vue";
import "./empty-states.css";

/* one invented team app in six moments; every name and file is a sample */
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const RETRY = "M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5";

const tab = ref("Projects");
const did = ref("");
const tries = ref(0);
const asked = ref(false);
const sending = ref(false);
const say = (text: string) => () => (did.value = text);
const online = computed(() => tries.value > 1);

const states = computed<Record<string, Rich>>(() => ({
  Projects: () =>
    h(
      EmptyState,
      {
        art: h(ProjectsArt),
        title: "No projects yet",
        action: { label: "Create project", icon: h(Icon, { d: "M12 5v14M5 12h14" }), onClick: say("Opened a new project") },
        secondary: { label: "Start from a template", onClick: say("Opened the templates") },
        note: ["You can also press ", h("kbd", "N"), " anywhere."],
      },
      () => ["A project keeps a plan, its files and the people working on it in one place. Start one for whatever your team is doing next."],
    ),
  Search: () =>
    h(
      EmptyState,
      {
        art: h(SearchArt),
        title: "No results for “finanse roadmap”",
        action: { label: "Clear search", onClick: say("Cleared the search") },
        suggestions: [
          { label: "Search for “finance roadmap”", hint: "“finanse” may be misspelled", onClick: say("Searched for “finance roadmap”") },
          { label: "Search every team", hint: "not just Design", onClick: say("Searched every team") },
        ],
      },
      () => ["We looked through projects, docs and people in the Design team. A few things to try:"],
    ),
  Inbox: () =>
    h(
      EmptyState,
      { art: h(InboxArt), title: "Nothing needs you right now", action: { label: "See what you cleared", onClick: say("Opened the cleared list") } },
      () => ["Mentions, review requests and tasks assigned to you will land here."],
    ),
  Offline: () =>
    h(
      EmptyState,
      {
        art: h(OfflineArt, { connected: online.value }),
        title: online.value ? "You’re back online" : "We can’t reach the server",
        action: online.value
          ? undefined
          : {
              label: "Try again",
              icon: h(Icon, { d: RETRY }),
              onClick: async () => {
                const wasTries = tries.value;
                await wait(1200);
                tries.value = wasTries + 1;
                if (!wasTries) throw new Error("Still no connection. Check your Wi-Fi, then try again.");
              },
            },
      },
      () => [
        online.value
          ? "Everything you changed while offline is saved to your team’s workspace."
          : "Your last 3 edits are saved on this device and will sync as soon as the connection returns.",
      ],
    ),
  Access: () =>
    h(
      EmptyState,
      {
        art: h(AccessArt),
        title: asked.value ? "Request sent" : "You don’t have access to this board",
        action: asked.value ? undefined : { label: "Request access", onClick: () => (asked.value = true) },
        secondary: asked.value ? { label: "Withdraw request", onClick: () => (asked.value = false) } : undefined,
      },
      () => [
        asked.value
          ? "We’ll email you as soon as the owner answers."
          : "It belongs to the Finance team. Ask its owner and you’ll get an email as soon as she decides.",
      ],
    ),
  Upload: () =>
    h(
      EmptyState,
      {
        art: h(UploadArt, { busy: sending.value }),
        title: sending.value ? "Uploading site-survey.pdf" : "site-survey.pdf didn’t upload",
        action: {
          label: "Retry upload",
          icon: h(Icon, { d: RETRY }),
          onClick: async () => {
            sending.value = true;
            await wait(1800);
            sending.value = false;
            throw new Error("The folder is full. Free some space, then retry.");
          },
        },
      },
      () => [
        sending.value
          ? "Keep this tab open until it finishes."
          : "The connection dropped at 64%. Nothing was saved, and the file is still on your computer.",
      ],
    ),
}));
</script>

<template>
  <div
    style="
      padding: 16px;
      border-radius: 16px;
      background: #e9e5dc;
      color: #22201d;
      font:
        14px/1.5 &quot;Avenir Next&quot;,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <div role="group" aria-label="Show" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-bottom: 12px">
      <button
        v-for="k in Object.keys(states)"
        :key="k"
        type="button"
        :aria-pressed="k === tab"
        @click="
          () => {
            tab = k;
            did = '';
          }
        "
        style="min-height: 36px; padding: 0 12px; border: 0; border-radius: 7px; color: inherit; font: inherit; font-weight: 500; cursor: pointer"
        :style="{ background: k === tab ? '#fbfaf7' : 'none' }"
      >
        {{ k }}
      </button>
    </div>
    <div style="display: grid; align-items: center; min-height: 430px; border-radius: 12px; background: #fbfaf7">
      <div :key="tab"><RichText :of="states[tab]" /></div>
    </div>
    <p role="status" style="min-height: 21px; margin: 10px 0 0; text-align: center">{{ did }}</p>
  </div>
</template>
