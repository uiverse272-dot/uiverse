<script lang="ts">
  /**
   * Colour picker. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   let color = $state("#e4572e");
   *   <ColorPicker value={color} onChange={(v) => (color = v)} swatches={["#e4572e", "#29335c"]} />
   *
   * The value is always hex: #rrggbb, or #rrggbbaa once it is see-through. The text box shows HEX,
   * RGB, HSL or OKLCH and accepts any CSS colour, names included. contrast(a, b) is exported too.
   */
  import { onMount, untrack } from "svelte";
  import { clamp, dropper, type Format, formatColor, formats, fromHex, type Hsva, parse, toHex } from "./color-picker";
  import "./color-picker.css";

  let { value, onChange, swatches = [] }: { value: string; onChange: (hex: string) => void; swatches?: string[] } = $props();

  let c = $state.raw(untrack(() => fromHex(value)));
  let format = $state<Format>("HEX");
  let draft = $state<string | null>(null);
  let invalid = $state(false);
  let field = $state<HTMLDivElement>();
  let hasDropper = $state(false);
  onMount(() => {
    hasDropper = Boolean(dropper());
  });

  /* hex can't hold the hue of a grey, so the picker keeps its own and follows `value` only when it differs */
  $effect(() => {
    void value;
    return untrack(() => {
      if (value.toLowerCase() !== toHex(c) && toHex(fromHex(value)) !== toHex(c)) c = fromHex(value, c.h);
    });
  });

  function set(to: Partial<Hsva>) {
    const next = { ...c, ...to };
    c = next;
    onChange(toHex(next));
  }
  function drag(e: PointerEvent) {
    if (!e.buttons) return;
    const b = field!.getBoundingClientRect();
    set({ s: clamp((e.clientX - b.left) / b.width), v: 1 - clamp((e.clientY - b.top) / b.height) });
  }
  function type(text: string) {
    draft = text;
    const next = parse(text, c.h);
    invalid = !next;
    if (next) set(next);
  }
</script>

<div class="uv-color" style:--h={c.h} style:--solid={toHex({ ...c, a: 1 })}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={field}
    class="uv-color-field"
    onpointerdown={(e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag(e);
    }}
    onpointermove={drag}
  >
    <button
      type="button"
      class="uv-color-knob"
      style:left={`${c.s * 100}%`}
      style:top={`${(1 - c.v) * 100}%`}
      aria-label="Shade. Arrow keys change saturation and brightness"
      onkeydown={(e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = e.shiftKey ? 0.1 : 0.01;
        set({ s: clamp(c.s + d[0] * n), v: clamp(c.v + d[1] * n) });
      }}
    ></button>
  </div>
  <div class="uv-color-bars">
    <div>
      <input type="range" max={360} aria-label="Hue" value={Math.round(c.h)} oninput={(e) => set({ h: Number(e.currentTarget.value) })} /><input
        type="range"
        max={100}
        aria-label="Opacity"
        data-alpha=""
        value={Math.round(c.a * 100)}
        oninput={(e) => set({ a: Number(e.currentTarget.value) / 100 })}
      />
    </div>
    {#if hasDropper}<button
        type="button"
        class="uv-color-eye"
        aria-label="Pick from the screen"
        onclick={async () => {
          try {
            set(fromHex((await new (dropper()!)().open()).sRGBHex, c.h));
          } catch {
            /* closed with Escape */
          }
        }}
      >
        <svg viewBox="0 0 24 24"><path d="m13 7 4 4M4 20l1-4 9-9 3 3-9 9-4 1Zm11-14 1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L18.5 9.5" /></svg>
      </button>{/if}
  </div>
  <div class="uv-color-text" data-bad={invalid || undefined}>
    <select aria-label="Format" value={format} onchange={(e) => (format = e.currentTarget.value as Format)}>
      {#each formats as f (f)}<option>{f}</option>{/each}
    </select><input
      aria-label="Colour value"
      aria-invalid={invalid}
      spellcheck={false}
      autocomplete="off"
      value={draft ?? formatColor(c, format)}
      oninput={(e) => type(e.currentTarget.value)}
      onfocusout={() => {
        draft = null;
        invalid = false;
      }}
    />
  </div>
  {#if swatches.length}<div class="uv-color-saved" role="group" aria-label="Swatches">
      {#each swatches as s (s)}<button type="button" aria-label={`Use ${s}`} style:background={s} onclick={() => set(fromHex(s, c.h))}
        ></button>{/each}
    </div>{/if}
</div>
