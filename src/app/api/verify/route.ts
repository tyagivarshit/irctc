import { NextRequest, NextResponse } from "next/server";
import {
  CHALLENGE_COOKIE,
  SESSION_COOKIE,
  createSessionToken,
  getCookieOptions,
  isSecureRequest,
  timingSafeCredentialEqual,
  verifyChallengeToken,
} from "@/lib/auth";
import {
  cleanMobileInput,
  getAuthorizedMobile,
  getVerifiedRecordByReference,
  normalizeReference,
} from "@/lib/server-records";

export const dynamic = "force-dynamic";

interface VerifyRequestBody {
  pnr?: unknown;
  mobile?: unknown;
  captcha?: unknown;
}

function clearChallengeCookie(res: NextResponse, secure: boolean) {
  res.cookies.set(CHALLENGE_COOKIE, "", getCookieOptions(0, secure));
}

export async function POST(req: NextRequest) {
  const secure = isSecureRequest(req);
  let body: VerifyRequestBody;
  try {
    body = (await req.json()) as VerifyRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const rawPnr = typeof body.pnr === "string" ? body.pnr : "";
  const rawMobile = typeof body.mobile === "string" ? body.mobile : "";
  const rawCaptcha = typeof body.captcha === "string" ? body.captcha.trim() : "";

  const pnr = normalizeReference(rawPnr);
  const mobileDigits = cleanMobileInput(rawMobile);

  if (!pnr) {
    return NextResponse.json(
      { ok: false, error: "Please enter PNR No." },
      { status: 400 }
    );
  }

  if (mobileDigits.length !== 10) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 10-digit mobile number." },
      { status: 400 }
    );
  }

  if (!rawCaptcha) {
    return NextResponse.json(
      { ok: false, error: "Please enter the verification code." },
      { status: 400 }
    );
  }

  const challengeToken = req.cookies.get(CHALLENGE_COOKIE)?.value;
  const challengeValid = verifyChallengeToken(challengeToken, rawCaptcha);

  if (!challengeValid) {
    const res = NextResponse.json(
      {
        ok: false,
        error: "Verification code did not match. A new code has been loaded.",
        refreshCaptcha: true,
      },
      { status: 400 }
    );
    clearChallengeCookie(res, secure);
    return res;
  }

  const matchedRecord = getVerifiedRecordByReference(pnr);
  const mobileMatch = timingSafeCredentialEqual(
    mobileDigits,
    getAuthorizedMobile()
  );

  if (!matchedRecord || !mobileMatch) {
    const res = NextResponse.json(
      {
        ok: false,
        error: "Record not found for the provided details.",
        refreshCaptcha: true,
      },
      { status: 401 }
    );
    clearChallengeCookie(res, secure);
    return res;
  }

  const sessionToken = createSessionToken(matchedRecord.pnrNumber);
  const res = NextResponse.json(
    { ok: true, redirectTo: "/details" },
    { status: 200 }
  );
  clearChallengeCookie(res, secure);
  res.cookies.set(
    SESSION_COOKIE,
    sessionToken,
    getCookieOptions(30 * 60, secure)
  );
  return res;
}
