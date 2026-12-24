<script lang="ts">
  import { type CardDetails, type Field, groupNumber, isAmex, luhn, readExpiry, slash, TEXT } from "./credit-card";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import CreditCard from "./CreditCard.svelte";
  import DigitsInput from "./DigitsInput.svelte";
  import "./credit-card.css";

  let {
    onSubmit,
    text,
    brand,
    mark,
    note,
  }: {
    /** reject with an Error to show its message */
    onSubmit: (card: CardDetails) => Promise<unknown>;
    /** any of the words in the form, to translate or reword */
    text?: Partial<typeof TEXT>;
    /** the name or logo at the top of the card */
    brand?: Rich;
    /** the network's logo at the bottom */
    mark?: Rich;
    /** small print on the back */
    note?: Rich;
  } = $props();

  const id = $props.id();
  const t = $derived({ ...TEXT, ...text });
  let card = $state.raw({ number: "", name: "", expiry: "", cvc: "" });
  let errors = $state.raw<Partial<Record<Field, string>>>({});
  let mode = $state<"idle" | "busy" | "done">("idle");
  let failed = $state("");
  let back = $state(false);
  let form = $state<HTMLFormElement>();
  const codeLength = $derived(isAmex(card.number) ? 4 : 3);

  function check(field: Field, v = card[field]) {
    if (field === "number") return luhn(v) ? "" : t.badNumber;
    if (field === "name") return v.trim() ? "" : t.badName;
    if (field === "cvc") return v.length === codeLength ? "" : t.badCvc.replace("{n}", String(codeLength));
    const month = Number(v.slice(0, 2)),
      now = new Date();
    if (v.length !== 4 || month < 1 || month > 12) return t.badExpiry;
    return new Date(2000 + Number(v.slice(2)), month, 1) > now ? "" : t.expired; /* good until its month ends */
  }
  function change(field: Field, v: string) {
    if (mode === "busy") return;
    card = { ...card, [field]: v };
    mode = "idle";
    failed = "";
    if (errors[field]) errors = { ...errors, [field]: check(field, v) };
  }
  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (mode !== "idle") return;
    const found = { number: check("number"), name: check("name"), expiry: check("expiry"), cvc: check("cvc") };
    errors = found;
    const first = (Object.keys(found) as Field[]).find((f) => found[f]);
    if (first) return (form!.elements.namedItem(first) as HTMLInputElement).focus();
    mode = "busy";
    failed = "";
    try {
      await onSubmit({
        number: card.number,
        name: card.name.trim(),
        month: Number(card.expiry.slice(0, 2)),
        year: 2000 + Number(card.expiry.slice(2)),
        cvc: card.cvc,
      });
      mode = "done";
    } catch (err) {
      failed = err instanceof Error ? err.message : String(err);
      mode = "idle";
    }
  }

  const field = (name: Field) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": `${id}-${name}-err`,
  });
  const leave = (name: Field) => {
    if (card[name]) errors = { ...errors, [name]: check(name) };
  };
</script>

{#snippet wrap(name: Field, input: Rich, half?: boolean)}<div class="uv-ccard-field" data-half={half || undefined}>
    <label for={`${id}-${name}`}>{t[name]}</label><RichText of={input} />
    <p id={`${id}-${name}-err`}>{errors[name]}</p>
  </div>{/snippet}

<div class="uv-ccard-form">
  <form bind:this={form} novalidate onsubmit={submit}>
    <CreditCard
      number={card.number}
      name={card.name}
      expiry={slash(card.expiry)}
      cvc={card.cvc}
      {brand}
      {mark}
      {note}
      flipped={back}
      onFlippedChange={(next) => (back = next)}
    />
    <div class="uv-ccard-fields">
      {#snippet input2()}<DigitsInput
          {...field("number")}
          autocomplete="cc-number"
          value={card.number}
          format={groupNumber}
          read={(d) => d.slice(0, isAmex(d) ? 15 : 19)}
          onDigits={(v) => change("number", v)}
          onfocusout={() => leave("number")}
        />{/snippet}{@render wrap("number", input2)}{#snippet input3()}<input
          {...field("name")}
          autocomplete="cc-name"
          dir="auto"
          value={card.name}
          oninput={(e) => change("name", e.currentTarget.value)}
          onfocusout={() => leave("name")}
        />{/snippet}{@render wrap("name", input3)}{#snippet input4()}<DigitsInput
          {...field("expiry")}
          autocomplete="cc-exp"
          placeholder={t.expiryHint}
          value={card.expiry}
          format={slash}
          read={readExpiry}
          onDigits={(v) => change("expiry", v)}
          onfocusout={() => leave("expiry")}
        />{/snippet}{@render wrap("expiry", input4, true)}{#snippet input5()}<DigitsInput
          {...field("cvc")}
          autocomplete="cc-csc"
          value={card.cvc}
          format={String}
          read={(d) => d.slice(0, codeLength)}
          onDigits={(v) => change("cvc", v)}
          onfocusin={() => (back = true)}
          onfocusout={() => {
            back = false;
            leave("cvc");
          }}
        />{/snippet}{@render wrap("cvc", input5, true)}<button type="submit" class="uv-ccard-go" aria-disabled={mode !== "idle"}>
        <span aria-live="polite">{mode === "busy" ? t.busy : mode === "done" ? t.done : t.submit}</span>
      </button>
      <p role="alert">{failed}</p>
    </div>
  </form>
</div>
