import { onMounted, onUpdated, watch, type WatchSource } from "vue";

/** Runs after every change on the page. */
export function afterRender(run: () => void, deps: WatchSource[]) {
  onMounted(() => {
    run();
    watch(deps, () => run(), { flush: "post" }); /* parts drawn by a child do not count as an update of this one */
  });
  onUpdated(run);
}
