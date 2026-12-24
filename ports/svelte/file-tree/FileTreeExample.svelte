<script lang="ts">
  import { type TreeFile } from "./file-tree";
  import FileTree from "./FileTree.svelte";
  import "./file-tree.css";

  const project: TreeFile[] = [
    {
      name: "src",
      open: true,
      files: [
        { name: "app", open: true, files: [{ name: "layout.tsx", badge: "M" }, { name: "page.tsx" }, { name: "globals.css" }] },
        { name: "components", files: [{ name: "Button.tsx" }, { name: "Card.tsx", badge: "A" }, { name: "Dialog.tsx" }] },
        { name: "lib", files: [{ name: "utils.ts" }] },
      ],
    },
    { name: "public", files: [{ name: "favicon.svg" }] },
    { name: "package.json" },
    { name: "README.md", badge: "M" },
  ];

  let file = $state("src/app/page.tsx");
</script>

<div
  style="width: 300px; max-width: 100%; padding: 10px; border: 1px solid #e5e4de; border-radius: 14px; background: #fff; color: #1c1c1a; font-family: ui-sans-serif, system-ui, 'Segoe UI', sans-serif"
>
  <p role="status" dir="ltr" style="margin: 0; padding: 4px 8px 10px; color: #6d6c66; font-size: 12px">{file}</p>
  <FileTree label="Project files" files={project} selected={file} onSelect={(next) => (file = next)} />
</div>
