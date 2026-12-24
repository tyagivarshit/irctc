import React from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getVerifiedRecordByReference } from "@/lib/server-records";
import { DetailsPanel } from "@/components/DetailsPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificate Details — VARSHIT JOURNEY",
  description:
    "Verified private group itinerary certificate details — VARSHIT JOURNEY independent demo portal.",
};

export default async function DetailsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const verifiedRef = verifySessionToken(token);

  if (!verifiedRef) {
    redirect("/");
  }

  const record = getVerifiedRecordByReference(verifiedRef);
  if (!record) {
    redirect("/");
  }

  return <DetailsPanel record={record} />;
}
