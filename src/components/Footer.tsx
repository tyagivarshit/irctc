import React from "react";
import Link from "next/link";
import { ShieldCheck, Info } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export function Footer() {
  return (
    <footer className="no-print bg-navy-950 text-slate-300 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          {/* Brand & honest disclosure */}
          <div className="md:col-span-6 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark variant="dark" className="h-9 w-9" />
              <div>
                <p className="text-base font-bold text-white leading-none">
                  Group Journey
                </p>
                <p className="text-[11px] uppercase tracking-[0.15em] text-brass-400 mt-1">
                  Private Group Travel Portal
                </p>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              A quiet, private itinerary hub created solely to organize travel
              plans for four authorized group members. All trip details shown on
              this site are manually configured offline by the trip coordinator.
            </p>
            <div className="inline-flex items-start gap-2.5 p-3 rounded-lg bg-white/[0.04] border border-white/10 max-w-md">
              <ShieldCheck className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-white font-semibold">
                  Independent Notice:
                </strong>{" "}
                Group Journey does not connect to IRCTC or Indian Railways
                databases, does not issue tickets, and does not perform PNR
                verification.
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Portal Pages
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Home &amp; Search
                </Link>
              </li>
              <li>
                <Link
                  href="/journey"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Reference Lookup
                </Link>
              </li>
              <li>
                <Link
                  href="/info"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Travel Guide &amp; FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Privacy &amp; Data Notice
                </Link>
              </li>
            </ul>
          </div>

          {/* Traveler reminder */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Travel Reminder
            </h3>
            <div className="space-y-2.5 text-xs text-slate-400 leading-relaxed">
              <p className="flex items-start gap-2">
                <Info className="w-3.5 h-3.5 text-brass-400 shrink-0 mt-0.5" />
                Always verify platform numbers and train timings directly on
                station display boards on the day of departure.
              </p>
              <p>
                For official booking receipts or live railway status, please use
                your own authorized booking channel directly.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Group Journey — Private Itinerary
            Information Portal.
          </p>
          <p className="font-mono text-[11px] tracking-wider text-slate-400">
            PRIVATE RECORD • 4 AUTHORIZED MEMBERS
          </p>
        </div>
      </div>
    </footer>
  );
}
