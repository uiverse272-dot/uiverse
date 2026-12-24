<script lang="ts">
  import { isBox, kindOf, type Row } from "./json-viewer";
  import Lit from "./Lit.svelte";
  import "./json-viewer.css";

  let { row, q }: { row: Row; q: string } = $props();

  const { value: v, kids } = $derived(row);
</script>

{#if isBox(v)}<span class="uv-json-hint">
    {kids ? `${kids} ${Array.isArray(v) ? "item" : "key"}${kids > 1 ? "s" : ""}` : Array.isArray(v) ? "empty list" : "empty"}
  </span>{:else if typeof v !== "string"}<span class={`uv-json-${kindOf(v)}`}><Lit text={String(v)} {q} /></span>{:else}<span class="uv-json-string">
    {#if /^#[0-9a-f]{6}$/i.test(v)}<i class="uv-json-chip" style:background={v}></i>{/if}"<Lit text={v} {q} />"
  </span>{/if}
