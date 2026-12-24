<script lang="ts">
  /**
   * Product reviews with a breakdown. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Reviews title="Reviews of the Alder kettle" {reviews} />
   *
   * The average, the bars and the counts all come from the reviews you pass, so they can't disagree.
   * Press a bar to see only those. The reviews in the example are samples: show your real ones.
   */
  import { type Review, showDate } from "./reviews-summary";
  import Stars from "./Stars.svelte";
  import "./reviews-summary.css";

  let { title, reviews, shop }: { title: string; reviews: Review[]; shop: string } = $props();

  let only = $state(0);
  let sort = $state("new");
  const average = $derived(reviews.reduce((n, r) => n + r.stars, 0) / (reviews.length || 1));
  const shown = $derived(
    reviews
      .filter((r) => !only || r.stars === only)
      .sort((a, b) => (sort === "low" ? a.stars - b.stars : sort === "high" ? b.stars - a.stars : 0) || b.date.localeCompare(a.date)),
  );
</script>

<section class="uv-revs">
  <div class="uv-revs-in">
    <div class="uv-revs-sum">
      <h2>{title}</h2>
      <div class="uv-revs-avg">
        <b>{average.toFixed(1)}</b>
        <div><Stars value={Math.round(average * 10) / 10} /><small>{reviews.length} reviews</small></div>
      </div>
      <div class="uv-revs-bars" role="group" aria-label="Show reviews with">
        {#each [5, 4, 3, 2, 1] as n}{const count = $derived(reviews.filter((r) => r.stars === n).length)}<button
            type="button"
            aria-pressed={only === n}
            disabled={!count}
            aria-label={`${n} stars, ${count} reviews`}
            onclick={() => (only = only === n ? 0 : n)}
          >
            <span>{n} {n === 1 ? "star" : "stars"}</span><i style:--_p={`${(count / reviews.length) * 100}%`}></i><span>{count}</span>
          </button>{/each}
      </div>
    </div>
    <div>
      <div class="uv-revs-tools">
        <div>
          <span role="status">Showing {shown.length} of {reviews.length}</span>{#if only}<button type="button" onclick={() => (only = 0)}>
              Show all
            </button>{/if}
        </div>
        <select aria-label="Sort by" value={sort} onchange={(e) => (sort = e.currentTarget.value)}>
          <option value="new">Newest first</option><option value="high">Highest first</option><option value="low">Lowest first</option>
        </select>
      </div>
      <ul class="uv-revs-list">
        {#each shown as r (r.title)}<li>
            <Stars value={r.stars} />
            <h3>{r.title}</h3>
            <p>{r.text}</p>
            <p class="uv-revs-by">{r.name}, <time datetime={r.date}>{showDate(r.date)}</time></p>
            {#if r.reply}<div class="uv-revs-reply"><b>{shop} replied</b>{r.reply}</div>{/if}
          </li>{/each}
      </ul>
    </div>
  </div>
</section>
