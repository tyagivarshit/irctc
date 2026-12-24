"use client";

import React, { useState } from "react";
import { Clock, MapPin, Flag, Coffee, TrainFront } from "lucide-react";
import type { JourneyStop, StopCategory } from "@/data/journeys";

interface JourneyTimelineProps {
  stops: JourneyStop[];
}

type FilterMode = "all" | "major" | "milestone";

const FILTERS: { id: FilterMode; label: string }[] = [
  { id: "all", label: "All Stops" },
  { id: "major", label: "Major Halts" },
  { id: "milestone", label: "Group Milestones" },
];

export function JourneyTimeline({ stops }: JourneyTimelineProps) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const filteredStops = stops.filter((stop) => {
    if (filter === "all") return true;
    return stop.category === filter;
  });

  const getMarkerIcon = (category: StopCategory, isLast: boolean) => {
    if (isLast) return <Flag className="w-3.5 h-3.5" />;
    if (category === "milestone") return <Coffee className="w-3.5 h-3.5" />;
    if (category === "major") return <TrainFront className="w-3.5 h-3.5" />;
    return <MapPin className="w-3 h-3" />;
  };

  return (
    <section
      aria-labelledby="timeline-heading"
      className="print-flat bg-white rounded-2xl border border-slate-border p-5 sm:p-7 shadow-xs space-y-6"
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-border/80">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brass-600">
            Scheduled Route Plan
          </p>
          <h2
            id="timeline-heading"
            className="text-xl font-bold text-navy-900 mt-1"
          >
            Journey Timeline
          </h2>
        </div>

        <div
          className="no-print inline-flex items-center p-1 rounded-xl bg-navy-50 border border-navy-100 self-start"
          role="tablist"
          aria-label="Filter journey timeline"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-slate-muted hover:text-navy-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Timeline List */}
      <div className="relative pl-1 sm:pl-2">
        {filteredStops.map((stop, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === filteredStops.length - 1;
          const prevDay = idx > 0 ? filteredStops[idx - 1].day : null;
          const showDayBadge = prevDay !== stop.day;

          const timeLabel =
            stop.arrivalTime && stop.departureTime
              ? `${stop.arrivalTime} – ${stop.departureTime}`
              : stop.departureTime
                ? `Dep ${stop.departureTime}`
                : stop.arrivalTime
                  ? `${stop.category === "milestone" ? "Around" : "Arr"} ${stop.arrivalTime}`
                  : "";

          const isMajor = stop.category === "major";

          return (
            <React.Fragment key={stop.id}>
              {showDayBadge && (
                <div
                  className={`${
                    isFirst ? "mb-4" : "mt-2 mb-4"
                  } inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-900 text-white text-[11px] font-semibold tracking-wide`}
                >
                  <span>Day {stop.day}</span>
                  <span className="text-brass-400">•</span>
                  <span className="text-slate-200 font-normal">
                    {stop.dateLabel}
                  </span>
                </div>
              )}

              <div className="relative flex gap-4 sm:gap-5 pb-6 last:pb-1 print-break-avoid">
                {/* Rail Track Stem */}
                {!isLast && (
                  <div
                    className="absolute left-[15px] top-8 bottom-0 w-[2px] bg-gradient-to-b from-navy-200 to-navy-100"
                    aria-hidden="true"
                  />
                )}

                {/* Marker node */}
                <div
                  className={`relative z-10 shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                    isMajor || stop.id === "stop-mmct"
                      ? "bg-navy-900 border-brass-400 text-brass-400 shadow-xs"
                      : stop.category === "milestone"
                        ? "bg-brass-100 border-brass-500 text-brass-600"
                        : "bg-white border-navy-200 text-navy-600"
                  }`}
                >
                  {getMarkerIcon(stop.category, stop.id === "stop-mmct")}
                </div>

                {/* Content card */}
                <div
                  className={`flex-1 min-w-0 rounded-xl border p-4 transition-colors ${
                    isMajor
                      ? "bg-navy-50/75 border-navy-200/80"
                      : "bg-white border-slate-border/90 hover:border-navy-200"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="text-sm sm:text-[15px] font-bold text-navy-900">
                          {stop.stationName}
                        </h3>
                        {stop.stationCode && (
                          <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-navy-900 text-white">
                            {stop.stationCode}
                          </span>
                        )}
                        {stop.platformHint && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brass-100 text-brass-600">
                            {stop.platformHint}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-muted">
                        {stop.title}
                      </p>
                    </div>

                    <div className="flex sm:flex-col sm:items-end items-center flex-wrap gap-2 sm:gap-1 shrink-0">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-navy-900">
                        <Clock className="w-3.5 h-3.5 text-brass-600" />
                        {timeLabel}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-slate-muted">
                        {stop.haltDuration && (
                          <span className="px-1.5 py-0.5 rounded bg-navy-100 text-navy-800 font-medium">
                            {stop.haltDuration} halt
                          </span>
                        )}
                        <span className="font-mono">
                          {stop.distanceKm.toLocaleString("en-IN")} km
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-ink/85 leading-relaxed pt-2.5 border-t border-slate-border/60">
                    {stop.groupNote}
                  </p>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-border/70">
        Timings and platform hints are manually recorded planning references.
        Always confirm live departure boards directly at the station.
      </p>
    </section>
  );
}
