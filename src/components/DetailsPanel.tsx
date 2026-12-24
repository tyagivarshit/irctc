"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import type { VerifiedCertificateRecord } from "@/lib/server-records";
import detailsBg from "@/app/details-bg.jpg";

interface DetailsPanelProps {
  record: VerifiedCertificateRecord;
}

export function DetailsPanel({ record }: DetailsPanelProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const handleExit = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div
      className="w-full flex-1 px-3 sm:px-6 lg:px-10 pt-5 pb-6 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${detailsBg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <section
        className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
        aria-labelledby="details-panel-title"
      >
        {/* Blue Title Bar with Right Exit Icon */}
        <div className="relative min-h-[68px] py-3 bg-[#155bb5] flex items-center justify-center px-16 text-center">
          <h1
            id="details-panel-title"
            className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
          >
            Certificate details - Private Group Itinerary
          </h1>

          <button
            type="button"
            onClick={handleExit}
            disabled={signingOut}
            aria-label="Sign out and return to lookup"
            title="Sign out"
            className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 w-[40px] h-[40px] rounded-[4px] bg-[#dc3545] hover:bg-[#c82333] text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-75"
          >
            <LogOut className="w-5 h-5" strokeWidth={2.2} />
          </button>
        </div>

        {/* Main Content Body */}
        <div className="bg-white">
          {/* Horizontal Summary Information Row */}
          <div className="px-5 sm:px-8 lg:px-14 pt-5 pb-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-center text-[15.5px] sm:text-[16px]">
              <div className="flex items-center md:justify-start gap-3">
                <span className="font-bold text-[#111827] whitespace-nowrap">
                  PNR No.:
                </span>
                <span className="text-[#1f2937] font-normal whitespace-nowrap">
                  {record.pnrNumber}
                </span>
              </div>

              <div className="flex items-center md:justify-center gap-3">
                <span className="font-bold text-[#111827] whitespace-nowrap">
                  Travel Start Date:
                </span>
                <span className="text-[#1f2937] font-normal whitespace-nowrap">
                  {record.travelStartDate}
                </span>
              </div>

              <div className="flex items-center md:justify-end gap-3">
                <span className="font-bold text-[#111827] whitespace-nowrap">
                  Travel End Date:
                </span>
                <span className="text-[#1f2937] font-normal whitespace-nowrap">
                  {record.travelEndDate}
                </span>
              </div>
            </div>

            {/* Terms and Conditions aligned right */}
            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="text-[15px] text-[#2a5a8a] hover:underline cursor-pointer bg-transparent border-0 p-0"
              >
                Terms and Conditions
              </button>
            </div>
          </div>

          {/* Member Details Heading */}
          <div className="px-5 sm:px-6 pt-1 pb-2.5">
            <h2 className="text-[16px] font-bold text-[#111827]">
              Member Details
            </h2>
          </div>

          {/* Full-Width Structured Passenger Table (Desktop / Tablet) */}
          <div className="hidden sm:block px-5 pb-3">
            <table className="w-full border-collapse text-[15.5px] text-[#1f2937]">
              <caption className="sr-only">
                Authorized group member certificate details
              </caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Serial Number</th>
                  <th scope="col">Member Name</th>
                  <th scope="col">Certificate Number</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {record.members.map((member) => (
                  <tr
                    key={member.certificateNo}
                    className="h-[68px] border-t border-b border-[#eceff3] bg-white"
                  >
                    <td className="w-[12%] text-center px-3 font-normal text-[#1f2937]">
                      {member.serial}
                    </td>
                    <td className="w-[32%] text-center px-3 font-normal text-[#1f2937]">
                      Name: {member.fullName}
                    </td>
                    <td className="w-[36%] text-center px-3 font-normal text-[#1f2937]">
                      Certificate No.: {member.certificateNo}
                    </td>
                    <td className="w-[20%] text-center px-3 font-normal text-[#1f2937]">
                      {member.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Stacked Member Rows (Mobile) */}
          <div className="sm:hidden px-4 pb-2 divide-y divide-[#eceff3] border-t border-b border-[#eceff3]">
            {record.members.map((member) => (
              <div
                key={member.certificateNo}
                className="py-3.5 text-[14.5px] text-[#1f2937] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#111827]">
                    {member.serial}. {member.fullName}
                  </span>
                  <span className="text-[13.5px] text-[#1f2937]">
                    {member.status}
                  </span>
                </div>
                <div className="text-[13.5px] text-[#374151]">
                  Certificate No.: {member.certificateNo}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Footer with Back Button */}
        <div className="bg-white pt-3 pb-4 px-5 flex justify-center">
          <button
            type="button"
            onClick={handleExit}
            disabled={signingOut}
            className="w-[192px] h-[42px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium cursor-pointer transition-colors disabled:opacity-75"
          >
            Back
          </button>
        </div>

        {/* Independent Attribution Line */}
        <footer className="bg-white px-5 pt-0.5 pb-3 text-[13.5px] text-[#1f2937]">
          Independent demo — Independently operated by VARSHIT JOURNEY. Private
          record portal only; not affiliated with IRCTC, Indian Railways, or any
          insurance company. These manually entered statuses are not externally
          verified insurance or railway certificates.
        </footer>
      </section>

      {/* Terms and Conditions Modal */}
      {termsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
        >
          <div className="w-full max-w-[540px] bg-white border border-[#d0d7de] rounded-[5px] shadow-lg overflow-hidden">
            <div className="h-[52px] bg-[#155bb5] px-5 flex items-center justify-between text-white">
              <h3 id="terms-modal-title" className="text-[16px] font-bold">
                Terms and Conditions
              </h3>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                aria-label="Close terms and conditions"
                className="p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-[14px] leading-relaxed text-[#1f2937]">
              <p>
                <strong>Independent Demo Service:</strong> VARSHIT JOURNEY is an
                independently operated private demo group itinerary portal. It
                is not affiliated with, endorsed by, or connected to IRCTC,
                Indian Railways, or any insurance company.
              </p>
              <p>
                <strong>Manually Maintained Records:</strong> Reference numbers,
                travel dates, and member entries displayed here are manually
                configured solely for authorized group coordination. They do not
                represent official railway tickets, live PNR status, or
                insurance policies.
              </p>
              <p>
                <strong>Privacy &amp; Verification:</strong> Access to member
                details is gated server-side by PNR/reference number, registered
                mobile number, and session verification code. Clicking Back or
                the exit button ends your active session.
              </p>
            </div>
            <div className="border-t border-[#e5e7eb] px-5 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className="h-[36px] px-5 rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[14px] font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
