<script lang="ts">
  import { untrack } from "svelte";
  import { away, isLetter, type SelectOption, type Shared, words } from "./select-dropdown";
  import { hold } from "./hold";
  import { toCss } from "./style";
  import Icon from "./Icon.svelte";
  import Popup from "./Popup.svelte";
  import "./select-dropdown.css";

  let {
    label,
    options = [],
    load,
    onCreate,
    search,
    name,
    required,
    disabled,
    placeholder = "Choose",
    hint,
    error,
    text,
    multi,
    value,
    initial,
    onChange,
  }: Shared & {
    multi: boolean;
    value?: string[];
    initial: string[];
    onChange: (values: string[]) => void;
  } = $props();

  const id = $props.id();
  const t = $derived({ ...words, ...text });
  let root = $state<HTMLDivElement>();
  let button = $state<HTMLButtonElement>();
  let chips = $state<HTMLDivElement>();
  let first = $state.raw(untrack(() => initial));
  let own = $state.raw(untrack(() => initial));
  let open = $state.raw<{ typed: string } | null>(null);
  let seen = $state.raw<SelectOption[]>([]);
  let missing = $state("");
  let fit = $state(Infinity);
  const picked = $derived(value ?? own);
  const known = $derived([...options, ...seen.filter((s) => !options.some((o) => o.value === s.value))]);
  const chosen = $derived(picked.map((v) => known.find((o) => o.value === v) ?? { value: v, label: v, note: "" }));
  const names = $derived(chosen.map((o) => o.label).join(", "));
  const problem = $derived(error ?? (picked.length ? "" : missing));

  $effect(() => (open ? away(root!, () => (open = null)) : undefined));
  $effect(() => {
    void first;
    const form = button?.form;
    const reset = () => {
      own = first;
      missing = "";
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  });
  /* chips that do not fit wrap out of sight; count them */
  $effect(() => {
    void names;
    if (!chips) return;
    const all = [...chips.children] as HTMLElement[];
    const watch = new ResizeObserver(() => (fit = all.filter((c) => c.offsetTop === all[0].offsetTop).length));
    watch.observe(chips.parentElement!);
    return () => watch.disconnect();
  });

  const set = (values: string[]) => {
    own = values;
    onChange(values);
  };
</script>

<div class="uv-sel" bind:this={root} data-bad={problem ? "" : undefined}>
  <div class="uv-sel-top">
    <label id={`${id}-label`} for={id}>{label}</label><small id={`${id}-need`}>{required ? t.required : t.optional}</small>
  </div>
  <div class="uv-sel-box">
    <button
      bind:this={button}
      {id}
      type="button"
      class="uv-sel-open"
      {disabled}
      aria-haspopup="listbox"
      aria-expanded={Boolean(open)}
      aria-labelledby={`${id}-label ${id}-value`}
      aria-describedby={`${id}-need ${id}-hint`}
      onclick={() => (open = open ? null : { typed: "" })}
      onkeydown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp" || isLetter(e)) {
          e.preventDefault();
          open = { typed: isLetter(e) ? e.key : "" };
        } else if (e.key === "Backspace" && multi) set(picked.slice(0, -1));
      }}
    >
      <span id={`${id}-value`} class={multi && names ? "uv-sel-sr" : undefined}>
        {#if !names}<i>{placeholder}</i>{:else if multi}{names}{:else}{names}
          {#if chosen[0].note}<small>{chosen[0].note}</small>{/if}{/if}
      </span>
    </button>{#if multi && names}<div class="uv-sel-chips">
        <div bind:this={chips}>
          {#each chosen as o, i (o.value)}<span class="uv-sel-chip" style={toCss(i < fit ? undefined : { visibility: "hidden" })}>
              <span>{o.label}</span><button
                type="button"
                tabindex={-1}
                {disabled}
                aria-label={`${t.remove} ${o.label}`}
                onclick={() => {
                  set(picked.filter((v) => v !== o.value));
                  button?.focus();
                }}
              >
                <Icon d="M6 6l12 12M18 6 6 18" />
              </button>
            </span>{/each}
        </div>
        <b aria-hidden="true">
          {#if chosen.length > fit}{`+${chosen.length - fit}`}{/if}
        </b>
      </div>{/if}<Icon d="m6 9 6 6 6-6" />
  </div>
  {#if open}<Popup
      id={`${id}-o`}
      {label}
      {multi}
      options={known}
      {load}
      {onCreate}
      searching={search || Boolean(load || onCreate)}
      clearable={!required && picked.length > 0}
      typed={open.typed}
      {t}
      {picked}
      onPick={set}
      onRemember={(o) => (seen = [...seen.filter((x) => x.value !== o.value), o])}
      close={() => {
        open = null;
        button?.focus();
      }}
    />{/if}
  <p class="uv-sel-hint" id={`${id}-hint`} aria-live="polite">{problem || hint}</p>
  {#if name && !disabled}{#each picked as v (v)}<input type="hidden" {name} value={v} />{/each}{/if}{#if required && !disabled}<input
      class="uv-sel-sr"
      required
      tabindex={-1}
      aria-hidden="true"
      aria-label={label}
      {@attach hold(() => picked.join())}
      value={picked.join()}
      oninvalid={(e) => {
        e.preventDefault();
        missing = e.currentTarget.validationMessage;
        if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget) button?.focus();
      }}
    />{/if}
</div>
