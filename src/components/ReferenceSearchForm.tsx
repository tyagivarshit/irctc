"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  Lock,
  AlertCircle,
  Loader2,
  X,
  KeyRound,
} from "lucide-react";
import {
  SAMPLE_REFERENCE_CODE,
  normalizeReference,
} from "@/data/journeys";

interface ReferenceSearchFormProps {
  initialValue?: string;
  compact?: boolean;
}

export function ReferenceSearchForm({
  initialValue = "",
  compact = false,
}: ReferenceSearchFormProps) {
  const router = useRouter();
  const [reference, setReference] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = normalizeReference(reference);

    if (!cleaned) {
      setError("Please enter your group reference number to continue.");
      return;
    }

    if (cleaned.length < 4) {
      setError(
        "Reference numbers follow the format GJ-YYYY-NNN. Please check and try again."
      );
      return;
    }

    setError(null);
    setIsSearching(true);

    // Navigate to the server-rendered itinerary page (validates reference on the server)
    router.push(`/journey/${encodeURIComponent(cleaned)}`);
  };

  const applySampleReference = () => {
    setReference(SAMPLE_REFERENCE_CODE);
    setError(null);
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-border shadow-[0_20px_50px_-20px_rgba(7,19,36,0.22)] ${
        compact ? "p-5 sm:p-6" : "p-5 sm:p-7"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <label
          htmlFor="group-reference-input"
          className="text-xs font-bold uppercase tracking-[0.14em] text-navy-900 flex items-center gap-2"
        >
          <KeyRound className="w-3.5 h-3.5 text-brass-600" />
          Reference Number Lookup
        </label>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rail-green bg-rail-green-soft px-2 py-0.5 rounded-full">
          <Lock className="w-3 h-3" />
          Private Record
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="group-reference-input"
              type="text"
              value={reference}
              onChange={(e) => {
                setReference(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. GJ-2026-408"
              autoComplete="off"
              spellCheck={false}
              className={`w-full h-12 pl-10 pr-9 rounded-xl border font-mono text-sm sm:text-[15px] tracking-wider uppercase text-navy-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-400 bg-navy-50/60 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                error
                  ? "border-red-300 focus:ring-red-200 focus:border-red-400"
                  : "border-slate-border focus:ring-navy-500/20 focus:border-navy-700"
              }`}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "reference-error" : "reference-help"}
            />
            {reference && (
              <button
                type="button"
                onClick={() => {
                  setReference("");
                  setError(null);
                }}
                aria-label="Clear reference input"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-navy-900 hover:bg-navy-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="h-12 px-6 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-[0.99] disabled:opacity-80 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow cursor-pointer shrink-0"
          >
            {isSearching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Opening...
              </>
            ) : (
              <>
                Search
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {error && (
          <div
            id="reference-error"
            role="alert"
            className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 animate-slide-down"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div
          id="reference-help"
          className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-muted"
        >
          <div className="flex items-center flex-wrap gap-1.5">
            <span>Configured group reference:</span>
            <button
              type="button"
              onClick={applySampleReference}
              className="font-mono font-semibold text-navy-900 bg-navy-100 hover:bg-brass-100 hover:text-brass-600 px-2 py-0.5 rounded-md border border-navy-100 hover:border-brass-400/50 transition-colors cursor-pointer"
              title="Fill configured private itinerary reference"
            >
              {SAMPLE_REFERENCE_CODE}
            </button>
          </div>
          <span className="text-[11px] text-slate-500">
            Authorized group of 4 only
          </span>
        </div>
      </form>
    </div>
  );
}
