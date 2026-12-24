import React from "react";
import Link from "next/link";
import detailsBg from "@/app/details-bg.jpg";
import { YellowPortalHeader } from "@/components/YellowPortalHeader";

export function PolicyPanel() {
  return (
    <div className="min-h-screen w-full flex flex-col">
      <YellowPortalHeader />

      {/* Full-Viewport Background Image Area */}
      <div
        className="w-full flex-1 flex flex-col justify-center px-3 sm:px-6 lg:px-10 py-6 sm:py-10 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${detailsBg.src})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Main Centered White Panel */}
        <section
          className="w-full max-w-[1160px] mx-auto bg-white border border-[#155bb5] rounded-[8px] shadow-[0_2px_10px_rgba(0,0,0,0.12)] overflow-hidden"
          aria-labelledby="policy-panel-title"
        >
          {/* Blue Title Bar */}
          <div className="min-h-[68px] py-3 px-5 bg-[#155bb5] flex items-center justify-center text-center">
            <h1
              id="policy-panel-title"
              className="text-[19px] sm:text-[22px] font-bold text-white tracking-[0.01em] leading-snug"
            >
              Railways / IRCTC PA Policy
            </h1>
          </div>

          {/* Content Section */}
          <div className="bg-white px-5 sm:px-10 py-10 sm:py-14 flex flex-col items-center text-center">
            <h2 className="text-[17.5px] sm:text-[21px] font-semibold text-[#111827] leading-snug max-w-[780px]">
              Click below to view your group travel certificate or manage your
              itinerary
            </h2>

            <div className="mt-8 sm:mt-10 w-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              <Link
                href="/"
                className="w-full sm:w-[240px] h-[50px] rounded-[5px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[16px] font-semibold flex items-center justify-center transition-colors"
              >
                View Certificate
              </Link>

              <Link
                href="/policy/update-nominee"
                className="w-full sm:w-[240px] h-[50px] rounded-[5px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[16px] font-semibold flex items-center justify-center transition-colors"
              >
                Update Nominee
              </Link>
            </div>
          </div>

          {/* Light-Grey Bottom Section with Centered Home Button */}
          <div className="bg-[#eef0f3] border-t border-[#d8dde4] py-4 px-5 flex flex-col items-center gap-2.5">
            <Link
              href="/"
              className="w-[192px] h-[42px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium flex items-center justify-center transition-colors"
            >
              Home
            </Link>
            <p className="text-[12px] text-[#4b5563] text-center">
              Independent demo — Independently operated by VARSHIT JOURNEY.
              Private itinerary portal only. Not affiliated with IRCTC, Indian
              Railways, or any insurance company.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
