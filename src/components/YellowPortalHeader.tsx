import React from "react";

/**
 * Full-width yellow header with original VARSHIT JOURNEY branding
 * and non-affiliation disclosure. Zero third-party or insurer logos.
 */
export function YellowPortalHeader() {
  return (
    <header className="w-full min-h-[68px] py-2 bg-[#ffd43b] border-b-[3px] border-[#155bb5] shrink-0">
      <div className="w-full max-w-[1320px] h-full mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-[4px] bg-white border border-[#155bb5] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 32 32"
              className="w-6 h-6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7 9L13.5 23L20 9"
                stroke="#155bb5"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 9H25V18.5C25 21.2 23.2 23 20.5 23"
                stroke="#155bb5"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <span className="text-[17px] sm:text-[18px] font-bold tracking-[0.04em] text-[#155bb5] truncate">
              VARSHIT JOURNEY
            </span>
            <span className="text-[11.5px] font-medium text-[#1f2937] truncate">
              Independent Private Itinerary Portal
            </span>
          </div>
        </div>

        <span className="text-[11px] sm:text-[11.5px] font-medium text-[#1f2937]">
          Not affiliated with IRCTC, Indian Railways, or any insurer
        </span>
      </div>
    </header>
  );
}
