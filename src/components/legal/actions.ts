"use server";

import { headers } from "next/headers";
import { clientIp } from "@/lib/rateLimit";
import { requestTakedown as send, takedownValues, type TakedownError, type TakedownValues } from "@/lib/takedown";

export type { TakedownField as Field, TakedownError, TakedownValues as Values } from "@/lib/takedown";
export type TakedownState =
  | { status: "idle" }
  | { status: "error"; error: TakedownError; minutes?: number; values: TakedownValues }
  | { status: "sent"; ref: string; domain: string; email: string; held: number };

export async function requestTakedown(_prev: TakedownState, form: FormData): Promise<TakedownState> {
  const values = takedownValues({ ...Object.fromEntries(form), confirm: form.get("confirm") === "on" });
  const r = await send(values, form.get("website"), clientIp(await headers()));
  if (!r.ok) return { status: "error", error: r.error, minutes: r.minutes, values };
  return { status: "sent", ref: r.ref, domain: r.domain, email: r.email, held: r.held };
}
