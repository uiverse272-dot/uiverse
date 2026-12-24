/** Chrome also says "focus left" when the focused element is removed from the page. That is not the reader leaving: skip it. */
export function left<E extends FocusEvent>(e: E, run: (e: E) => void) {
  if (e.relatedTarget) return run(e);
  const { target, currentTarget } = e;
  queueMicrotask(() => {
    if (!(target as Node).isConnected) return;
    Object.defineProperty(e, "currentTarget", { value: currentTarget, configurable: true });
    run(e);
  });
}
