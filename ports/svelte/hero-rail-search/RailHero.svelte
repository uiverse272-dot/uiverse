<script lang="ts">
  /**
   * Hero with a journey search. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <RailHero title="Go by train. Look out of the window." {places} onSearch={(trip) => router.push(url(trip))} />
   *
   * From, to, a swap button, the day and how many are going. The date field is the browser's own, and
   * places are suggested as people type.
   */
  import { untrack } from "svelte";
  import { FAR, TREES, type Trip } from "./hero-rail-search";
  import "./hero-rail-search.css";

  let {
    title,
    places,
    from: from0 = "",
    onSearch,
  }: {
    title: string;
    places: string[];
    from?: string;
    /** resolves to the line to show under the form */
    onSearch: (trip: Trip) => string | Promise<string>;
  } = $props();

  const id = $props.id();
  let from = $state(untrack(() => from0));
  let to = $state("");
  let said = $state("");
  let toField = $state<HTMLInputElement>();
  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      said = "You're already there. Pick somewhere else to go.";
      return toField?.focus();
    }
    const data = new FormData(e.currentTarget as HTMLFormElement);
    said = await onSearch({ from: from.trim(), to: to.trim(), day: String(data.get("day")), people: Number(data.get("people")) });
  }
</script>

<section class="uv-hral">
  <div class="uv-hral-in">
    <h2>{title}</h2>
    <form onsubmit={submit}>
      <label>From<input name="from" list={`${id}-places`} required value={from} oninput={(e) => (from = e.currentTarget.value)} /></label><button
        type="button"
        class="uv-hral-swap"
        aria-label="Swap from and to"
        onclick={() => {
          const wasFrom = from;
          from = to;
          to = wasFrom;
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4" /></svg>
      </button><label>
        To<input name="to" bind:this={toField} list={`${id}-places`} required value={to} oninput={(e) => (to = e.currentTarget.value)} />
      </label><label>Day<input name="day" type="date" required /></label><label>
        Going<select name="people">
          {#each [1, 2, 3, 4, 5, 6] as n (n)}<option value={n}>{n === 1 ? "Just me" : `${n} people`}</option>{/each}
        </select>
      </label><button class="uv-hral-go">Find trains</button><datalist id={`${id}-places`}>
        {#each places as p (p)}<option value={p}></option>{/each}
      </datalist>
    </form>
    <p class="uv-hral-say" role="status">{said}</p>
  </div>
  <div class="uv-hral-land" aria-hidden="true">
    <svg viewBox="0 0 1280 260" preserveAspectRatio="xMidYMax slice">
      <g class="uv-hral-far"><path d={FAR} fill="#e08a62" /><path d={FAR} transform="translate(1280)" fill="#e08a62" /></g><path
        d="M0 176c220-40 420-30 660-8s420 8 620-18v110H0z"
        fill="#4c7a5e"
      /><g class="uv-hral-near" fill="#2f5b47"><path d={TREES} /><path d={TREES} transform="translate(1280)" /></g><path
        d="M0 214h1280v46H0z"
        fill="#23233f"
      /><path d="M0 220h1280" stroke="#e9c58e" stroke-width="4" stroke-dasharray="16 12" /><g class="uv-hral-train">
        <g>
          <ellipse class="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" /><ellipse
            class="uv-hral-smoke"
            cx="884"
            cy="118"
            rx="26"
            ry="16"
            fill="#fff"
          /><ellipse class="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" />
        </g>{#each [290, 480] as x (x)}<g>
            <path d={`M${x} 142h178v58H${x}z`} fill="#d8412f" /><path
              d={`M${x - 4} 134h186v10H${x - 4}z`}
              fill="#23233f"
            />{#each [14, 54, 94, 134] as w (w)}<path d={`M${x + w} 154h30v22h-30z`} fill="#ffe7ad" />{/each}<path
              d={`M${x + 178} 190h12v6h-12z`}
              fill="#23233f"
            /><circle cx={x + 34} cy="204" r="11" fill="#12122a" /><circle cx={x + 144} cy="204" r="11" fill="#12122a" />
          </g>{/each}<path d="M670 122h78v78h-78z" fill="#23507a" /><path d="M660 114h98v10h-98z" fill="#23233f" /><path
          d="M684 136h40v28h-40z"
          fill="#ffe7ad"
        /><path d="M748 150h144c10 0 16 8 16 18v32H748z" fill="#23507a" /><path d="M868 122h26v30h-26zM862 114h38v10h-38z" fill="#23233f" /><path
          d="M796 136h26v16h-26z"
          fill="#e9b84a"
        /><path d="M900 194l34 16h-34z" fill="#23233f" /><circle cx="700" cy="200" r="16" fill="#12122a" /><circle
          cx="776"
          cy="200"
          r="16"
          fill="#12122a"
        /><circle cx="826" cy="200" r="16" fill="#12122a" /><circle cx="880" cy="204" r="11" fill="#12122a" />
      </g>
    </svg>
  </div>
</section>
