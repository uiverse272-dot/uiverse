<script lang="ts">
  import { type TagGroup } from "./tag-combobox";
  import TagCombobox from "./TagCombobox.svelte";
  import "./tag-combobox.css";

  let value = $state.raw(["Prototyping", "TypeScript", "Accessibility"]);
  let mine = $state.raw<string[]>([]);
  const groups: TagGroup[] = $derived([
    { name: "Design", color: "#ef8f6b", options: ["Interaction design", "Illustration", "Prototyping", "Type design", "User research"] },
    { name: "Engineering", color: "#7fb4f0", options: ["Accessibility", "Animation", "API design", "Databases", "React", "TypeScript"] },
    { name: "Content", color: "#93c98b", options: ["Copywriting", "Localization", "Technical writing"] },
    ...(mine.length ? [{ name: "Yours", color: "#f2b33d", options: mine }] : []),
  ]);
</script>

<div style="max-width: 568px; padding: 24px; border-radius: 16px; background: #17181c; font: 15px/1.4 'Helvetica Neue', system-ui, sans-serif">
  <TagCombobox
    label="Skills needed"
    hint="Pick up to six. We match people on these first."
    placeholder="Add a skill"
    {groups}
    {value}
    onChange={(next) => (value = next)}
    max={6}
    onCreate={(name) => (mine = [...mine, name])}
  />
</div>
