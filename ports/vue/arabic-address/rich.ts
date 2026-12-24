import { h, type Component, type FunctionalComponent } from "vue";

/** Plain text, or anything Vue can draw: an icon component, a .vue file, or () => h("b", "Hi"). */
export type Rich = string | number | Component | null | undefined;

export const RichText: FunctionalComponent<{ of?: Rich | (() => unknown) }> = ({ of }) =>
  (typeof of === "function"
    ? (of as () => never)()
    : Array.isArray(of)
      ? of.map((part, i) => h(RichText, { of: part, key: i }))
      : of && typeof of === "object"
        ? h(of)
        : [of]) as never; // in a list, so that server and browser agree where the text ends
RichText.props = ["of"];
