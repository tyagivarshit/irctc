"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  Printer,
  Download,
  CalendarPlus,
  Link2,
} from "lucide-react";
import type { PrivateJourney } from "@/data/journeys";
import {
  buildItineraryCalendarIcs,
  buildItineraryTextSummary,
  triggerFileDownload,
} from "@/lib/export";

interface JourneyActionsProps {
  journey: PrivateJourney;
}

export function JourneyActions({ journey }: JourneyActionsProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === message ? null : curr));
    }, 2600);
  };

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(journey.referenceNumber);
      showFeedback("Reference copied");
    } catch {
      showFeedback("Copy unavailable");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showFeedback("Link copied");
    } catch {
      showFeedback("Copy unavailable");
    }
  };

  const handleDownloadSummary = () => {
    const text = buildItineraryTextSummary(journey);
    triggerFileDownload(
      text,
      `${journey.referenceNumber}-private-itinerary.txt`,
      "text/plain;charset=utf-8"
    );
    showFeedback("Summary downloaded");
  };

  const handleDownloadCalendar = () => {
    const ics = buildItineraryCalendarIcs(journey);
    triggerFileDownload(
      ics,
      `${journey.referenceNumber}-journey.ics`,
      "text/calendar;charset=utf-8"
    );
    showFeedback("Calendar file saved");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopyRef}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        title="Copy group reference number"
      >
        <Copy className="w-3.5 h-3.5 text-brass-400" />
        Copy Ref
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        title="Copy shareable itinerary link"
      >
        <Link2 className="w-3.5 h-3.5 text-brass-400" />
        Copy Link
      </button>

      <button
        type="button"
        onClick={handleDownloadCalendar}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        title="Save journey event to your calendar"
      >
        <CalendarPlus className="w-3.5 h-3.5 text-brass-400" />
        Add to Calendar
      </button>

      <button
        type="button"
        onClick={handleDownloadSummary}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
        title="Download offline text summary"
      >
        <Download className="w-3.5 h-3.5 text-brass-400" />
        Download .txt
      </button>

      <button
        type="button"
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-navy-900 hover:bg-brass-100 text-xs font-semibold transition-colors shadow-sm cursor-pointer"
        title="Print clean copy of this private itinerary"
      >
        <Printer className="w-3.5 h-3.5" />
        Print
      </button>

      {feedback && (
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rail-green text-white text-xs font-medium animate-slide-down"
        >
          <Check className="w-3.5 h-3.5" />
          {feedback}
        </span>
      )}
    </div>
  );
}
