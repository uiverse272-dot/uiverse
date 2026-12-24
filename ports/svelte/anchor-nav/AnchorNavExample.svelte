<script lang="ts">
  import type { NavLink } from "./types";
  import AnchorNav from "./AnchorNav.svelte";
  import Tile from "./Tile.svelte";
  import "./anchor-nav.css";

  /* an invented bookshop */
  const shelves: NavLink[] = [
    { label: "Crime", note: "Somebody did it", href: "#crime", icon: icon },
    { label: "Cooking", note: "Best read hungry", href: "#cooking", icon: icon2 },
    { label: "Science", note: "How it all works", href: "#science", icon: icon3 },
    { label: "Under tens", note: "Bears, mostly", href: "#kids", icon: icon4 },
    { label: "Poems", note: "Short, not small", href: "#poems", icon: icon5 },
    { label: "Second-hand", note: "From £2", href: "#second-hand", icon: icon6 },
  ];

  const items = [
    { label: "New in", href: "#new" },
    { label: "Shelves", links: shelves },
    {
      label: "Visit",
      panel: panel,
    },
    { label: "Book club", href: "#club" },
  ];
</script>

{#snippet icon()}<Tile fill="#2b1440">
    <circle cx="20" cy="20" r="9" fill="none" stroke="#ffcf9f" stroke-width="4" /><path
      d="m27 27 9 9"
      stroke="#ffcf9f"
      stroke-width="5"
      stroke-linecap="round"
    />
  </Tile>{/snippet}

{#snippet icon2()}<Tile fill="#e23d28">
    <path d="M9 22h28a14 13 0 0 1-28 0z" fill="#fffaf1" /><path
      d="M17 17q-3-4 0-8M24 17q-3-4 0-8M31 17q-3-4 0-8"
      fill="none"
      stroke="#fffaf1"
      stroke-width="2.5"
      stroke-linecap="round"
    />
  </Tile>{/snippet}

{#snippet icon3()}<Tile fill="#1f6f8b">
    <circle cx="23" cy="23" r="9" fill="#ffd166" /><ellipse
      cx="23"
      cy="23"
      rx="17"
      ry="5"
      fill="none"
      stroke="#fffaf1"
      stroke-width="2.5"
      transform="rotate(-20 23 23)"
    />
  </Tile>{/snippet}

{#snippet icon4()}<Tile fill="#ffb02e">
    <path d="M8 16a6 6 0 0 1 12-1q3-1 6 0a6 6 0 1 1 8 6 12 12 0 1 1-22 0 6 6 0 0 1-4-5z" fill="#2b1440" /><path
      d="M19 25h.01M27 25h.01"
      stroke="#fff"
      stroke-width="4"
      stroke-linecap="round"
    />
  </Tile>{/snippet}

{#snippet icon5()}<Tile fill="#4f8a5b">
    <path d="M34 9C18 12 13 23 12 37c10-1 21-9 22-28z" fill="#fffaf1" /><path d="M12 37 27 19" stroke="#4f8a5b" stroke-width="2.5" />
  </Tile>{/snippet}

{#snippet icon6()}<Tile fill="#c98bb9">
    <path d="M12 12h9v24h-9zM23 15h7v21h-7z" fill="#2b1440" /><path d="m31 16 6-2 5 21-6 1z" fill="#fffaf1" />
  </Tile>{/snippet}

{#snippet panel()}<div style="width: 240px">
    <svg viewBox="0 0 240 110" aria-hidden="true" style="border-radius: 10px; margin-bottom: 12px">
      <path fill="#bfe0c8" d="M0 0h240v110H0z" /><path d="M0 74 240 40M70 0l26 110M170 0l22 110" stroke="#fffaf1" stroke-width="12" /><path
        d="M0 100q80-20 240 0v10H0z"
        fill="#7cc0d8"
      /><path d="M134 24a15 15 0 0 1 15 15c0 12-15 25-15 25s-15-13-15-25a15 15 0 0 1 15-15z" fill="#e23d28" /><circle
        cx="134"
        cy="39"
        r="5"
        fill="#fffaf1"
      />
    </svg><b>14 Lantern Street</b>
    <p style="margin-bottom: 6px; font-size: 14px">Open every day until nine, with coffee until the milk runs out.</p>
    <a href="#way" style="display: inline-block; padding: 4px 0; font-weight: 600; text-decoration: underline">Get directions</a>
  </div>{/snippet}

<div style="min-height: 420px; padding: 20px 6px; border-radius: 18px; background: #ffcf9f">
  <div style="max-width: 720px; margin: 0 auto"><AnchorNav brand="Marrow" home="#home" current="#new" {items} /></div>
</div>
