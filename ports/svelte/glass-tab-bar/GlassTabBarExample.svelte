<script lang="ts">
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { GlassTab } from "./types";
  import GlassTabBar from "./GlassTabBar.svelte";
  import Icon from "./Icon.svelte";
  import "./glass-tab-bar.css";

  const tabs: (GlassTab & { title: string })[] = [
    { value: "today", label: "Today", title: "In the crates today", icon: icon },
    { value: "stalls", label: "Stalls", title: "Stalls near you", icon: icon2 },
    { value: "orders", label: "Orders", title: "Your orders", icon: icon3 },
    { value: "you", label: "You", title: "Your favourites", icon: icon4 },
  ];
  const crates: [string, string, Rich][] = [
    ["Oranges", "#ffb43d", crates2],
    ["Watermelon", "#8fd3a0", crates3],
    ["Figs", "#cdb4f0", crates4],
    ["Blueberries", "#b9dcff", crates5],
  ];
  let tab = $state("today");
  const at = $derived(tabs.findIndex((t) => t.value === tab));
</script>

{#snippet icon()}<Icon d="M4 10h16l-1.6 9.2a1 1 0 0 1-1 .8H6.6a1 1 0 0 1-1-.8zM8 10l3-6M16 10l-3-6" />{/snippet}

{#snippet icon2()}<Icon d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />{/snippet}

{#snippet icon3()}<Icon d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5" />{/snippet}

{#snippet icon4()}<Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6z" />{/snippet}

{#snippet crates2()}{#key "o"}<g fill="none">
      <circle cx="100" cy="122" r="68" fill="#ff9330" stroke="#ff7a1a" stroke-width="8" /><circle
        cx="100"
        cy="122"
        r="61"
        stroke="#fff0cf"
        stroke-width="6"
      /><path d="M39 122h122M100 61v122M57 79l86 86M143 79l-86 86" stroke="#fff0cf" stroke-width="6" />
    </g>{/key}{/snippet}

{#snippet crates3()}{#key "w"}<g>
      <path d="M14 92h172a86 86 0 0 1-172 0z" fill="#1f7a45" /><path d="M28 92h144a72 72 0 0 1-144 0z" fill="#fff6e6" /><path
        d="M36 92h128a64 64 0 0 1-128 0z"
        fill="#f0443c"
      /><path d="M70 106v6M100 114v6M130 106v6M84 130v6M116 130v6" stroke="#2a1712" stroke-width="8" stroke-linecap="round" />
    </g>{/key}{/snippet}

{#snippet crates4()}{#key "f"}<g>
      <path d="M100 48c10 24 58 40 58 82a58 52 0 0 1-116 0c0-42 48-58 58-82z" fill="#4c2370" /><path
        d="M100 84c6 14 34 24 34 48a34 32 0 0 1-68 0c0-24 28-34 34-48z"
        fill="#ffe3d0"
      /><circle cx="100" cy="134" r="23" fill="#e2446a" />
    </g>{/key}{/snippet}

{#snippet crates5()}{#key "b"}<g fill="#2c4fa8" stroke="#142a66" stroke-width="5">
      <circle cx="66" cy="104" r="27" /><circle cx="122" cy="96" r="27" /><circle cx="94" cy="146" r="27" /><circle cx="148" cy="144" r="27" />
    </g>{/key}{/snippet}

<div
  style="position: relative; height: 560px; overflow: hidden; border-radius: 24px; background: #fff1d6; color: #2a1712; font: 600 15px/1.3 'Avenir Next', 'Segoe UI', system-ui, sans-serif"
>
  <div id="crates" role="tabpanel" aria-label={tabs[at].title} tabindex={0} style="height: 100%; overflow-y: auto; padding: 26px 20px 120px">
    <h2 style="margin: 0 0 18px; font-size: 32px; font-weight: 700; line-height: 1; letter-spacing: -.04em">{tabs[at].title}</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(168px, 45%), 1fr)); gap: 12px">
      {#each Array.from({ length: 16 }, (_, i) => crates[(i + (i >> 2) + at) % 4]) as [name, color, art], i}<div
          style="position: relative; aspect-ratio: 1; padding: 14px; border-radius: 20px"
          style:background={color}
        >
          {name}<svg viewBox="0 0 200 200" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%">
            <RichText of={art} />
          </svg>
        </div>{/each}
    </div>
  </div>
  <div style="position: absolute; inset-inline: 14px; bottom: 22px">
    <GlassTabBar items={tabs} value={tab} onChange={(next) => (tab = next)} panelId="crates" />
  </div>
</div>
