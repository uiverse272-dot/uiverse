<script lang="ts">
  /**
   * Mega menu navbar. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <MegaNav brand="Portage" items={[{ label: "Product", columns: [{ links }] }, { label: "Pricing", href: "/pricing" }]} {actions} />
   *
   * There is one dropdown: it changes its width, height and place as you move between menus. Hover
   * opens it, a click pins it, arrow keys move through it. Where the bar is under 768px wide the same
   * links go in a drawer. The bar sticks to the top of the element it is in.
   */
  import { onMount, untrack } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { MegaItem, MegaMenu } from "./types";
  import Chevron from "./Chevron.svelte";
  import "./mega-nav.css";

  let {
    brand,
    home = "/",
    items,
    actions = [],
    current,
    label = "Main",
  }: {
    brand: Rich;
    home?: string;
    items: MegaItem[];
    /** the buttons at the end; only the primary one stays when space runs out */
    actions?: { label: string; href: string; primary?: boolean }[];
    /** the href of the page you're on */
    current?: string;
    label?: string;
  } = $props();

  const id = $props.id();
  /* `at` outlives `open`, so the panel is still there while it fades. `morph` is off for a first
     opening, which appears in place instead of travelling from the last one. */
  let menu = $state.raw({ at: -1, open: false, morph: false });
  let nav = $state<HTMLElement>();
  let box = $state<HTMLDivElement>();
  let drawer = $state<HTMLDialogElement>();
  let burger = $state<HTMLButtonElement>();
  let timer = 0;
  let pinned = false;
  let enter = false;
  const tops = () => [...nav!.querySelectorAll<HTMLElement>(".uv-mega-top")];
  const inPanel = (i: number) => [...box!.querySelectorAll<HTMLElement>(`[data-i="${i}"] :is(a[href], button:enabled)`)];

  function show(i: number, how: { pin?: boolean; enter?: boolean } = {}) {
    clearTimeout(timer);
    pinned = !!how.pin || (menu.open && pinned);
    if (menu.open && i === menu.at) {
      if (how.enter) inPanel(i)[0]?.focus({ preventScroll: true });
      return;
    }
    enter = !!how.enter;
    menu = { at: i, open: true, morph: menu.open };
  }
  function close() {
    clearTimeout(timer);
    if (!menu.open) return;
    /* the panel is about to be out of reach, so focus must not stay in it */
    if (box!.contains(document.activeElement)) tops()[menu.at].focus({ preventScroll: true });
    pinned = false;
    menu = { at: menu.at, open: false, morph: menu.morph };
  }
  /* for the effect below: it runs only when this really changes */
  const menuAt = $derived(menu.at);

  $effect(() => {
    void menuAt;
    return untrack(() => {
      if (menu.at < 0) return;
      const el = box!,
        root = el.closest<HTMLElement>(".uv-mega")!,
        panel = el.querySelector<HTMLElement>(`[data-i="${menu.at}"]`)!;
      const place = () => {
        const w = panel.offsetWidth,
          r = root.getBoundingClientRect(),
          t = tops()[menu.at].getBoundingClientRect();
        const middle = t.left + t.width / 2 - r.left;
        const x = Math.round(Math.max(16 - r.left, Math.min(middle - w / 2, document.documentElement.clientWidth - 16 - w - r.left)));
        const vars = { "--w": w, "--h": panel.offsetHeight, "--x": x, "--nx": Math.round(Math.max(20, Math.min(w - 20, middle - x))) };
        for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, `${v}px`);
      };
      place();
      if (enter) inPanel(menu.at)[0]?.focus({ preventScroll: true });
      enter = false;
      const size = new ResizeObserver(place);
      size.observe(root);
      size.observe(panel);
      return () => size.disconnect();
    });
  });
  /* for the effect below: it runs only when this really changes */
  const menuOpen = $derived(menu.open);
  /* for the effect below: it runs only when this really changes */
  const menuAt2 = $derived(menu.at);

  $effect(() => {
    void [menuOpen, menuAt2];
    return untrack(() => {
      if (!menu.open) return;
      const shut = () => (menu = { ...menu, open: false });
      const key = (e: globalThis.KeyboardEvent) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        if (nav!.contains(document.activeElement)) tops()[menu.at].focus({ preventScroll: true });
        shut();
      };
      const press = (e: PointerEvent) => {
        if (!nav!.contains(e.target as Node)) shut();
      };
      document.addEventListener("keydown", key);
      document.addEventListener("pointerdown", press);
      return () => {
        document.removeEventListener("keydown", key);
        document.removeEventListener("pointerdown", press);
      };
    });
  });

  onMount(() => {
    /* a wider window brings the bar back, and an unseen modal drawer would block the page */
    const size = new ResizeObserver(() => {
      if (drawer!.open && !burger!.offsetParent) drawer!.close();
    });
    size.observe(nav!.closest(".uv-mega")!);
    return () => {
      size.disconnect();
      clearTimeout(timer);
    };
  });

  function onKeyDown(e: KeyboardEvent) {
    const el = e.target as HTMLElement,
      all = tops(),
      n = all.length,
      i = all.indexOf(el),
      last = e.key === "End";
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
      step = side && side * (getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1);
    const isMenu = (j: number) => "columns" in items[j];
    if (i >= 0) {
      if (step || e.key === "Home" || last) {
        const to = step ? (i + step + n) % n : last ? n - 1 : 0;
        e.preventDefault();
        all[to].focus();
        if (menu.open) {
          if (isMenu(to)) show(to, { pin: true });
          else close();
        }
      } else if (isMenu(i) && (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && menu.open && menu.at === i))) {
        e.preventDefault();
        show(i, { pin: true, enter: true });
      } else if (e.key === "ArrowUp" && menu.open) {
        e.preventDefault();
        close();
      }
      return;
    }
    const list = inPanel(menu.at),
      k = list.indexOf(el);
    if (k < 0) return;
    let to: HTMLElement | undefined;
    if (step) {
      e.preventDefault();
      let j = menu.at;
      do j = (j + step + n) % n;
      while (!isMenu(j));
      show(j, { pin: true, enter: true });
    } else if (e.key === "ArrowDown") to = list[k + 1] ?? el;
    else if (e.key === "ArrowUp") to = list[k - 1] ?? all[menu.at];
    else if (e.key === "Home" || last) to = list.at(last ? -1 : 0);
    /* the panels come after the whole bar in the page, but Tab should treat each as part of its button */
    else if (e.key === "Tab" && e.shiftKey && !k) to = all[menu.at];
    else if (e.key === "Tab" && !e.shiftKey && k === list.length - 1) to = all[menu.at + 1];
    if (to) {
      e.preventDefault();
      to.focus();
    }
  }

  const page = (href: string) => (href === current ? "page" : undefined);
