<script lang="ts">
  import LoadMore from "./LoadMore.svelte";
  import PageJump from "./PageJump.svelte";
  import PageScrubber from "./PageScrubber.svelte";
  import Pagination from "./Pagination.svelte";
  import "./pager-set.css";

  const PER = 5;
  const letters = Array.from(
    { length: 118 },
    (_, i) =>
      [
        "To Harriet, from the lighthouse",
        "On the matter of the missing boat",
        "A recipe, with corrections",
        "Notes on the comet",
        "Regarding the piano",
        "Directions to the summer house",
      ][(i * 7) % 6],
  );

  let page = $state(6);
  let shown = $state(30);
  const pages = Math.ceil(letters.length / PER);
  const start = $derived((page - 1) * PER);
</script>

<div
  style="display: grid; gap: 14px; max-width: 680px; padding: 24px; background: #f3f1ea; color: #1c1a17; font: 16px/1.4 'Iowan Old Style', Palatino, Georgia, serif"
>
  <h2 style="margin: 0; font-size: 27px; font-weight: 600; border-bottom: 3px double">The letters archive</h2>
  <ol start={start + 1} style="margin: 0; padding-inline-start: 44px; line-height: 2; list-style: decimal">
    {#each letters.slice(start, start + PER) as l, i (start + i)}<li>{l}</li>{/each}
  </ol>
  <Pagination {page} {pages} onChange={(next) => (page = next)} /><PageJump {page} {pages} onChange={(next) => (page = next)} /><PageScrubber
    {page}
    {pages}
    onChange={(next) => (page = next)}
  /><LoadMore {shown} total={letters.length} onMore={() => (shown = Math.min(letters.length, shown + PER))} label="Load 5 more" />
</div>
