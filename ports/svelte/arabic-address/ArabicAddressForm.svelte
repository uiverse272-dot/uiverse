<script lang="ts">
  /**
   * Arabic address form. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <ArabicAddressForm onSave={(address) => save(address)} />
   *
   * Always right to left. The fields, their rules, the cities and the phone format come from `countries`,
   * so another country is one more entry. Arabic, Persian and English digits all work; the phone is saved
   * as +9665…. If `onSave` rejects, its message is shown under the form.
   */
  import { untrack } from "svelte";
  import { type Address, bars, blank, countries, type Country, type Key, national, spaced, western } from "./arabic-address";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import { hold } from "./hold";
  import "./arabic-address.css";

  let {
    onSave,
    start,
    title = "إلى أين نوصّل الطلب؟",
    action = "احفظ العنوان",
    countries: lands = countries,
  }: {
    onSave: (address: Address) => unknown;
    /** what is already known about the customer */
    start?: Partial<Address>;
    title?: string;
    action?: string;
    countries?: Country[];
  } = $props();

  const id = $props.id();
  let form = $state<HTMLFormElement>();
  let land = $state.raw(untrack(() => lands.find((l) => l.id === start?.country) ?? lands[0]));
  let values = $state.raw(untrack(() => ({ ...blank, ...start, phone: spaced(national(start?.phone ?? "", land), land) })));
  let left = $state.raw<Partial<Record<Key, boolean>>>({});
  let mode = $state<"" | "busy" | "sent">("");
  let failed = $state("");

  const clean = (key: Key) => {
    const text = values[key].trim();
    if (key === "phone") return national(text, land);
    return land.fields.find((f) => f.part === key)?.rule ? western(text).toUpperCase() : text;
  };
  const problem = (key: Key) => {
    const value = clean(key),
      field = land.fields.find((f) => f.part === key);
    if (!value) return "نحتاج هذا الحقل";
    if (key === "name") return /\s/.test(value) ? "" : "اكتب الاسم الأول واسم العائلة";
    if (key === "phone") return land.phone.rule.test(value) ? "" : `مثال: ${spaced(land.phone.example, land)}`;
    return !field?.rule || field.rule.test(value) ? "" : (field.hint ?? "الصيغة غير صحيحة");
  };
  const change = (key: Key, value: string) => {
    values = { ...values, [key]: value };
    mode = "";
    failed = "";
  };
  function choose(next: Country) {
    const digits = national(values.phone, land);
    land = next;
    values = { ...blank, name: values.name, phone: next.phone.rule.test(digits) ? spaced(digits, next) : "" };
    left = { name: left.name };
    mode = "";
    failed = "";
  }
  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (mode === "busy") return;
    const keys: Key[] = ["name", "phone", "city", ...land.fields.map((f) => f.part)],
      first = keys.find(problem);
    left = Object.fromEntries(keys.map((k) => [k, true]));
    if (first) return form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    mode = "busy";
    failed = "";
    try {
      await onSave({
        country: land.id,
        name: clean("name"),
        phone: land.dial + clean("phone"),
        city: values.city,
        area: clean("area"),
        street: clean("street"),
        code: clean("code"),
      });
      mode = "sent";
    } catch (e) {
      mode = "";
      failed = e instanceof Error ? e.message : String(e);
    }
  }

  const attrs = (key: Key) => ({
    id: `${id}-${key}`,
    name: key,
    value: values[key],
    "aria-invalid": Boolean(left[key] && problem(key)),
    "aria-describedby": `${id}-${key}-say`,
    disabled: mode === "busy",
    oninput: (e: Event) => change(key, (e.target as HTMLInputElement | HTMLSelectElement).value),
    onfocusout: () => (left = { ...left, [key]: true }),
  });
  const [area, street, code] = $derived((["area", "street", "code"] as const).map((part) => land.fields.find((f) => f.part === part)));
</script>

