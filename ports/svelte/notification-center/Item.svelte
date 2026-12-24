<script lang="ts">
  import { check, clock, cross, ring } from "./notification-center";
  import RichText from "./RichText.svelte";
  import { bind } from "./rich";
  import type { Notice, Save } from "./types";
  import Icon from "./Icon.svelte";
  import "./notification-center.css";

  let {
    n,
    save,
    menuId,
    held,
    onRead,
    onReply,
    onSnooze,
  }: {
    n: Notice;
    save: Save;
    menuId: string;
    held: boolean;
    onRead: (read: boolean) => void;
    onReply: (text: string) => Promise<unknown>;
    onSnooze: (e: MouseEvent) => void;
  } = $props();

  let el = $state<HTMLElement>();
  const id = $props.id();
  let text = $state("");
  let log = $state(false);
  let busy = $state(false);
  let error = $state("");

  /* the pressed button is about to go, so the notice itself takes the focus */
  async function act(set: Partial<Notice>, work: () => Promise<unknown>) {
    el?.focus();
    error = "";
    busy = true;
    error = await save([n.id], set, work);
    busy = false;
  }
  async function reply(e: SubmitEvent) {
    e.preventDefault();
    const sent = text.trim();
    if (!sent) return;
    if (n.unread) onRead(true);
    text = "";
    error = "";
    const message = await save([n.id], { replies: [...(n.replies ?? []), sent] }, () => onReply(sent));
    error = message;
    if (message) text = text ? `${sent} ${text}` : sent;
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
</script>

{#snippet card()}{#if n.card}<RichText of={n.card.picture} /><span>
      {n.card.title}{#if n.card.note}<small>{n.card.note}</small>{/if}
    </span>{#if n.card.value}<b>{n.card.value}</b>{/if}{/if}{/snippet}

{#snippet Item2({ i, l }: { i: number; l: { time: string; text: string; bad?: boolean | undefined } })}<span>{l.time}</span>{/snippet}

{#snippet Item3({ i, l }: { i: number; l: { time: string; text: string; bad?: boolean | undefined } })}<div data-bad={l.bad || undefined}>
    {l.text}
  </div>{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<article
  bind:this={el}
  class="uv-nctr-item"
  data-id={n.id}
  data-unread={n.unread || undefined}
  tabindex={0}
  aria-labelledby={`${id}-line`}
  onkeydown={onKeyDown}
  onclick={(e) => {
    if (n.unread && !(e.target as Element).closest(".uv-nctr-tools")) onRead(true);
  }}
>
  <div class="uv-nctr-pic" data-tone={n.from ? undefined : (n.tone ?? "")} aria-hidden="true">
    {#if n.from}{n.from
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")}{#if n.icon}<span><RichText of={n.icon} /></span>{/if}{:else}<RichText of={n.icon} />{/if}
  </div>
  <div class="uv-nctr-body">
    <p class="uv-nctr-line" id={`${id}-line`}>
      <RichText of={n.title} />{#if n.unread}<span class="uv-nctr-vh">, unread</span>{/if}<small>{n.meta}</small>
    </p>
    {#if n.text}<p>{n.text}</p>{/if}{#if n.quote}<p class="uv-nctr-quote"><RichText of={n.quote} /></p>{/if}{#each n.replies as r, i}<p
        class="uv-nctr-said"
      >
        <b>You</b>{r}
      </p>{/each}{#if n.canReply}<form class="uv-nctr-reply" onsubmit={reply}>
        <input
          value={text}
          oninput={(e) => (text = e.currentTarget.value)}
          aria-label={`Reply to ${n.from}`}
          placeholder={`Reply to ${n.from?.split(" ")[0]}…`}
          autocomplete="off"
        /><button aria-label="Send reply" disabled={!text.trim()}><Icon d="M4 11.5 20.5 4 15.5 20.5l-3.5-6.5zM20.5 4l-8.5 10" /></button>
      </form>{/if}{#if n.card?.onOpen}<button type="button" class="uv-nctr-card" onclick={n.card.onOpen}>
        {@render card()}
      </button>{:else if n.card}<div class="uv-nctr-card">{@render card()}</div>{/if}{#if n.log && log}<div
        class="uv-nctr-log"
        id={`${id}-log`}
        dir="ltr"
      >
        {#each n.log as l, i}<RichText of={[bind(Item2, { i, l }), bind(Item3, { i, l })]} />{/each}
      </div>{/if}{#if n.result}<p class="uv-nctr-done" data-good={n.result.good || undefined}>
        <Icon d={n.result.good ? check : cross} />{n.result.text}{#if n.result.onUndo}<button
            type="button"
            onclick={() => act({ result: undefined }, n.result!.onUndo!)}
          >
            Undo
          </button>{/if}
      </p>{:else if busy}<div class="uv-nctr-wait" role="progressbar" aria-label="Working"></div>{:else if n.actions || n.log}<div
        class="uv-nctr-acts"
      >
        {#if n.log}<button type="button" aria-expanded={log} onclick={() => (log = !log)}>
            <Icon d="M3.5 5h17v14h-17zM7 10l3 2.5L7 15M12 15h5" />{log ? "Hide logs" : "View logs"}
          </button>{/if}{#each n.actions as a (a.label)}<button
            type="button"
            data-primary={a.primary || undefined}
            onclick={() => act(a.result ? { result: { text: a.result, good: a.primary } } : {}, a.onSelect)}
          >
            <RichText of={a.icon} />{a.label}
          </button>{/each}
      </div>{/if}{#if error}<p class="uv-nctr-bad" role="alert">{error}</p>{/if}
  </div>
  <div class="uv-nctr-tools" data-on={held || undefined}>
    <button
      type="button"
      aria-label={n.unread ? "Mark as read" : "Mark as unread"}
      title={n.unread ? "Mark as read" : "Mark as unread"}
      onclick={() => onRead(!!n.unread)}
    >
      <Icon d={n.unread ? check : ring} />
    </button><button type="button" aria-label="Snooze" title="Snooze" aria-haspopup="menu" popovertarget={menuId} onclick={onSnooze}>
      <Icon d={clock} />
    </button>
  </div>
</article>
