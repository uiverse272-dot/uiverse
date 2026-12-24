<script lang="ts">
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import AccessArt from "./AccessArt.svelte";
  import EmptyState from "./EmptyState.svelte";
  import Icon from "./Icon.svelte";
  import InboxArt from "./InboxArt.svelte";
  import OfflineArt from "./OfflineArt.svelte";
  import ProjectsArt from "./ProjectsArt.svelte";
  import SearchArt from "./SearchArt.svelte";
  import UploadArt from "./UploadArt.svelte";
  import "./empty-states.css";

  /* one invented team app in six moments; every name and file is a sample */
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const RETRY = "M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5";

  let tab = $state("Projects");
  let did = $state("");
  let tries = $state(0);
  let asked = $state(false);
  let sending = $state(false);
  const say = (text: string) => () => (did = text);
  const online = $derived(tries > 1);

  const states: Record<string, Rich> = $derived({
    Projects: Projects,
    Search: Search,
    Inbox: Inbox,
    Offline: Offline,
    Access: Access,
    Upload: Upload,
  });

  const action = { label: "Create project", icon: icon, onClick: say("Opened a new project") };
  const action2 = $derived(
    online
      ? undefined
      : {
          label: "Try again",
          icon: icon2,
          onClick: async () => {
            const wasTries = tries;
            await wait(1200);
            tries = wasTries + 1;
            if (!wasTries) throw new Error("Still no connection. Check your Wi-Fi, then try again.");
          },
        },
  );
  const action3 = {
    label: "Retry upload",
    icon: icon3,
    onClick: async () => {
      sending = true;
      await wait(1800);
      sending = false;
      throw new Error("The folder is full. Free some space, then retry.");
    },
  };
</script>

{#snippet icon()}<Icon d="M12 5v14M5 12h14" />{/snippet}

{#snippet Projects()}<EmptyState
    title="No projects yet"
    {action}
    secondary={{ label: "Start from a template", onClick: say("Opened the templates") }}
  >
    A project keeps a plan, its files and the people working on it in one place. Start one for whatever your team is doing next.{#snippet art()}<ProjectsArt
      />{/snippet}{#snippet note()}You can also press <kbd>N</kbd> anywhere.{/snippet}
  </EmptyState>{/snippet}

{#snippet Search()}<EmptyState
    title="No results for “finanse roadmap”"
    action={{ label: "Clear search", onClick: say("Cleared the search") }}
    suggestions={[
      { label: "Search for “finance roadmap”", hint: "“finanse” may be misspelled", onClick: say("Searched for “finance roadmap”") },
      { label: "Search every team", hint: "not just Design", onClick: say("Searched every team") },
    ]}
  >
    We looked through projects, docs and people in the Design team. A few things to try:{#snippet art()}<SearchArt />{/snippet}
  </EmptyState>{/snippet}

{#snippet Inbox()}<EmptyState title="Nothing needs you right now" action={{ label: "See what you cleared", onClick: say("Opened the cleared list") }}>
    Mentions, review requests and tasks assigned to you will land here.{#snippet art()}<InboxArt />{/snippet}
  </EmptyState>{/snippet}

{#snippet icon2()}<Icon d={RETRY} />{/snippet}

{#snippet Offline()}<EmptyState title={online ? "You’re back online" : "We can’t reach the server"} action={action2}>
    {online
      ? "Everything you changed while offline is saved to your team’s workspace."
      : "Your last 3 edits are saved on this device and will sync as soon as the connection returns."}{#snippet art()}<OfflineArt
        connected={online}
      />{/snippet}
  </EmptyState>{/snippet}

{#snippet Access()}<EmptyState
    title={asked ? "Request sent" : "You don’t have access to this board"}
    action={asked ? undefined : { label: "Request access", onClick: () => (asked = true) }}
    secondary={asked ? { label: "Withdraw request", onClick: () => (asked = false) } : undefined}
  >
    {asked
      ? "We’ll email you as soon as the owner answers."
      : "It belongs to the Finance team. Ask its owner and you’ll get an email as soon as she decides."}{#snippet art()}<AccessArt />{/snippet}
  </EmptyState>{/snippet}

{#snippet icon3()}<Icon d={RETRY} />{/snippet}

{#snippet Upload()}<EmptyState title={sending ? "Uploading site-survey.pdf" : "site-survey.pdf didn’t upload"} action={action3}>
    {sending
      ? "Keep this tab open until it finishes."
      : "The connection dropped at 64%. Nothing was saved, and the file is still on your computer."}{#snippet art()}<UploadArt
        busy={sending}
      />{/snippet}
  </EmptyState>{/snippet}

<div style="padding: 16px; border-radius: 16px; background: #e9e5dc; color: #22201d; font: 14px/1.5 'Avenir Next', 'Segoe UI', system-ui, sans-serif">
  <div role="group" aria-label="Show" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-bottom: 12px">
    {#each Object.keys(states) as k (k)}<button
        type="button"
        aria-pressed={k === tab}
        onclick={() => {
          tab = k;
          did = "";
        }}
        style="min-height: 36px; padding: 0 12px; border: 0; border-radius: 7px; color: inherit; font: inherit; font-weight: 500; cursor: pointer"
        style:background={k === tab ? "#fbfaf7" : "none"}
      >
        {k}
      </button>{/each}
  </div>
  <div style="display: grid; align-items: center; min-height: 430px; border-radius: 12px; background: #fbfaf7">
    {#key tab}<div><RichText of={states[tab]} /></div>{/key}
  </div>
  <p role="status" style="min-height: 21px; margin: 10px 0 0; text-align: center">{did}</p>
</div>
