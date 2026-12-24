<script lang="ts">
  /**
   * Multi-select combobox. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <TagCombobox label="Skills" groups={[{ name: "Design", color: "#ef8f6b", options: ["Type"] }]}
   *     value={skills} onChange={(v) => (skills = v)} max={6} onCreate={(name) => save(name)} />
   *
   * Type to filter, Enter adds or removes, Backspace marks the last tag and then removes it.
   */
  import { type TagGroup } from "./tag-combobox";
  import Lit from "./Lit.svelte";
  import "./tag-combobox.css";

  let {
    label,
    hint,
    groups,
    value,
    onChange,
    max = Infinity,
    onCreate,
    placeholder = "Add one",
  }: {
    label: string;
    hint?: string;
    groups: TagGroup[];
    value: string[];
    onChange: (value: string[]) => void;
    max?: number;
    /** offers "Create …" when nothing matches exactly; add the new name to your groups here */
    onCreate?: (name: string) => void;
    placeholder?: string;
  } = $props();

  const id = $props.id();
  let query = $state("");
  let at = $state(0);
  let armed = $state(false);
  let input = $state<HTMLInputElement>();
  let list = $state<HTMLDivElement>();

  const q = $derived(query.trim());
  const full = $derived(value.length >= max);
  const found = $derived(
    groups.map((g) => ({ ...g, options: g.options.filter((o) => o.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.options.length),
  );
  const known = $derived(groups.some((g) => g.options.some((o) => o.toLowerCase() === q.toLowerCase())));
  const canCreate = $derived(Boolean(onCreate && q && !known));
  const rows = $derived([...found.flatMap((g) => g.options), ...(canCreate ? [q] : [])]);
  const active = $derived(Math.min(at, rows.length - 1));
  const color = (name: string) => groups.find((g) => g.options.includes(name))?.color ?? "var(--_a)";

  /* keep the active row in view; only a keyboard move can take it out */
  $effect(() => {
    void [active, q];
    list?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
  });

  function toggle(name: string) {
    const on = value.includes(name);
    if (!on && full) return;
    if (canCreate && name === q) onCreate?.(name);
    onChange(on ? value.filter((v) => v !== name) : [...value, name]);
    armed = false;
    if (query) {
      query = "";
      at = 0;
    }
  }
  function onKeyDown(e: KeyboardEvent) {
    const wasActive = active;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (rows.length) at = (wasActive + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (rows[wasActive]) toggle(rows[wasActive]);
    } else if (e.key === "Escape") query = "";
    else if (e.key === "Backspace" && !query && value.length) {
      if (armed) toggle(value[value.length - 1]);
      else armed = true;
    }
  }
</script>

{#snippet option(name: string, i: number, create = false)}{const on = $derived(value.includes(name))}
  <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
  <div
    id={`${id}-${i}`}
    class="uv-combo-opt"
    role="option"
    aria-selected={on}
    aria-disabled={full && !on}
    data-at={i === active || undefined}
    style:--c={color(name)}
    onpointermove={() => i !== active && (at = i)}
    onclick={() => toggle(name)}
  >
    <i></i><span>
      {#if create}{`Create “${name}”`}{:else}<Lit text={name} find={q} />{/if}
    </span><small>{create ? "New" : on ? "Added" : null}</small>
  </div>{/snippet}

<div class="uv-combo">
  <label for={id}>{label}</label>{#if hint}<p>{hint}</p>{/if}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="uv-combo-field" onclick={() => input?.focus()}>
    {#each value as v, i (v)}<span class="uv-combo-tag" data-armed={(armed && i === value.length - 1) || undefined} style:--c={color(v)}>
        <i></i>{v}<button type="button" aria-label={`Remove ${v}`} onclick={() => toggle(v)}>×</button>
      </span>{/each}<input
      bind:this={input}
      {id}
      role="combobox"
      aria-expanded="true"
      aria-controls={`${id}-list`}
      aria-autocomplete="list"
      aria-activedescendant={rows.length ? `${id}-${active}` : undefined}
      autocomplete="off"
      spellcheck={false}
      placeholder={value.length ? "" : placeholder}
      value={query}
      onkeydown={onKeyDown}
      oninput={(e) => {
        query = e.currentTarget.value;
        at = 0;
        armed = false;
      }}
    />
  </div>
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="uv-combo-list"
    id={`${id}-list`}
    role="listbox"
    aria-label={label}
    aria-multiselectable="true"
    bind:this={list}
    onmousedown={(e) => e.preventDefault()}
  >
    {#each found as g (g.name)}<div role="group" aria-label={g.name}>
        <span aria-hidden="true">{g.name}</span>{#each g.options as o}{@render option(o, rows.indexOf(o))}{/each}
      </div>{/each}{#if canCreate}{@render option(q, rows.length - 1, true)}{/if}
  </div>
  <div class="uv-combo-foot">
    <span role="status">
      {value.length}{#if max < Infinity}{` of ${max}`}{/if} added
    </span><button
      type="button"
      onclick={() => {
        onChange([]);
        input?.focus();
      }}
    >
      Clear
    </button>
  </div>
</div>
