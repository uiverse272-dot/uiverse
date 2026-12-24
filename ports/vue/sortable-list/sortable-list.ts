/** `room` is the held row's height: how far the others move to let it in */
export type Held = { from: number; to: number; shift: number; room: number; by: "pointer" | "key" };
