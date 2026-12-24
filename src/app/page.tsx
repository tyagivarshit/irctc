import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LookupPanel } from "@/components/LookupPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "View Certificates — VARSHIT JOURNEY",
  description:
    "Independently operated private itinerary portal by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
};

interface HomePageProps {
  searchParams: Promise<{ view?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const view = Array.isArray(params.view) ? params.view[0] : params.view;

  if (view === "certificate") {
    return <LookupPanel />;
  }

  redirect("/policy");
}
