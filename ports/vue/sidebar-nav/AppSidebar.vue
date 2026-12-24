<script setup lang="ts">
/**
 * App sidebar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <AppSidebar :items="items" :groups="groups" current="/issues" :workspaces="spaces" :workspace="space" @workspace-change="(v) => (space = v)" :user="{ name }" :status="status" @status-change="(v) => (status = v)" :open="open" @open-change="(v) => (open = v)" />
 *
 * Collapses to a rail of icons: labels become tooltips and groups become menus. In a window under
 * 760px it is a drawer instead, opened with <SidebarButton>. The marker follows the current page, or
 * the group it is folded into. Without CSS anchors it does not slide, and menus open mid-screen.
 */
import { computed, h, ref, shallowRef, useTemplateRef } from "vue";
import { initials, type Status, STATUSES, type Workspace } from "./sidebar-nav";
import { RichText, type Rich } from "./rich";
import type { SidebarGroup, SidebarLink } from "./types";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import Menu from "./Menu.vue";
import "./sidebar-nav.css";

const {
  items,
  groups = [],
  current,
  onNavigate,
  workspaces,
  workspace,
  onWorkspaceChange,
  user,
  status,
  onStatusChange,
  statuses = STATUSES,
  onSearch,
  defaultCollapsed = false,
  onCollapse,
  open,
  onOpenChange,
} = defineProps<{
  items: SidebarLink[];
  groups?: SidebarGroup[];
  /** the href of the page you're on */
  current: string;
  /** for a client-side router: call event.preventDefault() and go there yourself */
  onNavigate?: (href: string, event: MouseEvent) => void;
  workspaces: Workspace[];
  workspace: string;
  onWorkspaceChange: (id: string) => void;
  user: { name: string };
  status: Status;
  onStatusChange: (status: Status) => void;
  /** to rename or translate them */
  statuses?: { value: Status; label: string; note?: string }[];
  /** adds a search button, for example to open a command palette */
  onSearch?: () => void;
  defaultCollapsed?: boolean;
  /** save it, and pass it back as `defaultCollapsed` */
  onCollapse?: (collapsed: boolean) => void;
  /** the drawer, in a window under 760px */
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>();

const collapsed = ref(defaultCollapsed);
const folded = shallowRef<string[]>([]);
const drawer = useTemplateRef<HTMLDialogElement>("drawer");

useEffect(() => {
  const el = drawer.value!;
  if (open && !el.open) {
    el.showModal();
    el.querySelector<HTMLElement>("[data-now]")?.focus();
  } else if (!open && el.open) el.close();
  if (!open) return;
  /* a wider window shows the sidebar itself, so the drawer must not stay over it */
  const wide = matchMedia("(min-width: 760px)"),
    shut = () => {
      if (wide.matches) onOpenChange(false);
    };
  wide.addEventListener("change", shut);
  return () => wide.removeEventListener("change", shut);
}, [() => open, () => onOpenChange]);

const space = computed(() => workspaces.find((w) => w.id === workspace) ?? workspaces[0]);
const mood = computed(() => statuses.find((s) => s.value === status)!);
const tile = (w: Workspace) => h("span", { class: "uv-rail-tile", "aria-hidden": "true", style: { "--_c": w.color } }, [initials(w.name)]);
const go = (href: string) => (e: MouseEvent) => {
  onNavigate?.(href, e);
  if (open) onOpenChange(false);
};
const link = (l: SidebarLink, hidden = false) =>
  h("li", { key: l.href, class: "uv-rail-cell" }, [
    h(
      "a",
      {
        class: "uv-rail-row",
        href: l.href,
        "aria-current": l.href === current ? "page" : undefined,
        "data-now": (l.href === current && !hidden) || undefined,
        onClick: go(l.href),
      },
      [
        h("i", { "aria-hidden": "true" }, [h(RichText, { of: l.icon })]),
        h("span", { class: "uv-rail-lbl" }, [l.label]),
        l.count ? h("span", { class: "uv-rail-n" }, [l.count]) : null,
      ],
    ),
  ]);
/* up and down move through whatever is unfolded */
const onKeyDown = (e: KeyboardEvent) => {
  const all = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(".uv-rail-row")].filter((el) => !el.closest("[inert]"));
  const i = all.indexOf(e.target as HTMLElement),
    to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
  if (i < 0 || to === undefined) return;
  e.preventDefault();
  all[to]?.focus();
};

/* the same content twice: beside the page, and in the drawer */
const inside = (g: SidebarGroup) =>
  g.items.map((l) => ({
    label: l.label,
    href: l.href,
    icon: () => h("i", { "aria-hidden": "true" }, [h(RichText, { of: l.icon })]),
    on: l.href === current,
    pick: go(l.href),
  }));
