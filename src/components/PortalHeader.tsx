"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Compact blue top header with original VARSHIT JOURNEY identity.
 * Independently operated private itinerary portal — zero third-party logos.
 */
export function PortalHeader() {
  const pathname = usePathname();

  if (pathname?.startsWith("/policy")) {
    return null;
  }

  return (
    <header className="w-full h-[58px] bg-[#155bb5] text-white shrink-0">
      <div className="w-full max-w-[1320px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Original minimalist VJ monogram */}
          <div
            className="w-9 h-9 rounded-[4px] bg-white flex items-center justify-center shrink-0"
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
            <span className="text-[16px] sm:text-[17px] font-bold tracking-[0.04em] text-white truncate">
              VARSHIT JOURNEY
            </span>
            <span className="text-[11px] font-normal text-white/85 truncate">
              Independent Private Itinerary Portal
            </span>
          </div>
        </div>

        <span className="hidden sm:inline-block text-[11px] text-white/85 whitespace-nowrap">
          Not affiliated with IRCTC, Indian Railways, or any insurer
        </span>
      </div>
    </header>
  );
}
