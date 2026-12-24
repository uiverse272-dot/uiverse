<script lang="ts">
  /**
   * On-this-page sidebar. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <SectionNav items={[{ id: "install", label: "Install" }, { id: "keys", label: "Keys", sub: true }]} />
   *
   * Follows the reader: the line fills as they scroll, and the section they're in is marked. Each `id`
   * is the id of a heading or section on the page.
   */
  import { untrack } from "svelte";
  import "./sidebar-docs.css";

  let { items, title = "On this page" }: { items: { id: string; label: string; sub?: boolean }[]; title?: string } = $props();

  let at = $state<string | undefined>(untrack(() => items[0]?.id));
  let list = $state<HTMLOListElement>();
  /* a click marks what was clicked, even if the page is too short to bring it to the top */
  let held = 0;
  $effect(() => {
    void items;
    const follow = () => {
      const page = document.documentElement,
        room = page.scrollHeight - innerHeight;
      list?.style.setProperty("--_read", String(room > 0 ? Math.min(1, scrollY / room) : 1));
      if (Date.now() < held) return void (held = Date.now() + 150);
      const seen = items.filter((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.3);
      /* the last section may be too short to reach the top, so the end of the page counts as it */
      at = (room - scrollY < 2 ? items.at(-1) : (seen.at(-1) ?? items[0]))?.id;
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  });
</script>

<nav class="uv-sdoc" aria-label={title}>
  <h2>{title}</h2>
  <ol bind:this={list}>
    {#each items as x (x.id)}<li>
        <a
          href={`#${x.id}`}
          onclick={() => {
            at = x.id;
            held = Date.now() + 150;
          }}
          data-sub={x.sub ? "" : undefined}
          aria-current={x.id === at ? "location" : undefined}
        >
          {x.label}
        </a>
      </li>{/each}
  </ol>
</nav>
