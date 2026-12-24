<script setup lang="ts">
/**
 * Permissions matrix. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PermissionsMatrix :roles="roles" :actions="actions" :areas="areas" :value="granted" @save="(next, changes) => api.save(changes)" />
 *
 * `value` holds what each role may do, as "row:action". Edits stay in here until they are reviewed and
 * `onSave` resolves; update `value` before it does. If it rejects, the message is shown and no edit is lost.
 * Actions can need others (Delete needs Edit): those follow along, and a note says why. The table is one
 * tab stop: arrow keys, Home and End move, Space or Enter toggles, Ctrl Z takes the last step back.
 */
import { computed, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type Action, and, type Area, type Granted, plural, reason, type Role, type RoleChange, type Row } from "./permissions-matrix";
import { useEffect } from "./effect";
import Box from "./Box.vue";
import "./permissions-matrix.css";

const { roles, actions, areas, value, onSave, startRole } = defineProps<{
  roles: Role[];
  actions: Action[];
  areas: Area[];
  value: Granted;
  /** `next` is the whole new value, `changes` only what differs */
  onSave: (next: Granted, changes: RoleChange[]) => Promise<unknown>;
  startRole?: string;
}>();

const id = useId();
const table = useTemplateRef<HTMLTableElement>("table");
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const noteEl = useTemplateRef<HTMLDivElement>("noteEl");
let anchor = null as HTMLElement | null;
const roleId = ref(startRole ?? roles[0].id);
const draft = shallowRef<Granted>({});
const query = ref("");
const at = ref("");
const back = shallowRef<Granted | null>(null);
const note = shallowRef<{ text: string; cells: string[] } | null>(null);
const state = ref<"" | "saving" | "saved" | "discarded">("");
const error = ref("");

const role = computed(() => roles.find((r) => r.id === roleId.value) ?? roles[0]);
const rows = computed(() => areas.flatMap((a) => a.rows));
const cellsOf = (row: Row) => actions.filter((a) => !row.without?.includes(a.id)).map((a) => `${row.id}:${a.id}`);
const every = computed(() => rows.value.flatMap(cellsOf));
const granted = (r: string) => draft.value[r] ?? value[r] ?? [];
const on = computed(() => new Set(granted(role.value.id)));
const saved = computed(() => new Set(value[role.value.id]));
const changes = computed(() =>
  roles
    .map((r): RoleChange => {
      const now = granted(r.id),
        was = value[r.id] ?? [];
      return {
        role: r.id,
        added: every.value.filter((k) => now.includes(k) && !was.includes(k)),
        removed: every.value.filter((k) => !now.includes(k) && was.includes(k)),
      };
    })
    .filter((c) => c.added.length + c.removed.length),
);
const size = (c?: RoleChange) => (c ? c.added.length + c.removed.length : 0);
const total = computed(() => changes.value.reduce((n, c) => n + size(c), 0));

const q = computed(() => query.value.trim().toLowerCase());
const shown = computed(() =>
  areas
    .map((a) => ({ ...a, rows: a.rows.filter((r) => `${r.name} ${r.note ?? ""} ${a.name}`.toLowerCase().includes(q.value)) }))
    .filter((a) => a.rows.length),
);
const inColumn = (a: Action) =>
  shown.value
    .flatMap((s) => s.rows)
    .filter((r) => !r.without?.includes(a.id))
    .map((r) => `${r.id}:${a.id}`);
/* the checkboxes line by line, for the arrow keys */
const lines = computed<(string | null)[][]>(() => [
  [null, ...actions.map((a) => (inColumn(a).length ? `*:${a.id}` : null))],
  ...shown.value.flatMap((a) => [
    [`${a.id}/*`],
    ...a.rows.map((r) => [`${r.id}:*`, ...actions.map((x) => (r.without?.includes(x.id) ? null : `${r.id}:${x.id}`))]),
  ]),
]);
const entry = computed(() =>
  lines.value.some((l) => l.includes(at.value)) ? at.value : lines.value.flat().find((k) => k && every.value.includes(k)),
);

