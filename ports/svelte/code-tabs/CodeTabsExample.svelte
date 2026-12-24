<script lang="ts">
  import { type Sample } from "./code-tabs";
  import CodeTabs from "./CodeTabs.svelte";
  import "./code-tabs.css";

  const samples: (Sample & { notes: number[][] })[] = [
    {
      name: "JavaScript",
      notes: [[5], [7, 8], [9]],
      code: 'const res = await fetch(\n  "https://api.pigeon.test/v2/trips",\n  {\n    method: "POST",\n    headers: { Authorization: `Bearer ${key}` },\n    body: JSON.stringify({\n      from: "12 Quay St",\n      to: "4 Hill Rd",\n      size: "small",\n    }),\n  }\n);',
    },
    {
      name: "Python",
      notes: [[5], [7, 8], [9]],
      code: 'import requests\n\nres = requests.post(\n    "https://api.pigeon.test/v2/trips",\n    headers={"Authorization": f"Bearer {key}"},\n    json={\n        "from": "12 Quay St",\n        "to": "4 Hill Rd",\n        "size": "small",\n    },\n)',
    },
    {
      name: "cURL",
      notes: [[2], [3, 4], [5]],
      code: 'curl https://api.pigeon.test/v2/trips \\\n  -H "Authorization: Bearer $KEY" \\\n  -d from="12 Quay St" \\\n  -d to="4 Hill Rd" \\\n  -d size="small"',
    },
  ];
  const notes = [
    ["Your key", "Keep it on the server, never in the page."],
    ["Two addresses", "Plain text is fine. We look them up."],
    ["Parcel size", "small, medium or bike-trailer."],
  ];

  let note = $state(1);
  let reply = $state("The reply shows up here.");
</script>

<div
  style="display: flex; flex-wrap: wrap; gap: 20px; max-width: 800px; padding: 20px; border-radius: 16px; background: #dfe6f2; color: #14203a; font: 14px/1.45 'Avenir Next', 'Segoe UI', system-ui, sans-serif"
>
  <div style="flex: 3 1 340px; min-width: 0">
    <CodeTabs samples={samples.map((s) => ({ ...s, lit: s.notes[note] }))}>
      <div style="display: flex; gap: 14px; align-items: center; min-height: 58px; padding: 10px 14px; border-top: 1px solid #24324f">
        <button
          type="button"
          style="height: 34px; padding: 0 16px; border-radius: 7px; background: #ffcf5c; color: #14203a; font-weight: 600"
          onclick={() => {
            reply = "Sending…";
            setTimeout(() => (reply = '201 Created { "courier": "Noor" }'), 600);
          }}
        >
          Run
        </button><code role="status" style="color: #a5e3a0; font-size: 12.5px">{reply}</code>
      </div>
    </CodeTabs>
  </div>
  <div style="flex: 1 1 180px">
    <h2 style="margin: 0 0 14px; font-size: 21px; font-weight: 600">Book a courier</h2>
    {#each notes as [a, b], i (a)}<button
        type="button"
        aria-pressed={i === note}
        onclick={() => (note = i === note ? -1 : i)}
        style="display: block; width: 100%; padding: 10px 14px; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer"
        style:border-inline-start={`2px solid ${i === note ? "#14203a" : "#b4c1d9"}`}
      >
        <b style="display: block">{a}</b>{b}
      </button>{/each}
  </div>
</div>
