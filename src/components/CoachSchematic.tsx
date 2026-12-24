"use client";

import React from "react";
import { LayoutGrid, Lock, Info } from "lucide-react";
import type { AuthorizedPassenger } from "@/data/journeys";

interface CoachSchematicProps {
  coachCode: string;
  bayLabel: string;
  travelClass: string;
  passengers: AuthorizedPassenger[];
  selectedPassengerId: string | null;
  onSelectPassenger: (id: string) => void;
}

export function CoachSchematic({
  coachCode,
  bayLabel,
  travelClass,
  passengers,
  selectedPassengerId,
  onSelectPassenger,
}: CoachSchematicProps) {
  const byBerth = new Map(passengers.map((p) => [p.berthNumber, p]));
  const selectedPassenger = passengers.find((p) => p.id === selectedPassengerId);

  const renderBerthSlot = (berthNumber: number, berthLabel: string) => {
    const member = byBerth.get(berthNumber);
    if (!member) return null;
    const active = selectedPassengerId === member.id;

    return (
      <button
        type="button"
        onClick={() => onSelectPassenger(member.id)}
        className={`w-full rounded-xl p-3 border text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-400 ${
          active
            ? "bg-brass-500 text-navy-950 border-brass-400 shadow-md scale-[1.02]"
            : "bg-navy-900 text-white border-navy-800 hover:bg-navy-800"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono text-sm font-bold ${
              active ? "text-navy-950" : "text-brass-400"
            }`}
          >
            #{berthNumber}
          </span>
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
              active
                ? "bg-navy-950/15 text-navy-950"
                : "bg-white/10 text-slate-300"
            }`}
          >
            {berthLabel}
          </span>
        </div>
        <p
          className={`text-xs font-semibold mt-1.5 truncate ${
            active ? "text-navy-950" : "text-white"
          }`}
        >
          {member.fullName.split(" ")[0]}
        </p>
        <p
          className={`text-[10px] mt-0.5 ${
            active ? "text-navy-900/80" : "text-slate-400"
          }`}
        >
          {member.initials} • Group
        </p>
      </button>
    );
  };

  return (
    <section
      aria-labelledby="coach-layout-heading"
      className="print-break-avoid print-flat bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex w-9 h-9 rounded-xl bg-navy-100 text-navy-900 items-center justify-center">
            <LayoutGrid className="w-4.5 h-4.5" />
          </span>
          <div>
            <h2
              id="coach-layout-heading"
              className="text-base font-bold text-navy-900"
            >
              Coach {coachCode} — {bayLabel}
            </h2>
            <p className="text-xs text-slate-muted">
              {travelClass} • Illustrative reference for our 4 group berths
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-3 text-[11px] text-slate-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-navy-900 inline-block" />
            Our Group (4)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 border border-dashed border-slate-400 inline-block" />
            Not in group
          </span>
        </div>
      </div>

      {/* Bay diagram frame */}
      <div className="rounded-2xl bg-navy-50/70 border border-navy-100 p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Inner bay of 4 (our group only) */}
          <div className="md:col-span-8 rounded-xl border border-navy-200/70 bg-white p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-muted px-0.5">
              <span>Window Side</span>
              <span className="text-brass-600">Inner Cabin — Group Bay</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2.5">
                {renderBerthSlot(19, "LB")}
                {renderBerthSlot(20, "UB")}
              </div>
              <div className="space-y-2.5">
                {renderBerthSlot(21, "LB")}
                {renderBerthSlot(22, "UB")}
              </div>
            </div>
          </div>

          {/* Aisle separator */}
          <div className="hidden md:flex md:col-span-1 flex-col items-center justify-center">
            <div className="h-full w-px border-l-2 border-dashed border-slate-300 relative flex items-center justify-center">
              <span className="bg-navy-50 px-1 py-2 text-[9px] font-mono uppercase tracking-widest text-slate-400 -rotate-90 whitespace-nowrap">
                Aisle
              </span>
            </div>
          </div>

          {/* Side berths (not in group — zero private info) */}
          <div className="md:col-span-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              <span>Side</span>
              <Lock className="w-3 h-3" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
              <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 px-3 py-3 text-center">
                <p className="font-mono text-xs font-semibold text-slate-400">
                  #23 SL
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Not in group</p>
              </div>
              <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 px-3 py-3 text-center">
                <p className="font-mono text-xs font-semibold text-slate-400">
                  #24 SU
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Not in group</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected helper / disclaimer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-muted">
        <p className="flex items-start sm:items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-brass-600 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            {selectedPassenger ? (
              <>
                Highlighted:{" "}
                <strong className="text-navy-900">
                  {selectedPassenger.fullName}
                </strong>{" "}
                — Coach {selectedPassenger.coach}, Berth{" "}
                {selectedPassenger.berthNumber} ({selectedPassenger.berthType}).
              </>
            ) : (
              "Tap any group berth or member card to highlight matching details."
            )}
          </span>
        </p>
        <span className="text-[11px] text-slate-400 shrink-0">
          Not an official railway seat map
        </span>
      </div>
    </section>
  );
}
