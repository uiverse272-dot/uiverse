import { nextTick, type ObjectDirective } from "vue";

type Field = HTMLInputElement & { held?: unknown };
const put = (el: Field) => {
  if (el.type === "checkbox") el.checked = Boolean(el.held);
  else if (el.value !== String(el.held)) el.value = String(el.held);
};

/** v-hold="value" keeps a field on its value, even when what was typed is tidied up or refused. */
export const vHold: ObjectDirective<Field, unknown> = {
  mounted(el, { value }) {
    el.held = value;
    el.addEventListener("input", () => nextTick(() => put(el)));
  },
  updated(el, { value }) {
    el.held = value;
  },
};