const body = (rail: boolean, corner: Rich) => [
  h("div", { class: "uv-rail-head" }, [
    h(
      Menu,
      {
        class: "uv-rail-ws",
        title: "Workspaces",
        label: `${space.value.name}, switch workspace`,
        options: workspaces.map((w) => ({
          label: w.name,
          icon: tile(w),
          on: w.id === space.value.id,
          pick: () => w.id !== space.value.id && onWorkspaceChange(w.id),
        })),
      },
      () => [tile(space.value), h("span", { class: "uv-rail-lbl" }, [space.value.name]), h(Icon, { d: "m8 9 4-4 4 4M8 15l4 4 4-4" })],
    ),
    h(RichText, { of: corner }),
  ]),
  onSearch
    ? h("div", { class: "uv-rail-find" }, [
        h("div", { class: "uv-rail-cell" }, [
          h(
            "button",
            {
              type: "button",
              class: "uv-rail-row",
              onClick: () => {
                if (open) onOpenChange(false);
                onSearch();
              },
            },
            [h(Icon, { d: "M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l4.5 4.5" }), h("span", { class: "uv-rail-lbl" }, "Search")],
          ),
        ]),
      ])
    : null,
  h("nav", { "aria-label": "Main", onKeydown: onKeyDown }, [
    h("span", { class: "uv-rail-mark", "aria-hidden": "true" }),
    h("ul", [items.map((l) => link(l))]),
    groups.map((g) => {
      const shut = rail || folded.value.includes(g.label),
        now = shut && g.items.some((l) => l.href === current);
      return h("div", { key: g.label, class: "uv-rail-group" }, [
        rail
          ? h(Menu, { title: g.label, now: now, options: inside(g) }, () => [
              h("i", { "aria-hidden": "true" }, [h(RichText, { of: g.icon })]),
              h("span", { class: "uv-rail-lbl" }, [g.label]),
            ])
          : h("div", { class: "uv-rail-cell" }, [
              h(
                "button",
                {
                  type: "button",
                  class: "uv-rail-row",
                  "aria-expanded": !shut,
                  "data-now": now || undefined,
                  onClick: () => (folded.value = shut ? folded.value.filter((f) => f !== g.label) : [...folded.value, g.label]),
                },
                [h("span", { class: "uv-rail-lbl" }, [g.label]), h(Icon, { class: "uv-rail-end", d: "m6 9 6 6 6-6" })],
              ),
            ]),
        h("div", { class: "uv-rail-fold", inert: shut }, [h("ul", [g.items.map((l) => link(l, shut))])]),
      ]);
    }),
  ]),
  h("div", { class: "uv-rail-foot" }, [
    h(
      Menu,
      {
        class: "uv-rail-user",
        title: "Status",
        options: statuses.map((s) => ({
          label: s.label,
          note: s.note,
          icon: h("span", { class: "uv-rail-dot", "data-s": s.value }),
          on: s.value === status,
          pick: () => onStatusChange(s.value),
        })),
      },
      () => [
        h("span", { class: "uv-rail-av", "aria-hidden": "true" }, [initials(user.name), h("span", { class: "uv-rail-dot", "data-s": status })]),
        h("span", { class: "uv-rail-lbl" }, [user.name, h("small", [mood.value.label])]),
      ],
    ),
  ]),
];
</script>

<template>
  <aside class="uv-rail" aria-label="Sidebar" :data-rail="collapsed || undefined">
    <RichText
      :of="
        () =>
          body(
            collapsed,
            h(
              'button',
              {
                type: 'button',
                class: 'uv-rail-row uv-rail-ib',
                'aria-label': collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                onClick: () => {
                  const wasCollapsed = collapsed;
                  collapsed = !wasCollapsed;
                  onCollapse?.(!wasCollapsed);
                },
              },
              [h(Icon, { d: 'M3.5 4.5h17v15h-17zM9.5 4.5v15M15.5 10l-2 2 2 2' })],
            ),
          )
      "
    />
  </aside>
  <dialog
    ref="drawer"
    class="uv-rail uv-rail-drawer"
    aria-label="Sidebar"
    @cancel="
      (e) => {
        if (e.target === (e.currentTarget as HTMLDialogElement)) {
          e.preventDefault();
          onOpenChange(false);
        }
      }
    "
    @close="open && onOpenChange(false)"
    @click="
      (e) => {
        /* a click on the backdrop lands on the dialog itself */
        const r = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
        if (e.target === (e.currentTarget as HTMLDialogElement) && (e.clientX < r.left || e.clientX > r.right)) onOpenChange(false);
      }
    "
  >
    <RichText
      :of="
        () =>
          body(
            false,
            h('button', { type: 'button', class: 'uv-rail-row uv-rail-ib', 'aria-label': 'Close sidebar', onClick: () => onOpenChange(false) }, [
              h(Icon, { d: 'M6 6l12 12M18 6 6 18' }),
            ]),
          )
      "
    />
  </dialog>
</template>
