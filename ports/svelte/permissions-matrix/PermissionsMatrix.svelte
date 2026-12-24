<script lang="ts">
  /**
   * Permissions matrix. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <PermissionsMatrix {roles} {actions} {areas} value={granted} onSave={(next, changes) => api.save(changes)} />
   *
   * `value` holds what each role may do, as "row:action". Edits stay in here until they are reviewed and
   * `onSave` resolves; update `value` before it does. If it rejects, the message is shown and no edit is lost.
   * Actions can need others (Delete needs Edit): those follow along, and a note says why. The table is one
   * tab stop: arrow keys, Home and End move, Space or Enter toggles, Ctrl Z takes the last step back.
   */
  import { untrack } from "svelte";
  import { type Action, and, type Area, type Granted, plural, reason, type Role, type RoleChange, type Row } from "./permissions-matrix";
  import Box from "./Box.svelte";
  import "./permissions-matrix.css";

  let {
    roles,
    actions,
    areas,
    value,
    onSave,
    startRole,
  }: {
    roles: Role[];
    actions: Action[];
    areas: Area[];
    value: Granted;
    /** `next` is the whole new value, `changes` only what differs */
    onSave: (next: Granted, changes: RoleChange[]) => Promise<unknown>;
    startRole?: string;
  } = $props();

  const id = $props.id();
  let table = $state<HTMLTableElement>();
  let dialog = $state<HTMLDialogElement>();
  let noteEl = $state<HTMLDivElement>();
  let anchor = null as HTMLElement | null;
  let roleId = $state(untrack(() => startRole ?? roles[0].id));
  let draft = $state.raw<Granted>({});
  let query = $state("");
  let at = $state("");
  let back = $state.raw<Granted | null>(null);
  let note = $state.raw<{ text: string; cells: string[] } | null>(null);
  let mode = $state<"" | "saving" | "saved" | "discarded">("");
  let error = $state("");

  const role = $derived(roles.find((r) => r.id === roleId) ?? roles[0]);
  const rows = $derived(areas.flatMap((a) => a.rows));
  const cellsOf = (row: Row) => actions.filter((a) => !row.without?.includes(a.id)).map((a) => `${row.id}:${a.id}`);
  const every = $derived(rows.flatMap(cellsOf));
  const granted = (r: string) => draft[r] ?? value[r] ?? [];
  const on = $derived(new Set(granted(role.id)));
  const saved = $derived(new Set(value[role.id]));
  const changes = $derived(
    roles
      .map((r): RoleChange => {
        const now = granted(r.id),
          was = value[r.id] ?? [];
        return {
          role: r.id,
          added: every.filter((k) => now.includes(k) && !was.includes(k)),
          removed: every.filter((k) => !now.includes(k) && was.includes(k)),
        };
      })
      .filter((c) => c.added.length + c.removed.length),
  );
  const size = (c?: RoleChange) => (c ? c.added.length + c.removed.length : 0);
  const total = $derived(changes.reduce((n, c) => n + size(c), 0));

  const q = $derived(query.trim().toLowerCase());
  const shown = $derived(
    areas
      .map((a) => ({ ...a, rows: a.rows.filter((r) => `${r.name} ${r.note ?? ""} ${a.name}`.toLowerCase().includes(q)) }))
      .filter((a) => a.rows.length),
  );
  const inColumn = (a: Action) =>
    shown
      .flatMap((s) => s.rows)
      .filter((r) => !r.without?.includes(a.id))
      .map((r) => `${r.id}:${a.id}`);
  /* the checkboxes line by line, for the arrow keys */
  const lines: (string | null)[][] = $derived([
    [null, ...actions.map((a) => (inColumn(a).length ? `*:${a.id}` : null))],
    ...shown.flatMap((a) => [
      [`${a.id}/*`],
      ...a.rows.map((r) => [`${r.id}:*`, ...actions.map((x) => (r.without?.includes(x.id) ? null : `${r.id}:${x.id}`))]),
    ]),
  ]);
  const entry = $derived(lines.some((l) => l.includes(at)) ? at : lines.flat().find((k) => k && every.includes(k)));

  /* everything an action needs, and what those need in turn */
  const needs = (a: string): string[] => (actions.find((x) => x.id === a)?.needs ?? []).flatMap((n) => [n, ...needs(n)]);
  function toggled(from: string[], keys: string[], turnOn: boolean) {
    const next = new Set(from);
    for (const key of keys) {
      const row = key.slice(0, key.lastIndexOf(":")),
        action = key.slice(row.length + 1);
      const also = turnOn ? needs(action) : actions.map((a) => a.id).filter((a) => needs(a).includes(action));
      for (const k of [key, ...also.map((a) => `${row}:${a}`)])
        if (turnOn && every.includes(k)) next.add(k);
        else next.delete(k);
    }
    return [...next];
  }
  function change(keys: string[], cause: string | null, el: HTMLElement) {
    if (role.locked) return;
    const turnOn = !keys.every((k) => on.has(k)),
      next = toggled([...on], keys, turnOn);
    const extra = every.filter((k) => !keys.includes(k) && on.has(k) !== next.includes(k));
    back = draft;
    draft = { ...draft, [role.id]: next };
    mode = "";
    anchor = el;
    const names = actions.filter((a) => extra.some((k) => k.endsWith(`:${a.id}`))).map((a) => a.label),
      lots = new Set(extra.map((k) => k.slice(0, k.lastIndexOf(":")))).size;
    note =
      cause && extra.length
        ? {
            cells: extra,
            text: `${and(names)} turned ${turnOn ? "on" : "off"}${lots > 1 ? ` in ${lots} rows` : ""}. ${turnOn ? `${cause} needs ${names.length > 1 ? "them" : "it"}` : `${names.length > 1 ? "They need" : "It needs"} ${cause}`}.`,
          }
        : null;
  }
  function undo() {
    if (!back) return;
    draft = back;
    back = null;
    note = null;
    mode = "";
  }
  const toTable = () => table?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  function discard() {
    back = draft;
    draft = {};
    note = null;
    mode = "discarded";
    toTable();
  }
  async function save() {
    mode = "saving";
    error = "";
    try {
      await onSave({ ...value, ...draft }, changes);
      draft = {};
      back = null;
      mode = "saved";
      dialog?.close();
      toTable();
    } catch (e) {
      error = reason(e);
      mode = "";
    }
  }

  $effect(() => {
    const el = noteEl!,
      by = anchor;
    if (!note || !by) return;
    el.showPopover();
    const r = by.getBoundingClientRect(),
      above = r.top - el.offsetHeight - 10;
    el.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - el.offsetWidth - 8, r.left + r.width / 2 - el.offsetWidth / 2))}px`;
    el.style.top = `${above < 8 ? r.bottom + 10 : above}px`;
    const hide = () => (note = null),
      t = setTimeout(hide, 7000);
    addEventListener("scroll", hide, { capture: true, passive: true });
    return () => {
      clearTimeout(t);
      removeEventListener("scroll", hide, { capture: true });
      if (el.isConnected) el.hidePopover();
    };
  });

  function onKeyDown(e: KeyboardEvent) {
    const el = e.target as HTMLElement,
      key = el.dataset.k;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && back) {
      e.preventDefault();
      return undo();
    }
    if (e.key === "Escape" && note) {
      note = null;
      return;
    }
    if (!key) return;
    if (e.key === "Enter") {
      e.preventDefault();
      return el.click();
    }
    const y = lines.findIndex((l) => l.includes(key)),
      x = lines[y].indexOf(key),
      flip = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const line = lines[y].filter(Boolean),
      column = lines.map((l) => l[x]),
      all = lines.flat().filter(Boolean),
      far = e.ctrlKey || e.metaKey;
    const side = { ArrowRight: flip, ArrowLeft: -flip }[e.key];
    const next = side
      ? line[line.indexOf(key) + side]
      : e.key === "ArrowDown"
        ? column.slice(y + 1).find(Boolean)
        : e.key === "ArrowUp"
          ? column.slice(0, y).filter(Boolean).at(-1)
          : e.key === "Home"
            ? (far ? all : line)[0]
            : e.key === "End"
              ? (far ? all : line).at(-1)
              : undefined;
    if (next === undefined && !side && !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (next) [...table!.querySelectorAll<HTMLElement>("[data-k]")].find((b) => b.dataset.k === next)?.focus();
  }

  const title = (r: string) => roles.find((x) => x.id === r)?.name;
</script>

<div class="uv-pmat">
  <div class="uv-pmat-in">
    <nav class="uv-pmat-side" aria-labelledby={`${id}-roles`}>
      <h2 id={`${id}-roles`}>Roles</h2>
      <ul>
        {#each roles as r}{const n = $derived(size(changes.find((c) => c.role === r.id)))}
          <li>
            <button
              type="button"
              class="uv-pmat-role"
              aria-current={r === role || undefined}
              onclick={() => {
                roleId = r.id;
                note = null;
              }}
            >
              <span>{r.name}</span>{#if r.locked}<svg viewBox="0 0 24 24" role="img" aria-label="Locked">
                  <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />
                </svg>{/if}{#if n}<em>{n}<span class="uv-pmat-vh">{" "}unsaved</span></em>{/if}{#if r.members !== undefined}<small>
                  {r.members}<span class="uv-pmat-vh">{" "}members</span>
                </small>{/if}
            </button>
          </li>{/each}
      </ul>
    </nav>
    <div>
      <div class="uv-pmat-head">
        <div>
          <h2 id={`${id}-name`}>{role.name}</h2>
          {#if role.note}<p>{role.note}</p>{/if}
        </div>
        <input
          type="search"
          aria-label="Search permissions"
          placeholder="Search permissions"
          value={query}
          oninput={(e) => {
            query = e.currentTarget.value;
            note = null;
          }}
          onkeydown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              toTable();
            }
          }}
        />
      </div>
      {#if shown.length}<table
          bind:this={table}
          role="grid"
          aria-labelledby={`${id}-name`}
          aria-readonly={role.locked || undefined}
          onkeydown={onKeyDown}
        >
          <thead>
            <tr>
              <td>Permission</td>{#each actions as a (a.id)}<th scope="col">
                  <label>
                    {a.label}{#if inColumn(a).length}<Box
                        k={`*:${a.id}`}
                        label={`${a.label}, every permission shown`}
                        keys={inColumn(a)}
                        {on}
                        locked={role.locked}
                        first={entry === `*:${a.id}`}
                        onReach={(next) => (at = next)}
                        onFlip={(el) => change(inColumn(a), a.label, el)}
                      />{/if}
                  </label>
                </th>{/each}
            </tr>
          </thead>{#each shown as a (a.id)}<tbody>
              <tr class="uv-pmat-area">
                <th scope="rowgroup">
                  <label>
                    <Box
                      k={`${a.id}/*`}
                      label={`${a.name}, all permissions`}
                      keys={a.rows.flatMap(cellsOf)}
                      {on}
                      locked={role.locked}
                      first={entry === `${a.id}/*`}
                      onReach={(next) => (at = next)}
                      onFlip={(el) => change(a.rows.flatMap(cellsOf), null, el)}
                    />{a.name}
                  </label>
                </th>{#each actions as x}{const keys = $derived(a.rows.flatMap(cellsOf).filter((k) => k.endsWith(`:${x.id}`)))}<td>
                    {#if keys.length}{`${keys.filter((k) => on.has(k)).length}/${keys.length}`}{/if}
                  </td>{/each}
              </tr>{#each a.rows as r (r.id)}<tr class="uv-pmat-row">
                  <th scope="row">
                    <label>
                      <Box
                        k={`${r.id}:*`}
                        label={`${r.name}, all actions`}
                        keys={cellsOf(r)}
                        {on}
                        locked={role.locked}
                        first={entry === `${r.id}:*`}
                        onReach={(next) => (at = next)}
                        onFlip={(el) => change(cellsOf(r), null, el)}
                      /><span>
                        {r.name}{#if r.note}<small> {r.note}</small>{/if}
                      </span>
                    </label>
                  </th>{#each actions as x (x.id)}{const k = $derived(`${r.id}:${x.id}`)}{const changed = $derived(
                      on.has(k) !== saved.has(k),
                    )}{#if r.without?.includes(x.id)}<td class="uv-pmat-na" title={`${x.label} does not apply here`}>–</td>{:else}<td
                        class="uv-pmat-cell"
                        data-changed={changed || undefined}
                        data-flash={note?.cells.includes(k) || undefined}
                      >
                        <label>
                          <Box
                            {k}
                            label={`${r.name}: ${x.label}${changed ? ", unsaved" : ""}`}
                            keys={[k]}
                            {on}
                            locked={role.locked}
                            first={entry === k}
                            onReach={(next) => (at = next)}
                            onFlip={(el) => change([k], x.label, el)}
                          />
                        </label>
                      </td>{/if}{/each}
                </tr>{/each}
            </tbody>{/each}
        </table>{:else}<div class="uv-pmat-none">
          <p role="status">No permission matches “{query.trim()}”.</p>
          <button
            type="button"
            onclick={(e) => {
              e.currentTarget.closest(".uv-pmat")?.querySelector("input")?.focus();
              query = "";
            }}
          >
            Clear search
          </button>
        </div>{/if}
      <div class="uv-pmat-bar" data-dirty={total > 0 || undefined}>
        {#if total}<p>
            <b>{plural(total, "change")}</b>{changes
              .map(
                (c) =>
                  `${title(c.role)} ${[c.added.length ? `+${c.added.length}` : "", c.removed.length ? `−${c.removed.length}` : ""].join(" ").trim()}`,
              )
              .join(", ")}
          </p>
          <button type="button" class="uv-pmat-btn" onclick={discard}>Discard</button><button
            type="button"
            class="uv-pmat-btn"
            data-main="true"
            onclick={() => {
              note = null;
              error = "";
              dialog?.showModal();
            }}
          >
            Review
          </button>{:else}<p role="status">
            {#if mode === "saved"}{"All changes saved"}{:else if mode === "discarded"}Changes discarded. <button
                type="button"
                onclick={() => {
                  undo();
                  toTable();
                }}
              >
                Undo
              </button>{:else}{"No unsaved changes"}{/if}
          </p>{/if}
      </div>
    </div>
  </div>
  <span class="uv-pmat-vh" role="status">
    {#if note}{`${note.text} Undo with Control Z.`}{/if}
  </span>
  <div bind:this={noteEl} popover="manual" class="uv-pmat-note">
    {note?.text}<button
      type="button"
      onclick={() => {
        undo();
        anchor?.focus();
      }}
    >
      Undo
    </button>
  </div>
  <dialog bind:this={dialog} class="uv-pmat-dialog" aria-labelledby={`${id}-review`} oncancel={(e) => mode === "saving" && e.preventDefault()}>
    <h2 id={`${id}-review`}>Review changes</h2>
    <div class="uv-pmat-list">
      {#each changes as c (c.role)}<section aria-label={title(c.role)}>
          <h3>{title(c.role)}</h3>
          <ul>
            {#each every.filter((k) => c.added.includes(k) || c.removed.includes(k)) as k}{const plus = $derived(c.added.includes(k))}{const row =
                $derived(rows.find((r) => k.startsWith(`${r.id}:`))!)}{const action = $derived(actions.find((a) => k === `${row.id}:${a.id}`)!)}
              <li data-on={plus || undefined}>
                <b aria-label={plus ? "Added" : "Removed"} role="img">{plus ? "+" : "−"}</b><span>
                  {action.label} <small>{row.name}</small>
                </span><button
                  type="button"
                  disabled={mode === "saving"}
                  aria-label={`Undo ${action.label}, ${row.name}`}
                  onclick={(e) => {
                    e.currentTarget.closest("dialog")?.querySelector<HTMLElement>("[data-cancel]")?.focus();
                    draft = { ...draft, [c.role]: toggled(granted(c.role), [k], !plus) };
                  }}
                >
                  Undo
                </button>
              </li>{/each}
          </ul>
        </section>{/each}{#if !total}<p>Nothing left to save.</p>{/if}
    </div>
    <div class="uv-pmat-foot">
      {#if error}<p role="alert">{error}</p>{/if}<button
        type="button"
        class="uv-pmat-btn"
        data-cancel="true"
        disabled={mode === "saving"}
        onclick={() => dialog?.close()}
      >
        Keep editing
      </button><button type="button" class="uv-pmat-btn" data-main="true" disabled={!total || mode === "saving"} onclick={save}>
        <span aria-live="polite">{mode === "saving" ? "Saving…" : `Save ${plural(total, "change")}`}</span>
      </button>
    </div>
  </dialog>
</div>
