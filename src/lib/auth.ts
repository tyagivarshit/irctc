import crypto from "crypto";

export const CHALLENGE_COOKIE = "vj_challenge";
export const SESSION_COOKIE = "vj_session";

const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const CHALLENGE_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

interface ChallengePayload {
  h: string; // sha256 hex of lowercased code
  exp: number;
}

interface SessionPayload {
  ref: string;
  exp: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __vjSessionSecret: string | undefined;
}

function getSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!globalThis.__vjSessionSecret) {
    globalThis.__vjSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__vjSessionSecret;
}

function signData(data: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashChallengeCode(code: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`code:${code.trim().toLowerCase()}`)
    .digest("hex");
}

function encodeSignedToken(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signData(body);
  return `${body}.${sig}`;
}

function decodeSignedToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = signData(body);
  if (!safeEqualStrings(sig, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function generateChallengeCode(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CHALLENGE_ALPHABET[bytes[i] % CHALLENGE_ALPHABET.length];
  }
  return out;
}

export function createChallengeToken(code: string): string {
  const payload: ChallengePayload = {
    h: hashChallengeCode(code),
    exp: Date.now() + CHALLENGE_TTL_MS,
  };
  return encodeSignedToken(payload);
}

export function verifyChallengeToken(
  token: string | undefined,
  submittedCode: string
): boolean {
  const payload = decodeSignedToken<ChallengePayload>(token);
  if (!payload || typeof payload.h !== "string" || typeof payload.exp !== "number") {
    return false;
  }
  if (Date.now() > payload.exp) return false;
  const submittedHash = hashChallengeCode(submittedCode);
  return safeEqualStrings(payload.h, submittedHash);
}

export function createSessionToken(ref: string): string {
  const payload: SessionPayload = {
    ref,
    exp: Date.now() + SESSION_TTL_MS,
  };
  return encodeSignedToken(payload);
}

export function verifySessionToken(token: string | undefined): string | null {
  const payload = decodeSignedToken<SessionPayload>(token);
  if (!payload || typeof payload.ref !== "string" || typeof payload.exp !== "number") {
    return null;
  }
  if (Date.now() > payload.exp) return null;
  return payload.ref;
}

export function timingSafeCredentialEqual(input: string, expected: string): boolean {
  return safeEqualStrings(input, expected);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Generates a crisp blue SVG image for the portal's verification code box.
 * Plaintext code is never returned in JSON or placed in DOM text nodes.
 */
export function renderChallengeSvg(code: string): string {
  const chars = code.split("");
  const startX = 20;
  const stepX = 34;

  const glyphMarkup = chars
    .map((ch, idx) => {
      const jitterY = (crypto.randomInt(-2, 3));
      const x = startX + idx * stepX;
      const y = 36 + jitterY;
      return `<text x="${x}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" fill="#ffffff" letter-spacing="1">${escapeXml(ch)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="330" height="54" viewBox="0 0 330 54" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Verification code">
  <rect width="330" height="54" fill="#155bb5"/>
  <line x1="0" y1="18" x2="330" y2="34" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
  <line x1="0" y1="40" x2="330" y2="14" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1"/>
  ${glyphMarkup}
</svg>`;
}

export function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export function getCookieOptions(maxAgeSeconds: number, secure = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
