import React from "react";
import type { Metadata } from "next";
import { NomineeUpdateFlow } from "@/components/NomineeUpdateFlow";

export const metadata: Metadata = {
  title: "Update Nominee — VARSHIT JOURNEY",
  description:
    "Private demo nominee update workflow — independently operated by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

export default function UpdateNomineePage() {
  return <NomineeUpdateFlow />;
}
