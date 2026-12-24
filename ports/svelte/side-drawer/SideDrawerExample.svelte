<script lang="ts">
  import { toCss } from "./style";
  import Drawer from "./Drawer.svelte";
  import "./side-drawer.css";

  const stays = [
    { who: "Salma Idris", when: "Tue 9 May", cabin: "Fir cabin", nights: 3, note: "Bringing a small dog." },
    { who: "The Okafors", when: "Wed 10 May", cabin: "Lake house", nights: 5, note: "" },
    { who: "Jonas Lind", when: "Fri 12 May", cabin: "Ridge hut", nights: 2, note: "Late arrival. Leave the porch light on." },
  ];

  let notes = $state.raw(stays.map((s) => s.note));
  let at = $state(0);
  let open = $state(false);
  let draft = $state("");
  const dirty = $derived(open && draft !== notes[at]);
  const stay = $derived(stays[at]);
  const button = {
    height: "44px",
    border: 0,
    borderRadius: "10px",
    background: "#14202f",
    color: "#fff",
    font: "inherit",
    fontWeight: 600,
    cursor: "pointer",
  } as const;
</script>

<div
  style="max-width: 620px; padding: 26px; border-radius: 16px; background: #0e1c2f; color: #e9eef5; font: 15px/1.4 'Optima', 'Candara', 'Segoe UI', system-ui, sans-serif"
>
  <h2 style="margin: 0 0 14px; font-size: 26px; font-weight: 500">Arrivals this week</h2>
  {#each stays as s, i (s.who)}<button
      type="button"
      onclick={() => {
        at = i;
        draft = notes[i];
        open = true;
      }}
      style="display: block; width: 100%; margin-bottom: 8px; padding: 13px 16px; border: 0; border-radius: 12px; background: #14263d; color: inherit; font: inherit; text-align: start; cursor: pointer"
    >
      <b>{s.who}</b><br /><span style="color: #9fb0c5">{s.cabin}, {s.nights} nights</span>
    </button>{/each}<Drawer
    {open}
    title={stay.who}
    subtitle={`${stay.when}, ${stay.cabin}`}
    onClose={() => {
      if (dirty && !window.confirm("Discard your note?")) return false;
      open = false;
    }}
  >
    <p>Staying {stay.nights} nights. The key code is {4100 + at * 137}.</p>
    <label style="display: grid; gap: 6px; font-weight: 600">
      Note for the team<textarea
        value={draft}
        oninput={(e) => (draft = e.currentTarget.value)}
        rows={4}
        style="padding: 10px 12px; border: 1px solid #b9ae97; border-radius: 10px; background: #fffdf8; font: inherit; font-weight: 400"></textarea>
    </label>{#snippet footer()}<button
        type="button"
        style={toCss({ ...button, opacity: dirty ? 1 : 0.4 })}
        disabled={!dirty}
        onclick={() => (notes = notes.map((n, i) => (i === at ? draft : n)))}
      >
        Save note
      </button>{/snippet}
  </Drawer>
</div>
