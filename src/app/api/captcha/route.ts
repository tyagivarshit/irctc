import { NextRequest, NextResponse } from "next/server";
import {
  CHALLENGE_COOKIE,
  createChallengeToken,
  generateChallengeCode,
  getCookieOptions,
  isSecureRequest,
  renderChallengeSvg,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const code = generateChallengeCode(6);
  const token = createChallengeToken(code);
  const svg = renderChallengeSvg(code);

  const response = new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });

  response.cookies.set(
    CHALLENGE_COOKIE,
    token,
    getCookieOptions(10 * 60, isSecureRequest(req))
  );
  return response;
}
