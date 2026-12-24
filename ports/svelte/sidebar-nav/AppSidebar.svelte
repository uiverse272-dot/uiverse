<script lang="ts">
  /**
   * App sidebar. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <AppSidebar {items} {groups} current="/issues" workspaces={spaces} workspace={space} onWorkspaceChange={(v) => (space = v)} user={{ name }} {status} onStatusChange={(v) => (status = v)} {open} onOpenChange={(v) => (open = v)} />
   *
   * Collapses to a rail of icons: labels become tooltips and groups become menus. In a window under
   * 760px it is a drawer instead, opened with <SidebarButton>. The marker follows the current page, or
   * the group it is folded into. Without CSS anchors it does not slide, and menus open mid-screen.
   */
  import { untrack } from "svelte";
  import { initials, type Status, STATUSES, type Workspace } from "./sidebar-nav";
  import RichText from "./RichText.svelte";
  import { bind, type Rich } from "./rich";
  import type { SidebarGroup, SidebarLink } from "./types";
  import Icon from "./Icon.svelte";
  import Menu from "./Menu.svelte";
  import "./sidebar-nav.css";

  let {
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
  }: {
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
  } = $props();

  let collapsed = $state(untrack(() => defaultCollapsed));
  let folded = $state.raw<string[]>([]);
  let drawer = $state<HTMLDialogElement>();

  $effect(() => {
    void onOpenChange;
    const el = drawer!;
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
  });

  const space = $derived(workspaces.find((w) => w.id === workspace) ?? workspaces[0]);
  const mood = $derived(statuses.find((s) => s.value === status)!);
  const go = (href: string) => (e: MouseEvent) => {
    onNavigate?.(href, e);
    if (open) onOpenChange(false);
  };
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
    g.items.map((l) => ({ label: l.label, href: l.href, icon: bind(icon, l), on: l.href === current, pick: go(l.href) }));

  const options = $derived(
    statuses.map((s: { value: Status; label: string; note?: string | undefined }) => ({
      label: s.label,
      note: s.note,
      icon: bind(icon3, s),
      on: s.value === status,
      pick: () => onStatusChange(s.value),
    })),
  );
</script>

{#snippet tile(w: Workspace)}<span class="uv-rail-tile" aria-hidden="true" style:--_c={w.color}>{initials(w.name)}</span>{/snippet}

{#snippet link(l: SidebarLink, hidden = false)}<li class="uv-rail-cell">
    <a
      class="uv-rail-row"
      href={l.href}
      aria-current={l.href === current ? "page" : undefined}
      data-now={(l.href === current && !hidden) || undefined}
      onclick={go(l.href)}
    >
      <i aria-hidden="true"><RichText of={l.icon} /></i><span class="uv-rail-lbl">{l.label}</span>{#if l.count}<span class="uv-rail-n">
          {l.count}
        </span>{/if}
    </a>
  </li>{/snippet}

{#snippet icon(l: SidebarLink)}<i aria-hidden="true"><RichText of={l.icon} /></i>{/snippet}

{#snippet icon2(w: Workspace)}{@render tile(w)}{/snippet}

{#snippet icon3(s: { value: Status; label: string; note?: string | undefined })}<span class="uv-rail-dot" data-s={s.value}></span>{/snippet}

{#snippet body(rail: boolean, corner: Rich)}<div class="uv-rail-head">
    <Menu
      class="uv-rail-ws"
      title="Workspaces"
      label={`${space.name}, switch workspace`}
      options={workspaces.map((w) => ({
        label: w.name,
        icon: bind(icon2, w),
        on: w.id === space.id,
        pick: () => w.id !== space.id && onWorkspaceChange(w.id),
      }))}
    >
      {@render tile(space)}<span class="uv-rail-lbl">{space.name}</span><Icon d="m8 9 4-4 4 4M8 15l4 4 4-4" />
    </Menu><RichText of={corner} />
  </div>
  {#if onSearch}<div class="uv-rail-find">
      <div class="uv-rail-cell">
        <button
          type="button"
          class="uv-rail-row"
          onclick={() => {
            if (open) onOpenChange(false);
            onSearch();
          }}
        >
          <Icon d="M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l4.5 4.5" /><span class="uv-rail-lbl">Search</span>
        </button>
      </div>
    </div>{/if}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <nav aria-label="Main" onkeydown={onKeyDown}>
    <span class="uv-rail-mark" aria-hidden="true"></span>
    <ul>
      {#each items as l}{@render link(l)}{/each}
    </ul>
    {#each groups as g}{const shut = $derived(rail || folded.includes(g.label))}{const now = $derived(
        shut && g.items.some((l) => l.href === current),
      )}
      <div class="uv-rail-group">
        {#if rail}<Menu title={g.label} {now} options={inside(g)}>
            <i aria-hidden="true"><RichText of={g.icon} /></i><span class="uv-rail-lbl">{g.label}</span>
          </Menu>{:else}<div class="uv-rail-cell">
            <button
              type="button"
              class="uv-rail-row"
              aria-expanded={!shut}
              data-now={now || undefined}
              onclick={() => (folded = shut ? folded.filter((f) => f !== g.label) : [...folded, g.label])}
            >
              <span class="uv-rail-lbl">{g.label}</span><Icon class="uv-rail-end" d="m6 9 6 6 6-6" />
            </button>
          </div>{/if}
        <div class="uv-rail-fold" inert={shut}>
          <ul>
            {#each g.items as l}{@render link(l, shut)}{/each}
          </ul>
        </div>
      </div>{/each}
  </nav>
  <div class="uv-rail-foot">
    <Menu class="uv-rail-user" title="Status" {options}>
      <span class="uv-rail-av" aria-hidden="true">{initials(user.name)}<span class="uv-rail-dot" data-s={status}></span></span><span
        class="uv-rail-lbl"
      >
        {user.name}<small>{mood.label}</small>
      </span>
    </Menu>
  </div>{/snippet}

<aside class="uv-rail" aria-label="Sidebar" data-rail={collapsed || undefined}>
  {#snippet corner2()}<button
      type="button"
      class="uv-rail-row uv-rail-ib"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      onclick={() => {
        const wasCollapsed = collapsed;
        collapsed = !wasCollapsed;
        onCollapse?.(!wasCollapsed);
      }}
    >
      <Icon d="M3.5 4.5h17v15h-17zM9.5 4.5v15M15.5 10l-2 2 2 2" />
    </button>{/snippet}{@render body(collapsed, corner2)}
</aside>
<dialog
  bind:this={drawer}
  class="uv-rail uv-rail-drawer"
  aria-label="Sidebar"
  oncancel={(e) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      onOpenChange(false);
    }
  }}
  onclose={() => open && onOpenChange(false)}
  onclick={(e) => {
    /* a click on the backdrop lands on the dialog itself */
    const r = e.currentTarget.getBoundingClientRect();
    if (e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right)) onOpenChange(false);
  }}
>
  {#snippet corner3()}<button type="button" class="uv-rail-row uv-rail-ib" aria-label="Close sidebar" onclick={() => onOpenChange(false)}>
      <Icon d="M6 6l12 12M18 6 6 18" />
    </button>{/snippet}{@render body(false, corner3)}
</dialog>
