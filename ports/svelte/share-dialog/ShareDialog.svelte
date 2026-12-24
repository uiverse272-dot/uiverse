<script lang="ts">
  /**
   * Share dialog. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <ShareDialog {open} onOpenChange={(v) => (open = v)} title="Q3 launch plan" link={url} {people} {team} {access} onInvite={(people, message, notify) => api.invite(people, message, notify)} onRole={…} onRemove={…} onRestore={…} onResend={…} onAccess={…} />
   *
   * You own `people` and `access`: update them inside each callback, before its promise resolves. Until then
   * the change is already on screen. If the promise rejects the change is taken back, the error's message
   * is shown, and the people and message of a failed invite return to the form.
   */
  import { type Access, chain, cross, hit, icons, type Person, reason, type Role, roles, same, type Teammate, tick, valid } from "./share-dialog";
  import RichText from "./RichText.svelte";
  import { bind, type Rich } from "./rich";
  import { left } from "./left";
  import { hold } from "./hold";
  import { toCss } from "./style";
  import Icon from "./Icon.svelte";
  import Picture from "./Picture.svelte";
  import "./share-dialog.css";

  let {
    open,
    onOpenChange,
    title,
    link,
    people,
    team = [],
    access,
    orgName,
    onInvite,
    onRole,
    onRemove,
    onRestore,
    onResend,
    onAccess,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** the name of the thing being shared */
    title: string;
    link: string;
    people: Person[];
    /** suggested while typing; anyone else is invited by email as a guest */
    team?: Teammate[];
    access: Access;
    /** adds the choice "Anyone at …" */
    orgName?: string;
    /** `people` is ready to be added to your list */
    onInvite: (people: Person[], message: string, notify: boolean) => Promise<unknown>;
    onRole: (email: string, role: Role) => Promise<unknown>;
    onRemove: (email: string) => Promise<unknown>;
    /** undoes a removal */
    onRestore: (person: Person) => Promise<unknown>;
    onResend: (email: string) => Promise<unknown>;
    onAccess: (access: Access) => Promise<unknown>;
  } = $props();

  const id = $props.id();
  let dialog = $state<HTMLDialogElement>();
  let input = $state<HTMLInputElement>();
  let changes = $state.raw<((list: Person[]) => Person[])[]>([]);
  let next = $state.raw<Access | null>(null);
  let chips = $state.raw<{ email: string; name?: string }[]>([]);
  let text = $state("");
  let at = $state(0);
  let shut = $state(false);
  let armed = $state(false);
  let bad = $state("");
  let role = $state<Role>("edit");
  let message = $state("");
  let notify = $state(true);
  let note = $state.raw<{ text: string; failed?: boolean; undo?: () => void } | null>(null);
  let resent = $state.raw<string[]>([]);
  let copied = $state(false);

  $effect(() => {
    const el = dialog!;
    if (open && !el.open) {
      el.showModal();
      input?.focus();
    } else if (!open && el.open) el.close();
  });
  $effect(() => {
    if (!copied) return;
    const t = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(t);
  });

  const shown = $derived(changes.reduce((l, change) => change(l), people));
  const now = $derived(next ?? access);
  const q = $derived(text.trim());
  const free = (email: string) => !shown.some((p) => same(p.email, email)) && !chips.some((c) => same(c.email, email));
  const found = $derived(
    q && !shut ? team.filter((m) => free(m.email) && (hit(m.name, q) >= 0 || m.email.toLowerCase().startsWith(q.toLowerCase()))).slice(0, 5) : [],
  );
  const options: { email: string; name?: string }[] = $derived(found.length ? found : !shut && valid.test(q) && free(q) ? [{ email: q }] : []);

  async function run(change: (list: Person[]) => Person[], work: () => Promise<unknown>, done: string, undo?: () => void) {
    changes = [...changes, change];
    note = { text: done, undo };
    try {
      await work();
      return true;
    } catch (e) {
      note = { text: reason(e), failed: true };
      return false;
    } finally {
      changes = changes.filter((c) => c !== change);
    }
  }
  /* turns typed or pasted text into chips; what is not an address stays in the field */
  function commit(value: string) {
    const added = [...chips],
      rest: string[] = [];
    let error = "";
    for (const email of value
      .replace(/[^,;<>]*<([^<>]*)>/g, "$1,")
      .split(/[\s,;]+/)
      .filter(Boolean)) {
      if (!valid.test(email)) {
        rest.push(email);
        error ||= `“${email}” isn’t a valid email address`;
      } else if (shown.some((p) => same(p.email, email))) error ||= `${email} already has access`;
      else if (!added.some((c) => same(c.email, email))) added.push(team.find((m) => same(m.email, email)) ?? { email });
    }
    chips = added;
    text = rest.join(" ");
    bad = error;
    return { added, ok: !rest.length };
  }
  function pick(who: { email: string; name?: string }) {
    chips = [...chips, who];
    text = "";
    bad = "";
    at = 0;
    input?.focus();
  }
  function drop(email: string) {
    chips = chips.filter((x) => x.email !== email);
    armed = false;
    input?.focus();
  }
  async function invite() {
    const wasMessage = message;

    const { added, ok } = commit(text);
    input?.focus();
    if (!ok || !added.length) return ok;
    const fresh = added.map((c): Person => ({ ...c, role, pending: !team.some((m) => same(m.email, c.email)) }));
    chips = [];
    message = "";
    const who = added.length > 1 ? `${added.length} people` : (added[0].name ?? added[0].email);
    const sent = await run(
      (l) => [...l, ...fresh.filter((f) => !l.some((p) => same(p.email, f.email)))],
      () => onInvite(fresh, wasMessage, notify),
      `${notify ? "Invited" : "Added"} ${who}`,
    );
    if (!sent) {
      chips = [...added, ...chips];
      message = message || wasMessage;
    }
    return sent;
  }
  function remove(p: Person, i: number, row: Element) {
    const name = p.name ?? p.email,
      near = (row.nextElementSibling ?? row.previousElementSibling)?.querySelector("select");
    const removed = run(
      (l) => l.filter((x) => x.email !== p.email),
      () => onRemove(p.email),
      `Removed ${name}`,
      () => {
        input?.focus();
        /* shown at once, sent when the removal has arrived */
        void run(
          (l) => (l.some((x) => x.email === p.email) ? l : [...l.slice(0, i), p, ...l.slice(i)]),
          () => removed.then(() => onRestore(p)),
          `${name} has access again`,
        );
      },
    );
    (near ?? input)?.focus();
  }
  async function setAccess(to: Access) {
    if (to.scope === "link" && to.role === "edit") to = { ...to, role: "view" }; /* strangers never get to edit */
    next = to;
    note = null;
    try {
      await onAccess(to);
    } catch (e) {
      note = { text: reason(e), failed: true };
    }
    next = next === to ? null : next;
  }
  async function resend(p: Person) {
    resent = [...resent, p.email];
    note = { text: `Invite sent again to ${p.email}` };
    try {
      await onResend(p.email);
    } catch (e) {
      note = { text: reason(e), failed: true };
      resent = resent.filter((x) => x !== p.email);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      copied = true;
    } catch {
      note = { text: `Your browser did not allow copying. The link is ${link}`, failed: true };
    }
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key],
      last = chips.at(-1);
    if (step && options.length) at = (at + step + options.length) % options.length;
    else if (e.key === "Enter") {
      if (options[at]) pick(options[at]);
      else if (q) commit(text);
      else void invite();
    } else if (e.key === "Escape" && options.length) shut = true;
    else if (e.key === "Backspace" && !text && last) {
      if (armed) drop(last.email);
      else armed = true;
    } else return;
    e.preventDefault();
  }
  const scopes = $derived({ none: "Restricted", ...(orgName ? { org: `Anyone at ${orgName}` } : null), link: "Anyone with the link" });