</script>

{#snippet columns(m: MegaMenu)}{#each m.columns as c, i (c.title ?? i)}<div>
      {#if c.title}<p class="uv-mega-title">{c.title}</p>{/if}
      <ul>
        {#each c.links as l (l.label)}<li>
            <a class="uv-mega-link" href={l.href} aria-current={page(l.href)}>
              {#if l.icon}<i><RichText of={l.icon} /></i>{/if}<span>
                <b>{l.label}</b>{#if l.note}<small>{l.note}</small>{/if}
              </span>
            </a>
          </li>{/each}
      </ul>
    </div>{/each}{/snippet}

{#snippet buttons()}{#each actions as a (a.label)}<a class="uv-mega-btn" data-primary={a.primary || undefined} href={a.href}>
      {a.label}
    </a>{/each}{/snippet}

<header class="uv-mega">
  <div class="uv-mega-bar">
    <a class="uv-mega-brand" href={home}><RichText of={brand} /></a>
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <nav
      bind:this={nav}
      aria-label={label}
      onkeydown={onKeyDown}
      onpointerenter={() => clearTimeout(timer)}
      onpointerleave={(e) => {
        clearTimeout(timer);
        if (e.pointerType === "mouse" && menu.open && !pinned) timer = window.setTimeout(close, 220);
      }}
      onfocusout={(e) => {
        if ((e.relatedTarget as Element | null) && !e.currentTarget.contains(e.relatedTarget as Element)) close();
      }}
    >
      <ul>
        {#each items as m, i (m.label)}<li
            onpointerenter={(e) => {
              if (e.pointerType !== "mouse") return;
              clearTimeout(timer);
              if (!("columns" in m)) close();
              else if (menu.open) show(i);
              else timer = window.setTimeout(show, 70, i);
            }}
            onpointerleave={() => menu.open || clearTimeout(timer)}
          >
            {#if "href" in m}<a class="uv-mega-top" href={m.href} aria-current={page(m.href)}>{m.label}</a>{:else}<button
                type="button"
                class="uv-mega-top"
                aria-expanded={menu.open && menu.at === i}
                aria-controls={`${id}-${i}`}
                onclick={(e) => (menu.open && menu.at === i && (pinned || !e.detail) ? close() : show(i, { pin: true }))}
              >
                {m.label}<Chevron />
              </button>{/if}
          </li>{/each}
      </ul>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div
        bind:this={box}
        class="uv-mega-box"
        data-open={menu.open || undefined}
        data-morph={menu.morph || undefined}
        inert={!menu.open}
        onclick={(e) => (e.target as Element).closest("a") && close()}
      >
        <div class="uv-mega-card"></div>
        <div class="uv-mega-clip">
          {#each items as m, i (m.label)}{#if "columns" in m}<div
                id={`${id}-${i}`}
                class="uv-mega-panel"
                role="group"
                aria-label={m.label}
                data-i={i}
                data-here={i === menu.at || undefined}
                data-compact={m.compact || undefined}
                inert={i !== menu.at}
                style:--_w={`${m.width ?? m.columns.length * 300}px`}
                style:--_side={Math.sign(i - menu.at)}
              >
                <div class="uv-mega-cols">{@render columns(m)}<RichText of={m.aside} /></div>
              </div>{/if}{/each}
        </div>
      </div>
    </nav>
    <div class="uv-mega-act">{@render buttons()}</div>
    <button bind:this={burger} type="button" class="uv-mega-burger" aria-label="Open menu" aria-haspopup="dialog" onclick={() => drawer!.showModal()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
    </button>
  </div>
  <dialog bind:this={drawer} class="uv-mega-drawer" aria-label="Menu" onclick={(e) => (e.target as Element).closest("a") && e.currentTarget.close()}>
    <header>
      <a class="uv-mega-brand" href={home}><RichText of={brand} /></a><button
        type="button"
        class="uv-mega-burger"
        aria-label="Close menu"
        onclick={() => drawer!.close()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
      </button>
    </header>
    <div class="uv-mega-list">
      {#each items as m (m.label)}{#if "href" in m}<a href={m.href} aria-current={page(m.href)}>{m.label}</a>{:else}<details>
            <summary>{m.label}<Chevron /></summary>{@render columns(m)}
          </details>{/if}{/each}
    </div>
    {#if actions.length}<footer>{@render buttons()}</footer>{/if}
  </dialog>
</header>
