<script lang="ts">
  import "./reviews-summary.css";

  let { value }: { value: number } = $props();
</script>

<span class="uv-revs-stars" role="img" aria-label={`${value} out of 5`} style:--_v={`${value * 20}%`}></span>