{#snippet field(key: Key, label: string, control: Rich)}{const wrong = $derived(left[key] ? problem(key) : "")}
  <div class="uv-aadr-f" data-bad={wrong ? "" : undefined} data-good={problem(key) ? undefined : ""}>
    <label for={`${id}-${key}`}>{label}</label><RichText of={control} /><small id={`${id}-${key}-say`} aria-live="polite">{wrong}</small>
  </div>{/snippet}

{#snippet line(key: Key, label: string, before = "", after = "")}<p data-empty={values[key].trim() ? undefined : ""}>
    {values[key].trim() ? `${before} ${values[key]}` : label}{after}
  </p>{/snippet}

<div class="uv-aadr" dir="rtl" lang="ar">
  <div class="uv-aadr-in">
    <form bind:this={form} novalidate onsubmit={save}>
      <h2>{title}</h2>
      <fieldset aria-label="الدولة" disabled={mode === "busy"}>
        {#each lands as l (l.id)}<label>
            <input type="radio" name="country" value={l.id} checked={l.id === land.id} onchange={() => choose(l)} />{l.name}
          </label>{/each}
      </fieldset>
      {#snippet control2()}<input {...attrs("name")} autocomplete="name" />{/snippet}{@render field(
        "name",
        "الاسم الكامل",
        control2,
      )}{#snippet control3()}<div class="uv-aadr-tel" dir="ltr">
          <b>{land.dial}</b><input
            {...attrs("phone")}
            value={values.phone}
            {@attach hold(() => values.phone)}
            type="tel"
            autocomplete="tel-national"
            placeholder={spaced(land.phone.example.replace(/0/g, "X"), land)}
            onfocusout={() => {
              change("phone", spaced(national(values.phone, land), land));
              left = { ...left, phone: true };
            }}
            oninput={(e) =>
              change(
                "phone",
                e.currentTarget.selectionStart === e.currentTarget.value.length
                  ? spaced(national(e.currentTarget.value, land), land)
                  : e.currentTarget.value,
              )}
          />
        </div>{/snippet}{@render field("phone", "رقم الجوّال", control3)}
      <div class="uv-aadr-two">
        {#snippet control4()}<select {...attrs("city")} autocomplete="address-level2">
            <option value="">اختر المدينة</option>{#each land.cities as c (c)}<option>{c}</option>{/each}
          </select>{/snippet}{@render field("city", "المدينة", control4)}{#each land.fields as f}{#snippet control5()}<input
              {...attrs(f.part)}
              autocomplete={f.part === "street" ? "address-line1" : "off"}
              inputmode={f.rule?.source.startsWith("^\\d") ? "numeric" : undefined}
            />{/snippet}{@render field(f.part, f.label, control5)}{/each}
      </div>
      <button type="submit" aria-busy={mode === "busy"}>
        <span aria-live="polite">{mode === "busy" ? "نحفظ العنوان…" : mode === "sent" ? "حُفظ العنوان" : action}</span>
      </button>{#if failed}<p class="uv-aadr-fail" role="alert">{failed}</p>{/if}
    </form>
    <div class="uv-aadr-box" aria-hidden="true" data-sent={mode === "sent" ? "" : undefined}>
      <div class="uv-aadr-tag">
        {@render line("name", "الاسم")}{#if street}{@render line("street", street.label)}{/if}{#if area}{@render line(
            "area",
            area.label,
            area.prefix,
          )}{/if}{@render line("city", "المدينة", "", `، ${land.name}`)}{#if code}{@render line("code", code.label, code.prefix)}{/if}
        <p data-empty={values.phone ? undefined : ""}>
          <bdi dir="ltr">{land.dial} {values.phone || spaced(land.phone.example.replace(/0/g, "X"), land)}</bdi>
        </p>
        <span>تمّ الحفظ</span>
        <div><svg viewBox="0 0 104 36"><path d={bars(land.id + Object.values(values).join())} /></svg><strong>{land.id.toUpperCase()}</strong></div>
      </div>
    </div>
  </div>
</div>
