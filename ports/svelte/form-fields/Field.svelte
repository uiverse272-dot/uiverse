<script lang="ts">
  /**
   * Form field set. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Field label="Work email" type="email" check={(v) => (v.includes("@") ? "" : "Add the @.")} />
   *
   * A field waits until you leave it before it complains, then clears as you fix it. `check` returns
   * an error, or "" when the value is fine, and may be async. The form uses the browser's own
   * validation, so an invalid field stops the submit and takes the focus.
   */
  import { onMount, untrack } from "svelte";
  import RichText from "./RichText.svelte";
  import type { FieldProps } from "./types";
  import "./form-fields.css";

  let {
    label,
    hint,
    aside,
    prefix,
    check,
    onChange,
    multiline,
    children,
    defaultValue = "",
    type = "text",
    required,
    maxlength: maxLength,
    class: className = "",
    ...props
  }: FieldProps = $props();

  const id = $props.id();
  let value = $state(untrack(() => String(defaultValue)));
  let mode = $state<"idle" | "busy" | "ok" | "bad">("idle");
  let error = $state("");
  let shown = $state(false);
  let input = $state<HTMLInputElement | HTMLTextAreaElement>();
  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));

  async function test(v: string) {
    const turn = ++run;
    clearTimeout(timer);
    const missing = required && !v.trim() ? `Enter ${label.toLowerCase()}.` : "";
    const answer = missing || (v && check ? check(v) : "");
    if (typeof answer !== "string") mode = "busy";
    const text = await answer;
    if (turn !== run) return; /* a newer value is being checked */
    input?.setCustomValidity(text);
    error = text;
    mode = text ? "bad" : v ? "ok" : "idle";
  }
  function change(v: string) {
    const wasMode = mode;

    value = v;
    onChange?.(v);
    run++;
    input?.setCustomValidity("");
    if (wasMode !== "bad") mode = "idle";
    /* once a field has complained it re-checks as you type, a beat after you pause */
    clearTimeout(timer);
    if (wasMode === "bad") timer = setTimeout(() => test(v), 250);
  }

  const secret = $derived(type === "password");
  const leave = () => {
    if (value) void test(value);
  };
  /* our message replaces the browser's bubble, and with it the browser's focus on the first bad field */
  function refuse(e: Event) {
    e.preventDefault();
    if (
      (e.currentTarget as HTMLInputElement | HTMLTextAreaElement).form?.querySelector("input:invalid, select:invalid, textarea:invalid") ===
      (e.currentTarget as HTMLInputElement | HTMLTextAreaElement)
    )
      (e.currentTarget as HTMLInputElement | HTMLTextAreaElement).focus();
    void test(value);
  }
</script>

<div class={`uv-field ${className}`} data-state={mode}>
  <label for={id}>
    {label}<i>
      {#if aside != null}<RichText of={aside} />{:else if multiline && maxLength}{`${value.length} / ${maxLength}`}{/if}
    </i>
  </label>
  <div class="uv-field-box">
    {#if prefix}<span><RichText of={prefix} /></span>{/if}{#if multiline}<textarea
        {...props as object}
        {id}
        bind:this={input}
        {value}
        maxlength={maxLength}
        aria-invalid={mode === "bad"}
        aria-describedby={`${id}-msg`}
        {required}
        rows={2}
        oninput={(e) => change(e.currentTarget.value)}
        onfocusout={leave}
        oninvalid={refuse}></textarea>{:else}<input
        {...props as object}
        {id}
        bind:this={input}
        {value}
        maxlength={maxLength}
        aria-invalid={mode === "bad"}
        aria-describedby={`${id}-msg`}
        {required}
        type={secret && shown ? "text" : type}
        oninput={(e) => change(e.currentTarget.value)}
        onfocusout={leave}
        oninvalid={refuse}
      />{/if}{#if secret}<button type="button" aria-pressed={shown} onclick={() => (shown = !shown)}>
        {shown ? "Hide" : "Show"}
      </button>{:else if !multiline}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>{/if}
  </div>
  {@render children?.()}
  <p class="uv-field-msg" id={`${id}-msg`} aria-live="polite">
    {#if mode === "bad"}{error}{:else if mode === "busy"}{"Checking…"}{:else}<RichText of={hint} />{/if}
  </p>
</div>
