<script lang="ts">
  /**
   * School sign-up, right to left. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <SchoolSignup title="…" intro="…" {roles} {countries} onJoin={(values) => save(values)} />
   *
   * Phone numbers may be typed in Arabic or Latin digits, with or without the leading zero: `onJoin`
   * always gets the same clean number. Errors name the problem and the focus goes to the first one.
   */
  import { type Country, type Joined, toDigits } from "./signup-arabic-school";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./signup-arabic-school.css";

  let {
    title,
    intro,
    roles,
    countries,
    onJoin,
  }: {
    title: string;
    intro: string;
    roles: { name: string; art: Rich }[];
    countries: Country[];
    /** resolves to the message to show */
    onJoin: (values: Joined) => string | Promise<string>;
  } = $props();

  const id = $props.id();
  let form = $state<HTMLFormElement>();
  let bad = $state.raw<{ name?: string; phone?: string }>({});
  let said = $state("");
  async function submit(e: SubmitEvent) {
    e.preventDefault();
    const data = new FormData(e.currentTarget as HTMLFormElement),
      name = String(data.get("name")).trim();
    const country = countries.find((c) => c.code === data.get("code"))!;
    const digits = toDigits(String(data.get("phone"))).replace(/^0/, "");
    const next: typeof bad = {};
    if (!name) next.name = "اكتب اسمك أولًا.";
    if (digits.length !== country.length) next.phone = digits ? `رقم ${country.name} من ${country.length} أرقام بعد الصفر.` : "اكتب رقم هاتفك.";
    bad = next;
    said = "";
    const first = next.name ? "name" : next.phone ? "phone" : "";
    if (first) return (form!.elements.namedItem(first) as HTMLElement).focus();
    said = await onJoin({ role: String(data.get("role")), name, phone: country.code + digits });
  }
</script>

<section class="uv-sgar" dir="rtl" lang="ar">
  <form bind:this={form} novalidate onsubmit={submit}>
    <h2>{title}</h2>
    <p>{intro}</p>
    <fieldset>
      <legend>من أنت؟</legend>
      <div class="uv-sgar-roles">
        {#each roles as r, i (r.name)}<label>
            <input type="radio" name="role" value={r.name} defaultChecked={i === 0} /><RichText of={r.art} />{r.name}
          </label>{/each}
      </div>
    </fieldset>
    <div class="uv-sgar-f">
      <label for={`${id}-n`}>الاسم</label><input
        id={`${id}-n`}
        name="name"
        autocomplete="name"
        aria-invalid={!!bad.name}
        aria-describedby={`${id}-nb`}
      />
      <p class="uv-sgar-err" id={`${id}-nb`}>{bad.name}</p>
    </div>
    <div class="uv-sgar-f">
      <label for={`${id}-p`}>رقم الهاتف</label>
      <div class="uv-sgar-tel">
        <select name="code" aria-label="الدولة">
          {#each countries as c (c.code)}<option value={c.code}>{c.name}</option>{/each}
        </select><input id={`${id}-p`} name="phone" type="tel" autocomplete="tel-national" aria-invalid={!!bad.phone} aria-describedby={`${id}-pb`} />
      </div>
      <p class="uv-sgar-err" id={`${id}-pb`}>{bad.phone}</p>
    </div>
    <button class="uv-sgar-go">أنشئ الحساب</button>
    <p class="uv-sgar-say" role="status">{said}</p>
  </form>
</section>