/* everything an action needs, and what those need in turn */
const needs = (a: string): string[] => (actions.find((x) => x.id === a)?.needs ?? []).flatMap((n) => [n, ...needs(n)]);
function toggled(from: string[], keys: string[], turnOn: boolean) {
  const next = new Set(from);
  for (const key of keys) {
    const row = key.slice(0, key.lastIndexOf(":")),
      action = key.slice(row.length + 1);
    const also = turnOn ? needs(action) : actions.map((a) => a.id).filter((a) => needs(a).includes(action));
    for (const k of [key, ...also.map((a) => `${row}:${a}`)])
      if (turnOn && every.value.includes(k)) next.add(k);
      else next.delete(k);
  }
  return [...next];
}
function change(keys: string[], cause: string | null, el: HTMLElement) {
  if (role.value.locked) return;
  const turnOn = !keys.every((k) => on.value.has(k)),
    next = toggled([...on.value], keys, turnOn);
  const extra = every.value.filter((k) => !keys.includes(k) && on.value.has(k) !== next.includes(k));
  back.value = draft.value;
  draft.value = { ...draft.value, [role.value.id]: next };
  state.value = "";
  anchor = el;
  const names = actions.filter((a) => extra.some((k) => k.endsWith(`:${a.id}`))).map((a) => a.label),
    lots = new Set(extra.map((k) => k.slice(0, k.lastIndexOf(":")))).size;
  note.value =
    cause && extra.length
      ? {
          cells: extra,
          text: `${and(names)} turned ${turnOn ? "on" : "off"}${lots > 1 ? ` in ${lots} rows` : ""}. ${turnOn ? `${cause} needs ${names.length > 1 ? "them" : "it"}` : `${names.length > 1 ? "They need" : "It needs"} ${cause}`}.`,
        }
      : null;
}
function undo() {
  if (!back.value) return;
  draft.value = back.value;
  back.value = null;
  note.value = null;
  state.value = "";
}
const toTable = () => table.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
function discard() {
  back.value = draft.value;
  draft.value = {};
  note.value = null;
  state.value = "discarded";
  toTable();
}
async function save() {
  state.value = "saving";
  error.value = "";
  try {
    await onSave({ ...value, ...draft.value }, changes.value);
    draft.value = {};
    back.value = null;
    state.value = "saved";
    dialog.value?.close();
    toTable();
  } catch (e) {
    error.value = reason(e);
    state.value = "";
  }
}

