"use server";

import { headers } from "next/headers";
import { findValues, sendFind, type FindError, type FindValues } from "@/lib/findSubmission";
import { clientIp } from "@/lib/rateLimit";

export type { FindError, FindField, FindValues } from "@/lib/findSubmission";
export type FindState =
  | { status: "idle" }
  | { status: "error"; error: FindError; minutes?: number; values: FindValues }
  | { status: "sent"; ref: string; email: string };

export async function submitFind(_prev: FindState, form: FormData): Promise<FindState> {
  const values = findValues({ ...Object.fromEntries(form), tags: form.getAll("tags"), confirm: form.get("confirm") === "on" });
  const r = await sendFind(values, form.get("website"), clientIp(await headers()));
  return r.ok ? { status: "sent", ref: r.ref, email: r.email } : { status: "error", error: r.error, minutes: r.minutes, values };
}
