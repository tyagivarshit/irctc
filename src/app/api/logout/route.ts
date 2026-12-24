import { NextRequest, NextResponse } from "next/server";
import {
  CHALLENGE_COOKIE,
  SESSION_COOKIE,
  getCookieOptions,
  isSecureRequest,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secure = isSecureRequest(req);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set(SESSION_COOKIE, "", getCookieOptions(0, secure));
  res.cookies.set(CHALLENGE_COOKIE, "", getCookieOptions(0, secure));
  return res;
}
