<script lang="ts">
  /**
   * Button set. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Button variant="tint" size="sm">Save draft</Button>
   *   <AsyncButton onAction={() => deploy()} pending="Deploying" done="Live">Deploy</AsyncButton>
   *   <HoldButton onConfirm={remove}>Hold to delete</HoldButton>
   *
   * Set --uv-accent, --uv-on and --uv-radius on any parent to restyle every button inside it.
   */
  import type { ButtonProps } from "./types";
  import "./button-kit.css";

  let { variant = "solid", size = "md", icon, class: className = "", type = "button", children, ...props }: ButtonProps = $props();
</script>

<button {type} data-variant={variant} data-size={size} data-icon={icon || undefined} class={`uv-btn ${className}`} {...props}>
  {@render children?.()}
</button>
