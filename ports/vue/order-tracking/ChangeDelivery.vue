<script setup lang="ts">
import { ref, useId, useTemplateRef } from "vue";
import { type Delivery, type DeliveryOption, type Text } from "./order-tracking";
import { useEffect } from "./effect";
import "./order-tracking.css";

const { options, delivery, text, onSave, onClose } = defineProps<{
  options: DeliveryOption[];
  delivery?: Delivery;
  text: Text;
  onSave: (d: Delivery) => Promise<unknown> | void;
  onClose: () => void;
}>();

const id = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const error = ref("");
const busy = ref(false);
useEffect(() => {
  const el = dialog.value!;
  if (!el.open) el.showModal();
  (el.querySelector<HTMLElement>("input:checked") ?? el.querySelector<HTMLElement>("input"))?.focus();
});
async function save(e: SubmitEvent) {
  e.preventDefault();
  if (busy.value) return;
  const data = new FormData(e.currentTarget as HTMLFormElement),
    option = options.find((o) => o.value === data.get("option"));
  const choice = data.get(`choice-${option?.value}`)?.toString(),
    note = data.get(`note-${option?.value}`)?.toString().trim();
  if (!option || (option.choices && !choice)) {
    error.value = text.pick;
    return;
  }
  busy.value = true;
  try {
    await onSave({ option: option.value, choice, note: note || undefined });
    dialog.value?.close();
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
    busy.value = false;
  }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-trk-dlg"
    :aria-labelledby="`${id}-title`"
    @close="onClose"
    @mousedown="
      (e) => {
        if (e.target === (e.currentTarget as HTMLDialogElement)) {
          e.preventDefault();
          (e.currentTarget as HTMLDialogElement).close();
        }
      }
    "
  >
    <form @submit="save" @input="error = ''">
      <h3 :id="`${id}-title`">{{ text.changeTitle }}</h3>
      <p>{{ text.changeHint }}</p>
      <fieldset :aria-labelledby="`${id}-title`">
        <div v-for="o in options" :key="o.value" class="uv-trk-opt">
          <label
            ><input type="radio" name="option" :value="o.value" :disabled="o.disabled" :defaultChecked.prop="o.value === delivery?.option" /><span
              ><b>{{ o.label }}</b
              ><small v-if="o.hint">{{ o.hint }}</small></span
            ></label
          >
          <div v-if="o.choices || o.note" role="group" :aria-label="o.label">
            <label v-for="c in o.choices" :key="c.value" class="uv-trk-pick"
              ><input
                type="radio"
                :name="`choice-${o.value}`"
                :value="c.value"
                :defaultChecked.prop="o.value === delivery?.option && c.value === delivery.choice"
              />{{ c.label }}</label
            ><label v-if="o.note" class="uv-trk-note"
              >{{ o.note
              }}<textarea :name="`note-${o.value}`" :maxlength="80" :defaultValue.prop="o.value === delivery?.option ? delivery.note : ''"></textarea>
            </label>
          </div>
        </div>
      </fieldset>
      <div class="uv-trk-foot">
        <p role="alert">{{ error }}</p>
        <button type="button" class="uv-trk-ghost" @click="dialog!.close()">{{ text.cancel }}</button
        ><button type="submit" class="uv-trk-save" :aria-disabled="busy">{{ busy ? text.saving : text.save }}</button>
      </div>
    </form>
  </dialog>
</template>
