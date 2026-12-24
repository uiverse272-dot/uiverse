export type Stage = { label: string; /** when it was reached */ time?: string };

export type Scan = { title: string; place?: string; time: string; day: string };

export type DeliveryOption = {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  /** a second question, shown when this option is picked and needed before saving */
  choices?: { value: string; label: string }[];
  /** offers a note for the driver, under this label */
  note?: string;
};

export type Delivery = { option: string; choice?: string; note?: string };

export const TEXT = {
  copy: "Copy",
  copied: "Copied",
  selected: "Selected",
  texts: "Text me at each scan",
  progress: "Delivery progress",
  done: "Done",
  change: "Change",
  changeTitle: "Change delivery",
  changeHint: "The driver sees your choice straight away.",
  cancel: "Cancel",
  save: "Save",
  saving: "Saving…",
  pick: "Pick one of the choices.",
  history: "Tracking history",
  scans: "{n} scans",
  all: "Show all {n} scans",
  fewer: "Show fewer",
};

export type Text = typeof TEXT;

export const TICK = "m5 12.5 4.5 4.5L19 7.5";

/** 11999 is "in 3h 19m 59s". */
export function timeLeft(s: number) {
  const d = Math.floor(s / 86400),
    h = Math.floor(s / 3600) % 24,
    m = Math.floor(s / 60) % 60;
  if (s < 1) return "any moment now";
  return `in ${d ? `${d}d ${h}h ${m}m` : `${h ? `${h}h ` : ""}${m}m ${s % 60}s`}`;
}
