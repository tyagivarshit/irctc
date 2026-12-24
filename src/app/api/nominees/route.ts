import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  getRecordWithNominees,
  saveNomineeForMember,
} from "@/lib/nominee-store";

export const dynamic = "force-dynamic";

function getAuthenticatedPnr(req: NextRequest): string | null {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function GET(req: NextRequest) {
  const verifiedRef = getAuthenticatedPnr(req);
  if (!verifiedRef) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const data = getRecordWithNominees(verifiedRef);
  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Authorized PNR record not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { ok: true, record: data.record, nominees: data.nominees },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

interface NomineePayload {
  certificateNo?: unknown;
  name?: unknown;
  relation?: unknown;
  age?: unknown;
  mobile?: unknown;
}

async function handleUpsert(req: NextRequest) {
  const verifiedRef = getAuthenticatedPnr(req);
  if (!verifiedRef) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: NomineePayload;
  try {
    body = (await req.json()) as NomineePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const certificateNo =
    typeof body.certificateNo === "string" ? body.certificateNo : "";
  const name = typeof body.name === "string" ? body.name : "";
  const relation = typeof body.relation === "string" ? body.relation : "";
  const age =
    typeof body.age === "string" || typeof body.age === "number"
      ? String(body.age)
      : "";
  const mobile = typeof body.mobile === "string" ? body.mobile : "";

  if (!certificateNo.trim()) {
    return NextResponse.json(
      { ok: false, error: "Certificate number is required." },
      { status: 400 }
    );
  }

  try {
    const result = saveNomineeForMember({
      pnrNumber: verifiedRef,
      certificateNo,
      name,
      relation,
      age,
      mobile,
    });

    if (!result.ok || !result.data) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Unable to save nominee details.",
          fieldErrors: result.fieldErrors,
        },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        record: result.data.record,
        nominees: result.data.nominees,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to persist nominee details." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handleUpsert(req);
}

export async function POST(req: NextRequest) {
  return handleUpsert(req);
}
