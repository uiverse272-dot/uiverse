<script lang="ts">
  /**
   * Notification center. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <NotificationCenter {notices} onRead={(ids, read) => api.read(ids, read)} onReply={(id, text) => api.reply(id, text)} onSnooze={(id, option) => api.snooze(id, option?.value)} snoozeOptions={…} />
   *
   * You own `notices`: update them inside each callback, before its promise resolves. Until then the
   * change is already on screen; if the promise rejects it is taken back and the error's message is shown.
   * Put new ones first: the bell bumps and they slide in. The panel is a native popover, so it is never cut off.
   */
  import { flushSync, onMount, untrack } from "svelte";
  import { place, reason, type SnoozeOption, type Tab } from "./notification-center";
  import type { Change, Notice, Save } from "./types";
  import Icon from "./Icon.svelte";
  import Item from "./Item.svelte";
  import "./notification-center.css";

  let {
    notices,
    snoozeOptions,
    onRead,
    onReply,
    onSnooze,
    end,
  }: {
    notices: Notice[];
    snoozeOptions: SnoozeOption[];
    onRead: (ids: string[], read: boolean) => Promise<unknown>;
    onReply: (id: string, text: string) => Promise<unknown>;
    /** keep the notice and set `snoozed`; null brings it back */
    onSnooze: (id: string, option: SnoozeOption | null) => Promise<unknown>;
    /** the line under the last notice */
    end?: string;
  } = $props();

  const id = $props.id();
  let bell = $state<HTMLButtonElement>();
  let panel = $state<HTMLElement>();
  let menu = $state<HTMLDivElement>();
  let note = $state<HTMLDivElement>();
  let snoozeButton = null as HTMLButtonElement | null;
  let tab = $state<Tab>("all");
  let kept = $state.raw<string[]>([]);
  let seen = $state.raw(untrack(() => notices.map((n) => n.id)));
  let changes = $state.raw<Change[]>([]);
  let snoozing = $state("");
  let toast = $state.raw<{ text: string; undo?: () => void } | null>(null);

  const live = $derived(notices.map((n) => changes.reduce((x, c) => (c.ids.includes(n.id) ? { ...x, ...c.set } : x), n)).filter((n) => !n.snoozed));
  const unread = $derived(live.filter((n) => n.unread));
  const mentions = $derived(live.filter((n) => n.mention));
  const shown = $derived(tab === "all" ? live : tab === "mentions" ? mentions : live.filter((n) => n.unread || kept.includes(n.id)));
  const fresh = $derived(notices.filter((n) => !seen.includes(n.id)).length);

  onMount(() => {
    const fit = () => panel?.matches(":popover-open") && place(panel, bell!, 404, 400);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  });
  $effect(() => {
    if (!toast) return;
    const t = setInterval(() => {
      if (!note?.matches(":hover, :focus-within")) toast = null;
    }, 6000);
    return () => clearInterval(t);
  });

  const save: Save = async (ids, set, work) => {
    const change = { ids, set };
    changes = [...changes, change];
    try {
      await work();
      return "";
    } catch (e) {
      return reason(e);
    } finally {
      changes = changes.filter((c) => c !== change);
    }
  };
  const orSay = (message: Promise<string>) =>
    message.then((text) => {
      if (text) toast = { text };
    });
  function read(ids: string[], now: boolean) {
    if (tab === "unread" && ids.length === 1) kept = [...kept, ids[0]];
    return orSay(save(ids, { unread: !now }, () => onRead(ids, now)));
  }
  /* an undo shows at once too, but is sent only when the change it undoes has arrived */
  const after = (done: Promise<unknown>, ids: string[], set: Partial<Notice>, work: () => Promise<unknown>) => () =>
    void orSay(save(ids, set, () => done.then(work)));
  const toTab = () => panel?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  function readAll() {
    const ids = unread.map((n) => n.id);
    toast = { text: `Marked ${ids.length} as read`, undo: after(read(ids, true), ids, { unread: true }, () => onRead(ids, false)) };
    toTab(); /* the button is about to be disabled */
  }
  function snooze(option: SnoozeOption) {
    const which = snoozing;
    const items = [...panel!.querySelectorAll<HTMLElement>("article")],
      at = items.findIndex((el) => el.dataset.id === which);
    menu?.hidePopover();
    flushSync(() => {
      const done = orSay(save([which], { snoozed: true }, () => onSnooze(which, option)));
      toast = { text: `Snoozed until ${option.until}`, undo: after(done, [which], { snoozed: false }, () => onSnooze(which, null)) };
    });
    const next = items[at + 1] ?? items[at - 1];
    if (next) next.focus();
    else toTab();
  }
  function go(next: Tab) {
    tab = next;
    kept = [];
    seen = notices.map((n) => n.id);
  }
  function onTabKey(e: KeyboardEvent) {
    const all: Tab[] = ["all", "mentions", "unread"],
      flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
      step = { ArrowRight: flip, ArrowLeft: -flip }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (all.indexOf(tab) + step + 3) % 3;
    go(all[i]);
    ((e.currentTarget as HTMLElement).children[i] as HTMLElement).focus();
  }
  function onMenuKey(e: KeyboardEvent) {
    const items = [...(e.currentTarget as HTMLElement).querySelectorAll("button")],
      i = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
    if (e.key === "Tab") menu?.hidePopover();
    if (to === undefined) return;
    e.preventDefault();
    items.at(to % items.length)?.focus();
  }

  const blank = $derived(
    {
      all: ["Nothing here right now", "Snoozed notifications come back on their own. New ones will show up here."],
      mentions: ["No mentions", "When someone mentions you in a comment, it lands here."],
      unread: ["You're all caught up", "Every notification has been read. Enjoy the calm water."],
    }[tab],
  );
