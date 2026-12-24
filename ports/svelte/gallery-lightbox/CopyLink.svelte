<script lang="ts">
  import { type Text } from "./gallery-lightbox";
  import "./gallery-lightbox.css";

  let { url, text }: { url: string; text: Text } = $props();

  let said = $state("");
</script>

<button
  type="button"
  class="uv-gal-copy"
  onclick={async () => {
    try {
      await navigator.clipboard.writeText(url);
      said = text.copied;
    } catch {
      said = text.failed;
    }
  }}
>
  <span aria-live="polite">{said || text.copy}</span>
</button>
