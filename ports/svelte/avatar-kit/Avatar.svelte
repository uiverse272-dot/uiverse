<script lang="ts">
  /**
   * Avatar set. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Avatar name="Safiya" size={56} status="online" />
   *   <Avatar name="Pia Holm" src={photo} />            a photo, with the drawn face behind it
   *   <AvatarStack names={["Ezra", "Bibi", "Otto"]} max={2} />
   *
   * Faces are drawn from the name, so the same name always gets the same face and nobody has to
   * upload a photo. faceSvg(name) returns the drawing as text, for saving or for an email.
   */
  import { faceSvg, type Status } from "./avatar-kit";
  import "./avatar-kit.css";

  let { name, size = 44, status, src }: { name: string; size?: number; status?: Status; src?: string } = $props();

  let broken = $state("");
</script>

<span class="uv-av" role="img" aria-label={status ? `${name}, ${status}` : name} title={name} data-status={status} style:--s={`${size}px`}>
  <span aria-hidden="true">{@html faceSvg(name)}</span>{#if src && src !== broken}<img {src} alt="" onerror={() => (broken = src)} />{/if}
</span>
