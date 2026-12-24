import React from "react";
import type { Metadata } from "next";
import { PolicyPanel } from "@/components/PolicyPanel";

export const metadata: Metadata = {
  title: "Railways / IRCTC PA Policy — VARSHIT JOURNEY",
  description:
    "View your private group travel itinerary certificate — independently operated by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

export default function PolicyPage() {
  return <PolicyPanel />;
}
