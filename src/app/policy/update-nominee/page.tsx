import React from "react";
import type { Metadata } from "next";
import { NomineeUpdateFlow } from "@/components/NomineeUpdateFlow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Update Nominee — VARSHIT JOURNEY (Independent Demo)",
  description:
    "Independent demo nominee management workflow — operated by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

export default function UpdateNomineePage() {
  return <NomineeUpdateFlow initialRecord={null} initialNominees={{}} />;
}
