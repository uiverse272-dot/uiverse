import { and, eq } from "drizzle-orm";
import type { Db } from "./db";
import { account } from "./db/schema";

/**
 * Revoke what Apple issued for an account that's being deleted (App Store Review Guideline
 * 5.1.1(v), https://developer.apple.com/documentation/sign_in_with_apple/revoke_tokens). Best
 * effort: a failure is logged and the deletion goes ahead, since keeping the account would be worse.
 */
export async function revokeAppleTokens(db: Db, userId: string) {
  const { APPLE_CLIENT_ID: clientId, APPLE_CLIENT_SECRET: clientSecret } = process.env;
  if (!clientId || !clientSecret) return;
  const rows = await db
    .select({ refreshToken: account.refreshToken, accessToken: account.accessToken })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "apple")));
  for (const r of rows) {
    const [token, hint] = r.refreshToken ? [r.refreshToken, "refresh_token"] : [r.accessToken, "access_token"];
    if (!token) continue;
    try {
      const res = await fetch("https://appleid.apple.com/auth/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, token, token_type_hint: hint }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) console.error("[auth] Apple token revoke failed:", res.status);
    } catch (e) {
      console.error("[auth] Apple token revoke failed:", e);
    }
  }
}
