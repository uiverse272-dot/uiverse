import { describe, expect, it } from "vitest";
import { bindToken, challengeOf, isChallenge, unbindToken } from "./mobileAuth";

const SECRET = "test-secret";
const verifier = "a-random-verifier-only-this-install-holds";
const c = challengeOf(verifier);

describe("mobile sign-in binding", () => {
  it("makes c the way the app does: unpadded base64url sha256", () => {
    expect(isChallenge(c)).toBe(true);
    /* printf %s <verifier> | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=' */
    expect(challengeOf("dBjftJeZ4CVP-mJ0kXv9yW3jXDOSaVIgQ1V_U3pWzmc")).toBe("AlhxpTR2-Fmj-4bFZaLxiQG0oNq6Yd2Nqk2GAmVx8dQ");
    expect(isChallenge(`${c}=`)).toBe(false);
    expect(isChallenge("short")).toBe(false);
  });

  it("gives the one-time token back only to the verifier it was bound to", () => {
    const token = bindToken(SECRET, "ott123", c);
    expect(unbindToken(SECRET, token, verifier)).toBe("ott123");
    expect(unbindToken(SECRET, token, "someone-elses-verifier")).toBeNull();
    expect(unbindToken("another-secret", token, verifier)).toBeNull();
  });

  it("refuses a token rebound to another challenge without the secret", () => {
    const token = bindToken(SECRET, "ott123", c);
    const forged = `ott999.${token.split(".")[1]}`;
    expect(unbindToken(SECRET, forged, verifier)).toBeNull();
    expect(unbindToken(SECRET, "ott123", verifier)).toBeNull();
    expect(unbindToken(SECRET, null, verifier)).toBeNull();
    expect(unbindToken(SECRET, token, "")).toBeNull();
  });
});
