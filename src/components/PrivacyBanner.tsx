import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";

interface PrivacyBannerProps {
  compact?: boolean;
}

export function PrivacyBanner({ compact = false }: PrivacyBannerProps) {
  return (
    <div
      className={`rounded-xl border border-navy-100 bg-white px-4 ${
        compact ? "py-2.5" : "py-3.5"
      } shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5`}
      role="note"
      aria-label="Private itinerary disclosure"
    >
      <div className="flex items-start sm:items-center gap-2.5">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brass-100 text-brass-600">
          <ShieldAlert className="w-4 h-4" />
        </span>
        <p className="text-xs sm:text-[13px] text-slate-ink leading-snug">
          <span className="font-semibold text-navy-900">
            Private Itinerary Only:
          </span>{" "}
          Manually configured for our group of four. Not an official ticket, PNR
          lookup, or IRCTC / Indian Railways service.
        </p>
      </div>
      <Link
        href="/privacy"
        className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:text-navy-900 shrink-0 transition-colors pl-9 sm:pl-0"
      >
        Read Privacy Notice
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
