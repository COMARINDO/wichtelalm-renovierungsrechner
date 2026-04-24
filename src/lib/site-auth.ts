/** HttpOnly cookie set after successful password check. */
export const SITE_GATE_COOKIE = "wichtelalm_gate";

const GATE_PAYLOAD = "wichtelalm-gate-v1";

export function sitePassword(): string {
  return process.env.SITE_PASSWORD ?? "wa1234";
}

function signingMaterial(): string {
  return process.env.SITE_AUTH_SECRET ?? sitePassword();
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(message),
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function expectedGateToken(): Promise<string> {
  return hmacSha256Hex(signingMaterial(), GATE_PAYLOAD);
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function gateCookieMatches(
  value: string | undefined,
): Promise<boolean> {
  if (!value) return false;
  const expected = await expectedGateToken();
  return timingSafeEqualHex(value, expected);
}