useEffect(() => {
  const el = noteEl.value!,
    by = anchor;
  if (!note.value || !by) return;
  el.showPopover();
  const r = by.getBoundingClientRect(),
    above = r.top - el.offsetHeight - 10;
  el.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - el.offsetWidth - 8, r.left + r.width / 2 - el.offsetWidth / 2))}px`;
  el.style.top = `${above < 8 ? r.bottom + 10 : above}px`;
  const hide = () => (note.value = null),
    t = setTimeout(hide, 7000);
  addEventListener("scroll", hide, { capture: true, passive: true });
  return () => {
    clearTimeout(t);
    removeEventListener("scroll", hide, { capture: true });
    if (el.isConnected) el.hidePopover();
  };
}, [note]);

function onKeyDown(e: KeyboardEvent) {
  const el = e.target as HTMLElement,
    key = el.dataset.k;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && back.value) {
    e.preventDefault();
    return undo();
  }
  if (e.key === "Escape" && note.value) {
    note.value = null;
    return;
  }
  if (!key) return;
  if (e.key === "Enter") {
    e.preventDefault();
    return el.click();
  }
  const y = lines.value.findIndex((l) => l.includes(key)),
    x = lines.value[y].indexOf(key),
    flip = getComputedStyle(el).direction === "rtl" ? -1 : 1;
  const line = lines.value[y].filter(Boolean),
    column = lines.value.map((l) => l[x]),
    all = lines.value.flat().filter(Boolean),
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
  if (next) [...table.value!.querySelectorAll<HTMLElement>("[data-k]")].find((b) => b.dataset.k === next)?.focus();
}

const title = (r: string) => roles.find((x) => x.id === r)?.name;

const keysOf = (a: { rows: Row[]; id: string; name: string }, x: Action) => a.rows.flatMap(cellsOf).filter((k) => k.endsWith(`:${x.id}`));
const kOf = (r: Row, x: Action) => `${r.id}:${x.id}`;
const changedOf = (r: Row, x: Action) => on.value.has(kOf(r, x)) !== saved.value.has(kOf(r, x));
const onClick = () => {
  note.value = null;
  error.value = "";
  dialog.value?.showModal();
};
const plusOf = (c: RoleChange, k: string) => c.added.includes(k);
const rowOf = (k: string) => rows.value.find((r) => k.startsWith(`${r.id}:`))!;
</script>

<template>
  <div class="uv-pmat">
    <div class="uv-pmat-in">
      <nav class="uv-pmat-side" :aria-labelledby="`${id}-roles`">
        <h2 :id="`${id}-roles`">Roles</h2>
        <ul>
          <li v-for="r in roles">
            <button
              type="button"
              class="uv-pmat-role"
              :aria-current="r === role || undefined"
              @click="
                () => {
                  roleId = r.id;
                  note = null;
                }
              "
            >
              <span>{{ r.name }}</span
              ><svg v-if="r.locked" viewBox="0 0 24 24" role="img" aria-label="Locked"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" /></svg
              ><em v-if="size(changes.find((c) => c.role === r.id))"
                >{{ size(changes.find((c) => c.role === r.id)) }}<span class="uv-pmat-vh">{{ " " }}unsaved</span></em
              ><small v-if="r.members !== undefined"
                >{{ r.members }}<span class="uv-pmat-vh">{{ " " }}members</span></small
              >
            </button>
          </li>
        </ul>
      </nav>
      <div>
        <div class="uv-pmat-head">
          <div>
            <h2 :id="`${id}-name`">{{ role.name }}</h2>
            <p v-if="role.note">{{ role.note }}</p>
          </div>
          <input
            type="search"
            aria-label="Search permissions"
            placeholder="Search permissions"
            :value="query"
            @input="
              (e) => {
                query = (e.target as HTMLInputElement).value;
                note = null;
              }
            "
            @keydown="
              (e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  toTable();
                }
              }
            "
          />
        </div>
        <table
          v-if="shown.length"
          ref="table"
          role="grid"
          :aria-labelledby="`${id}-name`"
          :aria-readonly="role.locked || undefined"
          @keydown="onKeyDown"
        >
          <thead>
            <tr>
              <td>Permission</td>
              <th v-for="a in actions" :key="a.id" scope="col">
                <label
                  >{{ a.label
                  }}<Box
                    v-if="inColumn(a).length"
                    :k="`*:${a.id}`"
                    :label="`${a.label}, every permission shown`"
                    :keys="inColumn(a)"
                    :on="on"
                    :locked="role.locked"
                    :first="entry === `*:${a.id}`"
                    @reach="(next) => (at = next)"
                    @flip="(el) => change(inColumn(a), a.label, el)"
                /></label>
              </th>
            </tr>
          </thead>
          <tbody v-for="a in shown" :key="a.id">
            <tr class="uv-pmat-area">
              <th scope="rowgroup">
                <label
                  ><Box
                    :k="`${a.id}/*`"
                    :label="`${a.name}, all permissions`"
                    :keys="a.rows.flatMap(cellsOf)"
                    :on="on"
                    :locked="role.locked"
                    :first="entry === `${a.id}/*`"
                    @reach="(next) => (at = next)"
                    @flip="(el) => change(a.rows.flatMap(cellsOf), null, el)"
                  />{{ a.name }}</label
                >
              </th>
              <td v-for="x in actions">
                <template v-if="keysOf(a, x).length">{{ `${keysOf(a, x).filter((k) => on.has(k)).length}/${keysOf(a, x).length}` }}</template>
              </td>
            </tr>
            <tr v-for="r in a.rows" :key="r.id" class="uv-pmat-row">
              <th scope="row">
                <label
                  ><Box
                    :k="`${r.id}:*`"
                    :label="`${r.name}, all actions`"
                    :keys="cellsOf(r)"
                    :on="on"
                    :locked="role.locked"
                    :first="entry === `${r.id}:*`"
                    @reach="(next) => (at = next)"
                    @flip="(el) => change(cellsOf(r), null, el)"
                  /><span
                    >{{ r.name }}<small v-if="r.note"> {{ r.note }}</small></span
                  ></label
                >
              </th>
              <template v-for="x in actions" :key="x.id"
                ><td v-if="r.without?.includes(x.id)" class="uv-pmat-na" :title="`${x.label} does not apply here`">–</td>
                <td
                  v-else
                  class="uv-pmat-cell"
                  :data-changed="changedOf(r, x) || undefined"
                  :data-flash="note?.cells.includes(kOf(r, x)) || undefined"
                >
                  <label
                    ><Box
                      :k="kOf(r, x)"
                      :label="`${r.name}: ${x.label}${changedOf(r, x) ? ', unsaved' : ''}`"
                      :keys="[kOf(r, x)]"
                      :on="on"
                      :locked="role.locked"
                      :first="entry === kOf(r, x)"
                      @reach="(next) => (at = next)"
                      @flip="(el) => change([kOf(r, x)], x.label, el)"
                  /></label></td
              ></template>
            </tr>
          </tbody>
        </table>
        <div v-else class="uv-pmat-none">
          <p role="status">No permission matches “{{ query.trim() }}”.</p>
          <button
            type="button"
            @click="
              (e) => {
                (e.currentTarget as HTMLButtonElement).closest('.uv-pmat')?.querySelector('input')?.focus();
                query = '';
              }
            "
          >
            Clear search
          </button>
        </div>
        <div class="uv-pmat-bar" :data-dirty="total > 0 || undefined">
          <template v-if="total"
            ><p>
              <b>{{ plural(total, "change") }}</b
              >{{
                changes
                  .map(
                    (c) =>
                      `${title(c.role)} ${[c.added.length ? `+${c.added.length}` : "", c.removed.length ? `−${c.removed.length}` : ""].join(" ").trim()}`,
                  )
                  .join(", ")
              }}
            </p>
            <button type="button" class="uv-pmat-btn" @click="discard">Discard</button
            ><button type="button" class="uv-pmat-btn" data-main="true" @click="onClick">Review</button></template
          >
          <p v-else role="status">
            <template v-if="state === 'saved'">{{ "All changes saved" }}</template
            ><template v-else
              ><template v-if="state === 'discarded'"
                >Changes discarded.
                <button
                  type="button"
                  @click="
                    () => {
                      undo();
                      toTable();
                    }
                  "
                >
                  Undo
                </button></template
              ><template v-else>{{ "No unsaved changes" }}</template></template
            >
          </p>
        </div>
      </div>
    </div>
    <span class="uv-pmat-vh" role="status"
      ><template v-if="note">{{ `${note.text} Undo with Control Z.` }}</template></span
    >
    <div ref="noteEl" popover="manual" class="uv-pmat-note">
      {{ note?.text
      }}<button
        type="button"
        @click="
          () => {
            undo();
            anchor?.focus();
          }
        "
      >
        Undo
      </button>
    </div>
    <dialog ref="dialog" class="uv-pmat-dialog" :aria-labelledby="`${id}-review`" @cancel="(e) => state === 'saving' && e.preventDefault()">
      <h2 :id="`${id}-review`">Review changes</h2>
      <div class="uv-pmat-list">
        <section v-for="c in changes" :key="c.role" :aria-label="title(c.role)">
          <h3>{{ title(c.role) }}</h3>
          <ul>
            <li v-for="k in every.filter((k) => c.added.includes(k) || c.removed.includes(k))" :data-on="plusOf(c, k) || undefined">
              <b :aria-label="plusOf(c, k) ? 'Added' : 'Removed'" role="img">{{ plusOf(c, k) ? "+" : "−" }}</b
              ><span
                >{{ actions.find((a) => k === `${rowOf(k).id}:${a.id}`)!.label }} <small>{{ rowOf(k).name }}</small></span
              ><button
                type="button"
                :disabled="state === 'saving'"
                :aria-label="`Undo ${actions.find((a) => k === `${rowOf(k).id}:${a.id}`)!.label}, ${rowOf(k).name}`"
                @click="
                  (e) => {
                    (e.currentTarget as HTMLButtonElement).closest('dialog')?.querySelector<HTMLElement>('[data-cancel]')?.focus();
                    draft = { ...draft, [c.role]: toggled(granted(c.role), [k], !plusOf(c, k)) };
                  }
                "
              >
                Undo
              </button>
            </li>
          </ul>
        </section>
        <p v-if="!total">Nothing left to save.</p>
      </div>
      <div class="uv-pmat-foot">
        <p v-if="error" role="alert">{{ error }}</p>
        <button type="button" class="uv-pmat-btn" data-cancel="true" :disabled="state === 'saving'" @click="dialog?.close()">Keep editing</button
        ><button type="button" class="uv-pmat-btn" data-main="true" :disabled="!total || state === 'saving'" @click="save">
          <span aria-live="polite">{{ state === "saving" ? "Saving…" : `Save ${plural(total, "change")}` }}</span>
        </button>
      </div>
    </dialog>
  </div>
</template>
