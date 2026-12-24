import React from "react";
import type { Metadata } from "next";
import { LookupPanel } from "@/components/LookupPanel";

export const metadata: Metadata = {
  title: "View Certificates — VARSHIT JOURNEY",
  description:
    "Independently operated private itinerary portal by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

export default function HomePage() {
  return <LookupPanel />;
}