</script>

{#snippet roleSelect(value: Role, label: string, onChange: (role: Role) => void, not?: Role)}<select
    {value}
    aria-label={label}
    onchange={(e) => onChange(e.currentTarget.value as Role)}
  >
    {#each (Object.keys(roles) as Role[]).filter((r) => r !== not) as r (r)}<option value={r}>{roles[r]}</option>{/each}
  </select>{/snippet}

{#snippet row(who: { email: string; name?: string; pending?: boolean; you?: boolean }, name: Rich = who.name)}<Picture name={who.name} />
  <div class="uv-shar-who">
    <b>
      {#if name != null}<RichText of={name} />{:else}{who.email}{/if}{#if who.you}{" (you)"}{/if}
    </b>{#if who.name}<small>{who.email}</small>{/if}{#if who.pending}<small data-wrap="true">
        <i></i>Invite pending ·
        <button type="button" disabled={resent.includes(who.email)} onclick={() => resend(who as Person)}>
          {resent.includes(who.email) ? "Sent again" : "Resend"}
        </button>
      </small>{/if}
  </div>{/snippet}

{#snippet ShareDialog2({ o, from }: { o: { email: string; name?: string | undefined }; from: number })}{o.name!.slice(0, from)}<mark>
    {o.name!.slice(from, from + q.length)}
  </mark>{o.name!.slice(from + q.length)}{/snippet}

<dialog
  bind:this={dialog}
  class="uv-shar"
  aria-labelledby={`${id}-title`}
  onclose={(e) => !e.currentTarget.open && onOpenChange(false)}
  onpointerdown={(e) => e.target === e.currentTarget && onOpenChange(false)}
>
  <div class="uv-shar-top">
    <h2 id={`${id}-title`}>Share “{title}”</h2>
    <button type="button" class="uv-shar-x" aria-label="Close" onclick={() => onOpenChange(false)}><Icon d={cross} /></button>
  </div>
  <div class="uv-shar-body">
    <div class="uv-shar-inv">
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="uv-shar-field" data-bad={!!bad || undefined} onclick={(e) => e.target === e.currentTarget && input?.focus()}>
        {#each chips as c, i (c.email)}<span class="uv-shar-chip" data-armed={(armed && i === chips.length - 1) || undefined}>
            <Picture name={c.name} /><span>{c.name ?? c.email}</span><button
              type="button"
              aria-label={`Remove ${c.name ?? c.email}`}
              onclick={() => drop(c.email)}
            >
              <Icon d={cross} />
            </button>
          </span>{/each}<input
          bind:this={input}
          {@attach hold(() => text)}
          role="combobox"
          aria-label="Add people by name or email"
          aria-autocomplete="list"
          aria-expanded={!!options.length}
          aria-controls={`${id}-opts`}
          aria-activedescendant={options.length ? `${id}-${at}` : undefined}
          aria-invalid={!!bad}
          aria-describedby={`${id}-bad`}
          autocomplete="off"
          spellcheck={false}
          placeholder={chips.length ? "Add more people" : "Add people by name or email"}
          value={text}
          onkeydown={onKeyDown}
          oninput={(e) => {
            const v = e.currentTarget.value.trimStart();
            armed = false;
            shut = false;
            at = 0;
            if (v.includes("@") && /[\s,;]/.test(v)) commit(v);
            else {
              text = v;
              bad = "";
            }
          }}
          onfocusout={(e) =>
            left(e, () => {
              shut = true;
              armed = false;
            })}
          onfocusin={() => (shut = false)}
        />
        <div class="uv-shar-opts" id={`${id}-opts`} role="listbox" aria-label="Suggestions" hidden={!options.length}>
          {#each options as o, i (o.email)}{const from = $derived(o.name ? hit(o.name, q) : -1)}
            <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
            <div
              id={`${id}-${i}`}
              class="uv-shar-row"
              role="option"
              aria-selected={i === at}
              onpointermove={() => i !== at && (at = i)}
              onpointerdown={(e) => e.preventDefault()}
              onclick={() => pick(o)}
            >
              {@render row(o, o.name ? (from < 0 ? o.name : bind(ShareDialog2, { o, from })) : `Invite ${o.email}`)}
            </div>{/each}
        </div>
      </div>
      {@render roleSelect(role, "Access for the people you invite", (next) => (role = next))}<button
        type="button"
        class="uv-shar-btn"
        data-main="true"
        disabled={!chips.length && !valid.test(q)}
        onclick={invite}
      >
        Invite{#if chips.length > 1}{` ${chips.length}`}{/if}
      </button>
    </div>
    <p class="uv-shar-bad" id={`${id}-bad`} role="alert" hidden={!bad}>{bad}</p>
    <span class="uv-shar-vh" aria-live="polite">
      {#if armed && chips.length}{`${chips.at(-1)!.name ?? chips.at(-1)!.email} selected. Press Backspace again to remove.`}{/if}
    </span>{#if chips.length}<div class="uv-shar-more">
        <textarea aria-label="Message" placeholder="Add a message (optional)" value={message} oninput={(e) => (message = e.currentTarget.value)}
        ></textarea><label>
          <input type="checkbox" checked={notify} onchange={(e) => (notify = e.currentTarget.checked)} />Notify people by email
        </label>
      </div>{/if}
    <h3 id={`${id}-people`}>People with access <small>{shown.length}</small></h3>
    <ul aria-labelledby={`${id}-people`}>
      {#each shown as p, i (p.email)}<li class={people.some((x) => x.email === p.email) ? "uv-shar-row" : "uv-shar-row uv-shar-new"}>
          {@render row(p)}{#if p.role === "owner"}<small>Owner</small>{:else}{@render roleSelect(
              p.role,
              `Access for ${p.name ?? p.email}`,
              (r) =>
                void run(
                  (l) => l.map((x) => (x.email === p.email ? { ...x, role: r } : x)),
                  () => onRole(p.email, r),
                  `${p.name ?? p.email} ${roles[r].toLowerCase()}`,
                ),
            )}<button
              type="button"
              class="uv-shar-x"
              aria-label={`Remove ${p.name ?? p.email}`}
              title="Remove access"
              onclick={(e) => remove(p, i, e.currentTarget.closest("li")!)}
            >
              <Icon d={cross} />
            </button>{/if}
        </li>{/each}
    </ul>
    <h3>General access</h3>
    <div class="uv-shar-row">
      <span
        class="uv-shar-pic"
        aria-hidden="true"
        style={toCss(
          { none: undefined, org: { background: "#eef1f9", color: "var(--_a)" }, link: { background: "#e3f0e8", color: "var(--_ok)" } }[now.scope],
        )}
      >
        <Icon d={icons[now.scope]} />
      </span>
      <div class="uv-shar-who">
        <select
          value={now.scope}
          aria-label="General access"
          onchange={(e) => setAccess({ ...now, scope: e.currentTarget.value as Access["scope"] })}
        >
          {#each Object.entries(scopes) as [value, label] (value)}<option {value}>{label}</option>{/each}
        </select><small data-wrap="true">
          {now.scope === "none"
            ? "Only people with access can open the link"
            : `${now.scope === "org" ? `Everyone at ${orgName}` : "Everyone on the internet"} with the link ${roles[now.role].toLowerCase()}`}
        </small>
      </div>
      {#if now.scope !== "none"}{@render roleSelect(
          now.role,
          "Access with the link",
          (r) => setAccess({ ...now, role: r }),
          now.scope === "link" ? "edit" : undefined,
        )}{/if}
    </div>
  </div>
  <div class="uv-shar-note" role="status">
    {#if note && !note.failed}{note.text}{#if note.undo}<button type="button" onclick={note.undo}>Undo</button>{/if}{/if}
  </div>
  <div class="uv-shar-note" role="alert">
    {#if note?.failed}{note.text}{/if}
  </div>
  <div class="uv-shar-foot">
    <button type="button" class="uv-shar-btn" data-done={copied || undefined} onclick={copy}>
      {#key String(copied)}<Icon d={copied ? tick : chain} />{/key}<span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button><button
      type="button"
      class="uv-shar-btn"
      data-main="true"
      onclick={async () => {
        if (await invite()) onOpenChange(false);
      }}
    >
      Done
    </button>
  </div>
</dialog>
