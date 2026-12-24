/** Keeps a field on its value, even when what was typed is tidied up or refused. */
export const hold = (value: () => string | number | boolean) => (el: HTMLInputElement) => {
  /* on the window, so after your own oninput has run, and before the next paint */
  const put = (e: Event) => {
    if (e.target !== el) return;
    if (el.type === "checkbox") el.checked = Boolean(value());
    else if (el.value !== String(value())) {
      const caret = el.selectionStart;
      el.value = String(value());
      if (caret !== null) el.setSelectionRange(caret, caret);
    }
  };
  addEventListener("input", put);
  return () => removeEventListener("input", put);
};
