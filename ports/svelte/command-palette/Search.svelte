<script lang="ts">
  import { onMount } from "svelte";
  import { fuzzy } from "./command-palette";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { Command, CommandGroup } from "./types";
  import "./command-palette.css";

  let { groups, placeholder, empty, close }: { groups: CommandGroup[]; placeholder: string; empty?: (query: string) => Rich; close: () => void } =
    $props();

  const id = $props.id();
  let query = $state("");
  let at = $state(0);
  let input = $state<HTMLInputElement>();
  let list = $state<HTMLDivElement>();
  const q = $derived(query.trim());
  const found = $derived(
    groups
      .map((g) => ({
        name: g.name,
        items: g.items
          .flatMap((item) => {
            const m = fuzzy(item.label, q);
            return m ? [{ item, ...m }] : [];
          })
          .sort((a, b) => b.score - a.score),
      }))
      .filter((g) => g.items.length)
      .sort((a, b) => b.items[0].score - a.items[0].score),
  );
  const rows = $derived(found.flatMap((g) => g.items));

  onMount(() => input?.focus());
  $effect(() => {
    void [at, q];
    list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  });

  /* closed first, so the command can move the focus or open something of its own */
  const run = (c: Command) => {
    close();
    c.onSelect();
  };
</script>

<div>
  <div class="uv-cmd-field">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg><input
      bind:this={input}
      role="combobox"
      aria-expanded="true"
      aria-controls={`${id}-list`}
      aria-autocomplete="list"
      aria-label={placeholder}
      aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
      autocomplete="off"
      spellcheck={false}
      {placeholder}
      value={query}
      oninput={(e) => {
        query = e.currentTarget.value;
        at = 0;
      }}
      onkeydown={(e) => {
        const wasAt = at;

        const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (d) {
          e.preventDefault();
          if (rows.length) at = (wasAt + d + rows.length) % rows.length;
        } else if (e.key === "Enter" && rows[wasAt]) {
          e.preventDefault();
          run(rows[wasAt].item);
        }
      }}
    /><kbd>esc</kbd>
  </div>
  <div class="uv-cmd-list" id={`${id}-list`} role="listbox" aria-label="Results" bind:this={list}>
    {#each found as g (g.name)}<div role="group" aria-label={g.name}>
        <span aria-hidden="true">{g.name}</span>{#each g.items as row (row.item.label)}{const i = $derived(rows.indexOf(row))}
          <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
          <div
            id={`${id}-${i}`}
            class="uv-cmd-item"
            role="option"
            aria-selected={i === at}
            onpointermove={() => i !== at && (at = i)}
            onclick={() => run(row.item)}
          >
            {#if row.item.icon}<i aria-hidden="true"><RichText of={row.item.icon} /></i>{/if}<span>
              {#if row.hits.length}{#each [...row.item.label] as c, n}{#if row.hits.includes(n)}<mark>{c}</mark>{:else}{c}{/if}{/each}{:else}{row.item
                  .label}{/if}{#if row.item.note}<small>{row.item.note}</small>{/if}
            </span>{#if row.item.keys}<div>
                {#each row.item.keys as k (k)}<kbd>{k}</kbd>{/each}
              </div>{/if}
          </div>{/each}
      </div>{/each}{#if !rows.length}<div class="uv-cmd-empty" role="status">
        {#if empty?.(q) != null}<RichText of={empty?.(q)} />{:else}<b>Nothing called “{q}”</b>Try fewer letters.{/if}
      </div>{/if}
  </div>
  <div class="uv-cmd-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span></div>
</div>
