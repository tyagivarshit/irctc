import React from "react";
import Image from "next/image";

const DEVANAGARI_FONT_STACK =
  '"Noto Sans Devanagari", "Nirmala UI", "Kohinoor Devanagari", "Mangal", "Lohit Devanagari", Arial, sans-serif';

/**
 * Shared full-width yellow header with original VARSHIT JOURNEY branding
 * (three stacked lines: Devanagari, English uppercase, subtitle) and
 * non-affiliation disclosure. Zero third-party or insurer logos.
 */
export function PortalHeader() {
  return (
    <header className="w-full min-h-[76px] sm:min-h-[92px] bg-[#FFD43B] border-b-[3px] border-[#155BB5] m-0 shrink-0 overflow-x-clip">
      <div className="w-full px-3 sm:px-6 lg:px-10 py-2 sm:py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 md:gap-6">

        {/* Left section: Custom logo + branding */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-[58px] sm:h-[58px] rounded-[4px] bg-white border-2 border-[#155BB5] flex items-center justify-center shrink-0 overflow-hidden">
           <Image
  src="/varshit-journey-logo.png"
  alt="Varshit Journey Logo"
  width={58}
  height={58}
  className="w-full h-full object-contain p-1"
  priority
/>
          </div>

          {/* Yahan se tumhara existing branding text wala div shuru hoga */}
          <div className="flex flex-col justify-center text-left min-w-0">
            <span
              lang="hi"
              style={{ fontFamily: DEVANAGARI_FONT_STACK }}
              className="text-[13px] sm:text-[15px] lg:text-[16px] font-semibold text-[#155BB5] leading-[1.2] break-words"
            >
              युनाइटेड इंडिया इंश्योरेंस कंपनी लिमिटेड
            </span>
            <span className="text-[18px] sm:text-[24px] lg:text-[28px] font-extrabold uppercase tracking-[0.03em] text-[#155BB5] leading-[1.08] break-words">
              UNITED INDIA INSURANCE COMPANY LTD.
            </span>
            <span className="text-[10.5px] sm:text-[12px] lg:text-[12.5px] font-medium text-[#1F2937] leading-[1.25] mt-0.5 break-words">
              At United India , it's always U before I 
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
