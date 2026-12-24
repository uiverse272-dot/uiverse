<script lang="ts">
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { BeamNode } from "./types";
  import BeamMap from "./BeamMap.svelte";
  import "./beam-map.css";

  /* sample figures */
  const RATE: Record<string, number> = { counter: 14, app: 22, phone: 5 };

  const HUB = { id: "kitchen", name: "Kitchen", icon: icon };
  const NODES: BeamNode[] = [
    { id: "counter", name: "Counter", side: "in", icon: icon2 },
    { id: "app", name: "App", side: "in", icon: icon3 },
    { id: "phone", name: "Phone", side: "in", icon: icon4 },
    { id: "printer", name: "Printer", side: "out", icon: icon5 },
    { id: "riders", name: "Riders", side: "out", icon: icon6 },
    { id: "accounts", name: "Accounts", side: "out", icon: icon7 },
  ];
  let off = $state.raw<string[]>([]);
  const orders = $derived(Object.entries(RATE).reduce((n, [id, r]) => n + (off.includes(id) ? 0 : r), 0));
</script>

{#snippet pic(children: Rich)}<svg viewBox="0 0 40 40" aria-hidden="true"><RichText of={children} /></svg>{/snippet}

{#snippet icon()}{#snippet children()}<path d="M8 17h24l-3 17H11z" fill="#fff3da" /><path d="M5 17h30v4H5z" fill="#2b1a12" /><path
      d="M14 12q-3-4 0-8M20 12q-3-4 0-8M26 12q-3-4 0-8"
      fill="none"
      stroke="#fff3da"
      stroke-width="2.5"
      stroke-linecap="round"
    />{/snippet}{@render pic(children)}{/snippet}

{#snippet icon2()}{#snippet children2()}<path d="M6 20h28v13H6z" fill="#2f7f86" /><path d="M11 7h18v13H11z" fill="#2b1a12" /><path
      d="M14 10h12v6H14z"
      fill="#b8e8c8"
    /><path d="M10 24h4v3h-4zm7 0h4v3h-4zm7 0h4v3h-4z" fill="#fffaf0" />{/snippet}{@render pic(children2)}{/snippet}

{#snippet icon3()}{#snippet children3()}<rect x="11" y="4" width="18" height="32" rx="5" fill="#2b1a12" /><path
      d="M14 9h12v20H14z"
      fill="#ffc94a"
    /><path d="M16 17h8v7h-8zM18 17v-2a2 2 0 0 1 4 0v2" fill="#e2482d" stroke="#e2482d" />{/snippet}{@render pic(children3)}{/snippet}

{#snippet icon4()}{#snippet children4()}<path
      d="M8 8c3-3 6-2 8 2l1 4-3 3c2 4 5 7 9 9l3-3 4 1c4 2 5 5 2 8-5 5-13 1-18-4S3 13 8 8z"
      fill="#8a4fb0"
    />{/snippet}{@render pic(children4)}{/snippet}

{#snippet icon5()}{#snippet children5()}<path d="M10 4h20v14H10z" fill="#fff" stroke="#2b1a12" stroke-width="2" /><path
      d="M5 15h30v14H5z"
      fill="#4a5a6a"
    /><path d="M10 24h20v12H10z" fill="#fff" stroke="#2b1a12" stroke-width="2" /><path
      d="M14 28h12M14 32h8"
      stroke="#2b1a12"
      stroke-width="2"
    />{/snippet}{@render pic(children5)}{/snippet}

{#snippet icon6()}{#snippet children6()}<circle cx="10" cy="27" r="7" fill="none" stroke="#2b1a12" stroke-width="3" /><circle
      cx="31"
      cy="27"
      r="7"
      fill="none"
      stroke="#2b1a12"
      stroke-width="3"
    /><path d="m10 27 6-12h11l4 12M16 15l6 12h9M26 15l-1-5h5" fill="none" stroke="#e2482d" stroke-width="3" stroke-linejoin="round" /><path
      d="M4 6h12v9H4z"
      fill="#2f9a5a"
    />{/snippet}{@render pic(children6)}{/snippet}

{#snippet icon7()}{#snippet children7()}<path d="M7 6h24v28H7z" fill="#2f5fb0" /><path d="M12 6v28" stroke="#fff" stroke-width="2" /><path
      d="M17 26l4-6 4 3 4-8"
      fill="none"
      stroke="#ffc94a"
      stroke-width="3"
    />{/snippet}{@render pic(children7)}{/snippet}

<div class="uv-beam-demo">
  <h2>One kitchen, every order</h2>
  <BeamMap
    label="Where orders come from and go"
    hub={HUB}
    nodes={NODES}
    {off}
    onToggle={(id, on) => (off = on ? off.filter((x) => x !== id) : [...off, id])}
  />
  <div>
    <p>Drag to move. Press to switch off.</p>
    <p aria-live="polite">{orders ? `${orders} orders a minute` : "No orders coming in"}</p>
  </div>
</div>
