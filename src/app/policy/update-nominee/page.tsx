import React from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getRecordWithNominees } from "@/lib/nominee-store";
import { NomineeUpdateFlow } from "@/components/NomineeUpdateFlow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Update Nominee — VARSHIT JOURNEY (Independent Demo)",
  description:
    "Independent demo nominee management workflow — operated by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

export default async function UpdateNomineePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const verifiedRef = verifySessionToken(token);

  const initialData = verifiedRef ? getRecordWithNominees(verifiedRef) : null;

  return (
    <NomineeUpdateFlow
      initialRecord={initialData?.record ?? null}
      initialNominees={initialData?.nominees ?? {}}
    />
  );
}
