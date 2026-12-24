<script lang="ts">
  /**
   * File tree. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <FileTree label="Files" files={[{ name: "src", open: true, files: [{ name: "page.tsx", badge: "M" }] }]} onSelect={open} />
   *
   * Folders open with an animated height. Arrow keys move, Right and Left open and close, and typing
   * a letter jumps to the next name that starts with it, as in an editor.
   */
  import { untrack } from "svelte";
  import { flat, type Row, type TreeFile } from "./file-tree";
  import Icon from "./Icon.svelte";
  import "./file-tree.css";

  let {
    files,
    label,
    selected,
    onSelect,
  }: {
    files: TreeFile[];
    label: string;
    /** the path that starts selected, such as "src/page.tsx" */ selected?: string;
    onSelect?: (path: string) => void;
  } = $props();

  const all = $derived(flat(files));
  let open = $state.raw(untrack(() => new Set(all.filter((r) => r.file.open).map((r) => r.path))));
  let at = $state(untrack(() => selected ?? all[0]?.path));
  let tree = $state<HTMLUListElement>();
  /* a row shows when every folder above it is open */
  const shown = $derived(
    all.filter((r) =>
      r.path
        .split("/")
        .slice(0, -1)
        .every((_, i, dirs) => open.has(dirs.slice(0, i + 1).join("/"))),
    ),
  );
  const entry = $derived(shown.some((r) => r.path === at) ? at : shown[0]?.path);
  function toggle(path: string) {
    const next = new Set(open);
    if (!next.delete(path)) next.add(path);
    open = next;
  }
  function pick(row: Row) {
    at = row.path;
    if (row.file.files) toggle(row.path);
    else onSelect?.(row.path);
  }
  function onKeyDown(e: KeyboardEvent, row: Row) {
    const i = shown.findIndex((r) => r.path === row.path),
      isOpen = open.has(row.path);
    const go = (r?: Row) => {
      if (!r) return;
      at = r.path;
      tree!.querySelector<HTMLElement>(`[data-path="${CSS.escape(r.path)}"]`)?.focus();
    };
    const [out, into] = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    if (e.key === "ArrowDown") go(shown[i + 1]);
    else if (e.key === "ArrowUp") go(shown[i - 1]);
    else if (e.key === "Home") go(shown[0]);
    else if (e.key === "End") go(shown[shown.length - 1]);
    else if (e.key === into && row.file.files) {
      if (isOpen) go(shown[i + 1]);
      else toggle(row.path);
    } else if (e.key === out) {
      if (isOpen) toggle(row.path);
      else go(shown.find((r) => r.path === row.parent));
    } else if (e.key === "Enter" || e.key === " ") pick(row);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey)
      go([...shown.slice(i + 1), ...shown.slice(0, i)].find((r) => r.file.name.toLowerCase().startsWith(e.key.toLowerCase())));
    else return;
    e.preventDefault();
  }
</script>

{#snippet branch(parent: string)}{#each all.filter((r) => r.parent === parent) as row (row.path)}{const isOpen = $derived(open.has(row.path))}
    <li role="none">
      <div
        class="uv-tree-row"
        role="treeitem"
        data-path={row.path}
        style:--d={row.depth}
        aria-level={row.depth + 1}
        aria-selected={row.path === at}
        aria-expanded={row.file.files ? isOpen : undefined}
        tabindex={row.path === entry ? 0 : -1}
        onclick={() => pick(row)}
        onkeydown={(e) => onKeyDown(e, row)}
      >
        <svg class="uv-tree-chev" viewBox="0 0 12 12" aria-hidden="true">
          {#if row.file.files}<path d="m4.5 2.5 3.5 3.5-3.5 3.5" />{/if}
        </svg><Icon file={row.file} /><span>{row.file.name}</span>{#if row.file.badge}<small data-new={row.file.badge === "A" || undefined}>
            {row.file.badge}
          </small>{/if}
      </div>
      {#if row.file.files}<div class="uv-tree-kids" data-open={isOpen || undefined}><ul role="group">{@render branch(row.path)}</ul></div>{/if}
    </li>{/each}{/snippet}

<ul class="uv-tree" role="tree" aria-label={label} bind:this={tree}>{@render branch("")}</ul>
