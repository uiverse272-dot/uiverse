export const stateOf = (i: number, at: number) => (i < at ? "done" : i === at ? "now" : "next");
