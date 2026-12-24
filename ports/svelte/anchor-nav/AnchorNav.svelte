<script lang="ts">
  /**
   * Nav menu with no JavaScript. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <AnchorNav brand="Marrow" current="/new" items={[{ label: "New in", href: "/new" }, { label: "Shelves", links: shelves }]} />
   *
   * The sliding highlight is a CSS anchor and the panels are the browser's own popovers, so all of it
   * works before your scripts load: Escape or a click outside closes a panel, and it flips when there
   * is no room. Browsers without CSS anchors get a plain highlight and a centred panel.
   */
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { NavItem } from "./types";
  import "./anchor-nav.css";

  let {
    brand,
    home = "/",
    items,
    current,
    label = "Main",
  }: {
    brand: Rich;
    home?: string;
    items: NavItem[];
    /** the href of the page you're on */
    current?: string;
    /** names the menu for screen readers */
    label?: string;
  } = $props();

  const uid = $props.id();
  const id = `uv-anav-${uid.replace(/\W/g, "")}`;
</script>

<nav class="uv-anav" aria-label={label}>
  <div class="uv-anav-bar">
    <a class="uv-anav-brand" href={home}><RichText of={brand} /></a>
    <ul class="uv-anav-menu">
      {#each items as it, i (it.label)}{#if "href" in it}<li>
            <a class="uv-anav-item" href={it.href} aria-current={it.href === current ? "page" : undefined}>{it.label}</a>
          </li>{:else}<li style:--_n={`--${id}-${i}`}>
            <button type="button" class="uv-anav-item" popovertarget={`${id}-${i}`}>{it.label}</button>
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <div
              id={`${id}-${i}`}
              popover="auto"
              class="uv-anav-panel"
              role="group"
              aria-label={it.label}
              onclick={(e) => (e.target as Element).closest("a") && e.currentTarget.hidePopover()}
            >
              {#if "panel" in it}<RichText of={it.panel} />{:else}<div class="uv-anav-links">
                  {#each it.links as l (l.href)}<a href={l.href}>
                      <RichText of={l.icon} /><span>
                        <b>{l.label}</b>{#if l.note}<small>{l.note}</small>{/if}
                      </span>
                    </a>{/each}
                </div>{/if}
            </div>
          </li>{/if}{/each}
    </ul>
  </div>
</nav>
