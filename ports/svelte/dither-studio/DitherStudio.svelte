<script lang="ts">
  import { untrack } from "svelte";
  import { type DitherMethod, INKS, METHODS, pears } from "./dither-studio";
  import type { DitherStudioProps } from "./types";
  import DitherImage from "./DitherImage.svelte";
  import "./dither-studio.css";

  let { src = pears, alt = "Pears in a bowl", title = "Two inks", inks = INKS, class: className = "", style, ...rest }: DitherStudioProps = $props();

  const id = $props.id();
  let view = $state<HTMLDivElement>();
  let method = $state<DitherMethod>("scatter");
  let size = $state(2);
  let contrast = $state(108);
  let name = $state(untrack(() => Object.keys(inks)[0]));
  let photo = $state.raw<File>();
  let note = $state("");
  const ink = $derived(inks[name] ?? Object.values(inks)[0]);

  const save = () =>
    view?.querySelector("canvas")?.toBlob((blob) => {
      if (!blob) {
        note = "That didn't save";
        return;
      }
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: "two-inks.png" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      note = "Saved as two-inks.png";
    });
</script>

<div class={`uv-dith-studio ${className}`} style="--_paper: {ink[0]}; --_ink: {ink[1]}; {style ?? ''}" {...rest}>
  <div class="uv-dith-body" bind:this={view}>
    <DitherImage
      src={photo ?? src}
      alt={photo ? "Your photo, redrawn in two inks" : `${alt}, redrawn in two inks`}
      {method}
      {size}
      {contrast}
      colors={ink}
      onError={() => {
        photo = undefined;
        note = "Can't read that one";
      }}
    />
    <div class="uv-dith-set">
      <h2>{title}</h2>
      <fieldset class="uv-dith-how">
        <legend>Method</legend>{#each Object.keys(METHODS) as DitherMethod[] as m (m)}<label>
            <input type="radio" name={`${id}m`} checked={m === method} onchange={() => (method = m)} />{METHODS[m]}
          </label>{/each}
      </fieldset>
      <fieldset class="uv-dith-dye">
        <legend>Inks</legend>{#each Object.entries(inks) as [n, [p, i]] (n)}<input
            type="radio"
            name={`${id}i`}
            aria-label={n}
            title={n}
            checked={n === name}
            onchange={() => (name = n)}
            style:--_p={p}
            style:--_i={i}
          />{/each}
      </fieldset>
      <label>Size<input type="range" min={2} max={14} value={size} oninput={(e) => (size = +e.currentTarget.value)} /></label><label>
        Contrast<input type="range" min={50} max={220} value={contrast} oninput={(e) => (contrast = +e.currentTarget.value)} />
      </label>
      <div class="uv-dith-end">
        <label>
          Use a photo<input
            type="file"
            accept="image/*"
            onchange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) {
                photo = f;
                note = "";
              }
              e.currentTarget.value = "";
            }}
          />
        </label><button type="button" onclick={save}>Save PNG</button>
        <p aria-live="polite">{note}</p>
      </div>
    </div>
  </div>
</div>
