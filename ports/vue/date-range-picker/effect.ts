import { onBeforeUnmount, onMounted, onUpdated, watch, type WatchSource } from "vue";

/** Runs once the page has updated: when this appears, then whenever something in `deps` changes. What it returns cleans up. */
export function useEffect(run: () => void | (() => void), deps: WatchSource[] = []) {
  let clean: void | (() => void);
  const go = () => {
    clean?.();
    clean = run();
  };
  onMounted(() => {
    go();
    if (deps.length) watch(deps, go, { flush: "post" });
  });
  onBeforeUnmount(() => clean?.());
}

/** Runs after every change on the page. */
export function afterRender(run: () => void, deps: WatchSource[]) {
  onMounted(() => {
    run();
    watch(deps, () => run(), { flush: "post" }); /* parts drawn by a child do not count as an update of this one */
  });
  onUpdated(run);
}