</script>

<div class="uv-nctr">
  <button bind:this={bell} type="button" class="uv-nctr-bell" popovertarget={`${id}-panel`}>
    <Icon d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4" />{#if unread.length}{#key fresh}<i data-new={fresh || undefined} aria-hidden="true">
          {unread.length > 9 ? "9+" : unread.length}
        </i>{/key}{/if}<span class="uv-nctr-vh">
      Notifications<span aria-live="polite">
        {#if unread.length}{`, ${unread.length} unread`}{/if}
      </span>
    </span>
  </button>
  <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
  <section
    bind:this={panel}
    id={`${id}-panel`}
    popover="auto"
    role="dialog"
    aria-labelledby={`${id}-title`}
    class="uv-nctr-panel"
    onbeforetoggle={(e) => {
      if (e.target === e.currentTarget && e.newState === "open") {
        place(e.currentTarget, bell!, 404, 400);
        seen = notices.map((n) => n.id);
      }
    }}
  >
    <div class="uv-nctr-top">
      <h2 id={`${id}-title`}>Notifications</h2>
      <button type="button" disabled={!unread.length} onclick={readAll}><Icon d="m2.5 12.5 4 4 8-9M11.5 16l.5.5 9-9.5" />Mark all as read</button>
    </div>
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div class="uv-nctr-tabs" role="tablist" aria-label="Filter notifications" onkeydown={onTabKey}>
      {#each [["all", "All", 0], ["mentions", "Mentions", mentions.filter((n) => n.unread).length], ["unread", "Unread", unread.length]] as const as [key, label, n] (key)}<button
          type="button"
          role="tab"
          id={`${id}-${key}`}
          aria-controls={`${id}-list`}
          aria-selected={tab === key}
          tabindex={tab === key ? 0 : -1}
          onclick={() => go(key)}
        >
          {label}{#if n}<small>{n}</small>{/if}
        </button>{/each}
    </div>
    <div
      class="uv-nctr-list"
      id={`${id}-list`}
      role="tabpanel"
      aria-labelledby={`${id}-${tab}`}
      onscroll={() => menu?.matches(":popover-open") && place(menu, snoozeButton!, 200, 150)}
    >
      {#each [...new Set(shown.map((n) => n.group))] as group (group)}<div role="group" aria-label={group}>
          <h3>{group}</h3>
          {#each shown.filter((n) => n.group === group) as n (n.id)}<div class="uv-nctr-row" data-new={!seen.includes(n.id) || undefined}>
              <Item
                {n}
                {save}
                onRead={(now) => read([n.id], now)}
                onReply={(text) => onReply(n.id, text)}
                menuId={`${id}-menu`}
                held={snoozing === n.id}
                onSnooze={(e) => {
                  snoozeButton = e.currentTarget as HTMLButtonElement;
                  snoozing = n.id;
                }}
              />
            </div>{/each}
        </div>{/each}{#if shown.length}{#if end}<p class="uv-nctr-end">{end}</p>{/if}{:else}<div class="uv-nctr-empty">
          <svg viewBox="0 0 168 104" aria-hidden="true">
            <path
              d="M14 82c9 0 9-4 18-4s9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4M52 66h66l-9 12H61zM84 66V14M82 24C72 34 66 48 64 62h18zM86 62h22M86 18v44M142 22a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
            /><path d="M86 18c12 12 20 28 22 44" stroke="var(--_a)" />
          </svg><b>{blank[0]}</b>
          <p>{blank[1]}</p>
        </div>{/if}
    </div>
    <div role="status" bind:this={note}>
      {#if toast}<div class="uv-nctr-toast">
          {toast.text}{#if toast.undo}<button
              type="button"
              onclick={() => {
                const wasToast = toast;
                toTab();
                toast = null;
                wasToast!.undo?.();
              }}
            >
              Undo
            </button>{/if}
        </div>{/if}
    </div>
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div
      bind:this={menu}
      id={`${id}-menu`}
      popover="auto"
      role="menu"
      aria-labelledby={`${id}-until`}
      class="uv-nctr-menu"
      onkeydown={onMenuKey}
      onbeforetoggle={(e) => {
        if (e.newState === "open") place(e.currentTarget, snoozeButton!, 200, 150);
        /* browsers only do this for the outer popover */
        else if (e.currentTarget.contains(document.activeElement)) snoozeButton?.focus();
      }}
      ontoggle={(e) => {
        if (e.newState === "open") e.currentTarget.querySelector("button")?.focus();
        else snoozing = "";
      }}
    >
      <p id={`${id}-until`}>Snooze until</p>
      {#each snoozeOptions as o (o.value)}<button type="button" role="menuitem" tabindex={-1} onclick={() => snooze(o)}>
          {o.label}<small>{o.until}</small>
        </button>{/each}
    </div>
  </section>
</div>
