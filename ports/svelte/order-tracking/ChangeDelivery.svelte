<script lang="ts">
  import { onMount } from "svelte";
  import { type Delivery, type DeliveryOption, type Text } from "./order-tracking";
  import "./order-tracking.css";

  let {
    options,
    delivery,
    text,
    onSave,
    onClose,
  }: { options: DeliveryOption[]; delivery?: Delivery; text: Text; onSave: (d: Delivery) => Promise<unknown> | void; onClose: () => void } = $props();

  const id = $props.id();
  let dialog = $state<HTMLDialogElement>();
  let error = $state("");
  let busy = $state(false);
  onMount(() => {
    const el = dialog!;
    if (!el.open) el.showModal();
    (el.querySelector<HTMLElement>("input:checked") ?? el.querySelector<HTMLElement>("input"))?.focus();
  });
  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget as HTMLFormElement),
      option = options.find((o) => o.value === data.get("option"));
    const choice = data.get(`choice-${option?.value}`)?.toString(),
      note = data.get(`note-${option?.value}`)?.toString().trim();
    if (!option || (option.choices && !choice)) {
      error = text.pick;
      return;
    }
    busy = true;
    try {
      await onSave({ option: option.value, choice, note: note || undefined });
      dialog?.close();
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
      busy = false;
    }
  }
</script>

<dialog
  bind:this={dialog}
  class="uv-trk-dlg"
  aria-labelledby={`${id}-title`}
  onclose={onClose}
  onmousedown={(e) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.currentTarget.close();
    }
  }}
>
  <form onsubmit={save} oninput={() => (error = "")}>
    <h3 id={`${id}-title`}>{text.changeTitle}</h3>
    <p>{text.changeHint}</p>
    <fieldset aria-labelledby={`${id}-title`}>
      {#each options as o (o.value)}<div class="uv-trk-opt">
          <label>
            <input type="radio" name="option" value={o.value} disabled={o.disabled} defaultChecked={o.value === delivery?.option} /><span>
              <b>{o.label}</b>{#if o.hint}<small>{o.hint}</small>{/if}
            </span>
          </label>{#if o.choices || o.note}<div role="group" aria-label={o.label}>
              {#each o.choices as c (c.value)}<label class="uv-trk-pick">
                  <input
                    type="radio"
                    name={`choice-${o.value}`}
                    value={c.value}
                    defaultChecked={o.value === delivery?.option && c.value === delivery.choice}
                  />{c.label}
                </label>{/each}{#if o.note}<label class="uv-trk-note">
                  {o.note}<textarea name={`note-${o.value}`} maxlength={80} defaultValue={o.value === delivery?.option ? delivery.note : ""}
                  ></textarea>
                </label>{/if}
            </div>{/if}
        </div>{/each}
    </fieldset>
    <div class="uv-trk-foot">
      <p role="alert">{error}</p>
      <button type="button" class="uv-trk-ghost" onclick={() => dialog!.close()}>{text.cancel}</button><button
        type="submit"
        class="uv-trk-save"
        aria-disabled={busy}
      >
        {busy ? text.saving : text.save}
      </button>
    </div>
  </form>
</dialog>
