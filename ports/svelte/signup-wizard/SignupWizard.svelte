<script lang="ts">
  /**
   * Signup wizard. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <SignupWizard host="paperline.app" {works} {plans} checkAddress={isFree} onSubmit={(signup) => createAccount(signup)} />
   *
   * Enter goes on, Back keeps the answers, and a finished step can be opened again from the bar on top.
   * Beside the form, a sample invoice fills in with each answer. If `onSubmit` rejects, its message is
   * shown and nothing is lost. Check the address again on your server: someone may take it meanwhile.
   */
  import { untrack, type Snippet } from "svelte";
  import {
    accents,
    type Check,
    initials,
    intros,
    isEmail,
    messageOf,
    type Plan,
    rules,
    type Signup,
    toAddress,
    verdicts,
    type Work,
  } from "./signup-wizard";
  import RichText from "./RichText.svelte";
  import { bind, type Rich } from "./rich";
  import { left } from "./left";
  import { hold } from "./hold";
  import Icon from "./Icon.svelte";
  import "./signup-wizard.css";

  let {
    host,
    works,
    plans,
    checkAddress,
    onSubmit,
    colours = accents,
    steps = intros,
    start,
    terms,
    children,
    currency = "USD",
    locale = "en-US",
  }: {
    /** the address comes after it: paperline.app/fieldnotes */
    host: string;
    works: Work[];
    plans: Plan[];
    /** called when typing stops */
    checkAddress: (address: string, signal?: AbortSignal) => Promise<{ free: boolean; suggestions?: string[] }>;
    /** makes the account; a rejection is shown beside the button */
    onSubmit: (signup: Signup) => Promise<unknown>;
    colours?: [name: string, colour: string][];
    /** the name, title and note of the four steps */
    steps?: [step: string, title: string, note: string][];
    /** answers known beforehand, such as the email */
    start?: Partial<Signup>;
    /** under the password: your terms */
    terms?: Rich;
    /** shown when it is done: where to go next */
    children?: Snippet;
    currency?: string;
    locale?: string;
  } = $props();

  const id = $props.id();
  let form = $state<HTMLFormElement>();
  let data = $state.raw<Signup>(
    untrack(() => ({
      email: "",
      password: "",
      name: "",
      address: "",
      colour: colours[0][1],
      work: "",
      plan: "",
      yearly: true,
      invites: [],
      ...start,
    })),
  );
  let step = $state(0);
  let reached = $state(0);
  let back = $state(false);
  let tried = $state(false);
  let ownAddress = $state(untrack(() => Boolean(start?.address)));
  let check = $state.raw<Check | null>(null);
  let draft = $state("");
  let note = $state("");
  let busy = $state("");
  let failed = $state("");
  let shown = $state(false);

  const { address } = $derived(data);
  const set = (patch: Partial<Signup>) => (data = { ...data, ...patch });
  const work = $derived(works.find((w) => w.id === data.work));
  const plan = $derived(plans.find((p) => p.id === (data.plan || work?.plan)) ?? plans[0]);
  const done = $derived(step === steps.length);
  const valid = $derived(data.invites.filter(isEmail));
  const checked = $derived(check?.address === address ? check : null);
  const met = $derived(rules.map(([, , test]) => test.test(data.password)));
  const missing = $derived(rules.filter((_, i) => !met[i]).map((r) => r[1]));
  const score = $derived(!data.password ? 0 : Math.max(1, met[0] ? met.filter(Boolean).length : Math.min(2, met.filter(Boolean).length)));
  const money = (n: number, digits = 2) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const total = $derived(work?.items.reduce((sum, [, count, price]) => sum + count * price, 0) ?? 0);
  const look = async (signal?: AbortSignal): Promise<Check> => {
    try {
      return { address, ...(await checkAddress(address, signal)) };
    } catch (e) {
      return { address, error: messageOf(e) };
    }
  };
  $effect(() => {
    if (address.length < 3) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      const found = await look(stop.signal);
      if (!stop.signal.aborted) check = found;
    }, 400);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  });

  /* a new step starts on its first field; the page itself never takes the focus */
  let moved = false;
  $effect(() => {
    void step;
    if (moved) form?.querySelector<HTMLElement>(".uv-wiz-step :is(input:checked, input:not([type=radio]), h2[tabindex])")?.focus();
    moved = false;
  });
  function go(to: number) {
    moved = true;
    back = to < step;
    step = to;
    reached = Math.max(reached, to);
    tried = false;
    note = "";
    failed = "";
  }

  const problems = (at: number, found = checked): Record<string, string> => {
    const all: Record<string, string>[] = [
      {
        email: isEmail(data.email.trim()) ? "" : data.email ? "That doesn't look like a full email address." : "Add your email address.",
        password: score < 3 ? "Choose a stronger password." : "",
      },
      {
        name: data.name.trim().length < 2 ? "Add the name your clients know you by." : "",
        address: address.length < 3 ? "At least 3 characters." : (found?.error ?? (found?.free === false ? "Someone already has that one." : "")),
        work: work ? "" : "Pick the closest one. It sets up your invoice.",
      },
      {},
      {
        invite:
          valid.length < data.invites.length
            ? "Fix or remove the address in red."
            : valid.length > plan.seats
              ? `${plan.name} has ${plan.seats} ${plan.seats === 1 ? "seat" : "seats"}. Remove ${valid.length - plan.seats}, or go back and choose a larger plan.`
              : "",
      },
    ];
    return Object.fromEntries(Object.entries(all[at] ?? {}).filter(([, text]) => text));
  };
  const bad = $derived(tried ? problems(step) : {});

  async function next(e: SubmitEvent) {
    e.preventDefault();
    if (busy || done) return;
    if (step === 3 && draft.trim()) return addInvites(draft);
    failed = "";
    let found = checked;
    if (step === 1 && address.length > 2 && !found?.free) {
      busy = "Checking the address…";
      check = found = await look();
      busy = "";
    }
    /* the last step looks at all of them: an earlier one may have been changed since */
    const at = step < 3 ? step : ([0, 1, 2, 3].find((s) => Object.keys(problems(s)).length) ?? 3);
    const first = Object.keys(problems(at, found))[0];
    if (first) {
      if (at !== step) go(at);
      tried = true;
      return form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
    if (step < 3) return go(step + 1);
    busy = "Creating your workspace…";
    try {
      await onSubmit({ ...data, email: data.email.trim(), name: data.name.trim(), plan: plan.id });
      go(4);
    } catch (e) {
      failed = messageOf(e);
    }
    busy = "";
  }
  function addInvites(text: string) {
    const typed = [
        ...new Set(
          text
            .toLowerCase()
            .split(/[\s,;<>]+/)
            .filter(Boolean),
        ),
      ],
      fresh = typed.filter((e) => !data.invites.includes(e) && e !== data.email.trim().toLowerCase());
    set({ invites: [...data.invites, ...fresh] });
    draft = "";
    note = fresh.length < typed.length ? "That one is already in." : "";
  }
  const field = (name: string) => ({ name, id: `${id}-${name}-field`, "aria-invalid": Boolean(bad[name]), "aria-describedby": `${id}-${name}` });
  const free = $derived(checked?.suggestions?.map((s) => bind(free2, s)));

  const panels = $derived([panels2, panels3, panels4, panels5]);

  const url = $derived(`${host}/${address || "…"}`);
  const end = $derived(
    [
      "Continue",
      "Continue",
      `Continue with ${plan.name}`,
      valid.length ? `Send ${valid.length} ${valid.length === 1 ? "invite" : "invites"} and finish` : "Finish",
    ][step],
  );
</script>

{#snippet say(name: string, hint: Rich = "", tone = "")}<p
    id={`${id}-${name}`}
    class="uv-wiz-say"
    data-tone={bad[name] ? "bad" : tone}
    aria-live="polite"
  >
    <RichText of={bad[name] || hint} />
  </p>{/snippet}

{#snippet label(name: string, text: Rich)}<label class="uv-wiz-label" for={`${id}-${name}-field`}><RichText of={text} /></label>{/snippet}

{#snippet free2(s: string)}<button
    type="button"
    onclick={() => {
      ownAddress = true;
      set({ address: s });
    }}
  >
    {s}
  </button>{/snippet}

{#snippet addressSay()}{#if address.length < 3}{"Clients pay you here."}{:else if !checked}{"Checking it's free…"}{:else if checked.error != null}{checked.error}{:else if checked.free}{`${host}/${address} is yours if you want it.`}{:else}Someone
    already has that one.{#if free?.length}{" "}These are free:<br /><RichText of={free} />{/if}{/if}{/snippet}

{#snippet panels2()}<div>
    {@render label("email", "Work email")}
    <div class="uv-wiz-box" data-bad={bad.email}>
      <input {...field("email")} type="email" autocomplete="email" value={data.email} oninput={(e) => set({ email: e.currentTarget.value })} />
    </div>
    {@render say("email")}
  </div>
  <div>
    {@render label("password", "Password")}
    <div class="uv-wiz-box" data-bad={bad.password}>
      <input
        {...field("password")}
        type={shown ? "text" : "password"}
        autocomplete="new-password"
        placeholder="At least 10 characters"
        value={data.password}
        oninput={(e) => set({ password: e.currentTarget.value })}
      /><button type="button" aria-label="Show password" aria-pressed={shown} onclick={() => (shown = !shown)}>
        <Icon
          d={`M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z${shown ? "M4 4l16 16" : ""}`}
        />
      </button>
    </div>
    <div class="uv-wiz-meter" aria-hidden="true" style:--_c={verdicts[score][1]}>
      {#each rules as _, i}<i data-on={i < score || undefined}></i>{/each}
    </div>
    <p id={`${id}-password`} class="uv-wiz-say" data-tone={bad.password && "bad"} aria-live="polite">
      <b>{verdicts[score][0]}</b>{#if score && missing.length}{`. ${score > 2 ? "Stronger with" : "Add"} ${missing.join(", ")}`}{/if}
    </p>
    <ul class="uv-wiz-rules">
      {#each rules as [text], i (text)}<li data-met={met[i] || undefined}><Icon d="m5 12.500 4.500 4.500L19 7.500" />{text}</li>{/each}
    </ul>
  </div>
  {#if terms}<p class="uv-wiz-say"><RichText of={terms} /></p>{/if}{/snippet}

{#snippet panels3()}<div>
    {@render label("name", "Business or trading name")}
    <div class="uv-wiz-box" data-bad={bad.name}>
      <input
        {...field("name")}
        autocomplete="organization"
        maxlength={40}
        value={data.name}
        oninput={(e) => set({ name: e.currentTarget.value, ...(ownAddress ? {} : { address: toAddress(e.currentTarget.value).replace(/-$/, "") }) })}
      />
    </div>
    {#if bad.name}{@render say("name")}{/if}
  </div>
  <div>
    {@render label("address", "Your address")}
    <div class="uv-wiz-box" data-bad={bad.address ?? (checked?.free === false ? "" : undefined)} dir="ltr">
      <span aria-hidden="true">{host}/</span><input
        {...field("address")}
        autocomplete="off"
        autocapitalize="none"
        spellcheck={false}
        {@attach hold(() => address)}
        value={address}
        oninput={(e) => {
          ownAddress = e.currentTarget.value !== "";
          set({ address: toAddress(e.currentTarget.value) });
        }}
      />
    </div>
    <div id={`${id}-address`} class="uv-wiz-say" aria-live="polite" data-tone={checked?.free ? "ok" : bad.address || checked ? "bad" : ""}>
      {#if address.length < 3 && bad.address}{bad.address}{:else}{@render addressSay()}{/if}
    </div>
  </div>
  <fieldset aria-describedby={`${id}-work`}>
    <legend class="uv-wiz-label">What do you invoice for?</legend>
    <div class="uv-wiz-pick">
      {#each works as w (w.id)}<label class="uv-wiz-tile">
          <input type="radio" name="work" value={w.id} checked={w.id === data.work} onchange={() => set({ work: w.id })} />{#if w.icon}<Icon
              d={w.icon}
            />{/if}{w.name}
        </label>{/each}
    </div>
    {#if bad.work}{@render say("work")}{/if}
  </fieldset>
  <fieldset>
    <legend class="uv-wiz-label">Brand colour</legend>
    <div class="uv-wiz-dots">
      {#each colours as [name, c] (c)}<label title={name} style:--_c={c}>
          <input type="radio" name="colour" aria-label={name} checked={c === data.colour} onchange={() => set({ colour: c })} />
        </label>{/each}
    </div>
  </fieldset>{/snippet}

{#snippet panels4()}<fieldset class="uv-wiz-cycle" aria-label="Billing">
    {#each [false, true] as y (String(y))}<label>
        <input type="radio" name="yearly" checked={data.yearly === y} onchange={() => set({ yearly: y })} />{y ? "Yearly" : "Monthly"}
      </label>{/each}
  </fieldset>
  <fieldset class="uv-wiz-plans" aria-label="Plan">
    {#each plans as p (p.id)}<label class="uv-wiz-tile">
        <input type="radio" name="plan" checked={p === plan} onchange={() => set({ plan: p.id })} /><b>
          {p.name}{#if work?.plan === p.id}<small>Suits {work.name.toLowerCase()}</small>{/if}
        </b><strong>{money(data.yearly ? p.yearly : p.monthly, 0)}</strong><small>{p.about}</small><small>a month</small>
      </label>{/each}
  </fieldset>{/snippet}

{#snippet panels5()}{#key "team"}<div>
      {#snippet text2()}Email addresses, {valid.length} of {plan.seats} on {plan.name}{/snippet}{@render label("invite", text2)}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div
        class="uv-wiz-box uv-wiz-chips"
        data-bad={bad.invite}
        onclick={(e) => e.target === e.currentTarget && e.currentTarget.querySelector("input")?.focus()}
      >
        {#each data.invites as email (email)}<div class="uv-wiz-chip" data-bad={isEmail(email) ? undefined : ""}>
            <i class="uv-wiz-face" aria-hidden="true">{initials(email)}</i><span>{email}</span><button
              type="button"
              aria-label={`Remove ${email}`}
              onclick={(e) => {
                e.currentTarget.closest(".uv-wiz-box")?.querySelector("input")?.focus();
                set({ invites: data.invites.filter((x) => x !== email) });
              }}
            >
              <Icon d="M6 6l12 12M18 6 6 18" />
            </button>
          </div>{/each}<input
          {...field("invite")}
          inputmode="email"
          autocomplete="off"
          autocapitalize="none"
          spellcheck={false}
          placeholder={data.invites.length ? "Add another" : "name@company.com"}
          {@attach hold(() => draft)}
          value={draft}
          oninput={(e) => (/[\s,;]$/.test(e.currentTarget.value) ? addInvites(e.currentTarget.value) : (draft = e.currentTarget.value))}
          onfocusout={(e) => left(e, () => draft.trim() && addInvites(draft))}
          onpaste={(e) => {
            const text = e.clipboardData!.getData("text");
            if (/[\s,;]/.test(text.trim())) {
              e.preventDefault();
              addInvites(text);
            }
          }}
          onkeydown={(e) => {
            if (e.key === "Backspace" && !draft && data.invites.length) set({ invites: data.invites.slice(0, -1) });
          }}
        />
      </div>
      {@render say("invite", note || "Press Enter after each one, or paste a list.")}
    </div>{/key}{/snippet}

<div class="uv-wiz">
  <div class="uv-wiz-in">
    <form bind:this={form} novalidate onsubmit={next}>
      <ol class="uv-wiz-bar">
        {#each steps as [name], i (name)}<li>
            <button
              type="button"
              disabled={done || Boolean(busy) || i > reached}
              aria-current={i === step ? "step" : undefined}
              data-done={i < step || undefined}
              onclick={() => i !== step && go(i)}
            >
              {name}
            </button>
          </li>{/each}
      </ol>
      {#key step}<div class="uv-wiz-step" role="group" aria-labelledby={`${id}-title`} data-back={back || undefined}>
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <h2 id={`${id}-title`} tabindex={done ? -1 : undefined}>{done ? "You're in." : steps[step][1]}</h2>
          <p class="uv-wiz-lede">
            {#if done}{data.name} is set up at
              <b>{url}</b>.{#if valid.length}{` ${valid.length} ${valid.length === 1 ? "invite is" : "invites are"} on the way.`}{/if}{:else}{steps[
                step
              ][2]}{/if}
          </p>
          {#if done}{@render children?.()}{:else}<RichText of={panels[step]} />{/if}
        </div>{/key}{#if !done}<div class="uv-wiz-foot">
          {#if failed}<p role="alert">{failed}</p>{/if}{#if step}<button type="button" disabled={Boolean(busy)} onclick={() => go(step - 1)}>
              Back
            </button>{/if}<button type="submit" aria-busy={Boolean(busy)}><span aria-live="polite">{busy || end}</span></button>
        </div>{/if}
    </form>
    <div class="uv-wiz-see" aria-hidden="true" style:--_c={data.colour}>
      <div class="uv-wiz-win">
        <div>
          <i class="uv-wiz-logo" style="font-style: normal">{[...data.name.trim()][0]?.toUpperCase() ?? "?"}</i><span style="flex: 1">
            <b>{data.name}</b><small dir="ltr">{url}</small>
          </span>{#each valid.slice(0, 3) as e (e)}<i class="uv-wiz-face">{initials(e)}</i>{/each}<span class="uv-wiz-tag">
            {reached > 1 ? plan.name : "Trial"}
          </span>
        </div>
        <section class="uv-wiz-inv">
          <h3>Invoice</h3>
          <small>INV-0001</small>
          <div class="uv-wiz-two">
            <div>
              <small>From</small><b>{data.name}</b><small>
                {#if isEmail(data.email)}{data.email}{/if}
              </small>
            </div>
            <div><small>Bill to</small><b>{work?.client}</b><small>{work?.place}</small></div>
          </div>
          {#key data.work}<table>
              <thead><tr><th>Description</th><th>Qty</th><th>Amount</th></tr></thead><tbody>
                {#each work?.items ?? [null, null, null] as item, i}<tr>
                    <td>{item?.[0]}</td><td>{item?.[1]}</td><td>
                      {#if item}{money(item[1] * item[2])}{/if}
                    </td>
                  </tr>{/each}
              </tbody>
            </table>{/key}
          <p class="uv-wiz-sum">
            <b>Total due</b><strong>{work ? money(total) : "—"}</strong><span>
              {reached > 1 && !plan.monthly ? "Pay by transfer" : "Pay by card"}
            </span>
          </p>
        </section>
      </div>
    </div>
  </div>
</div>
