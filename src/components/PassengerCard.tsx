"use client";

import React from "react";
import {
  MapPin,
  Utensils,
  Briefcase,
  ShieldCheck,
  Crown,
  UserCheck,
} from "lucide-react";
import type { AuthorizedPassenger } from "@/data/journeys";

interface PassengerCardProps {
  passenger: AuthorizedPassenger;
  isHighlighted: boolean;
  onSelect: () => void;
}

const AVATAR_STYLES: Record<AuthorizedPassenger["accentTone"], string> = {
  navy: "bg-navy-900 text-white",
  steel: "bg-navy-700 text-white",
  slate: "bg-navy-600 text-white",
  brass: "bg-brass-600 text-white",
};

export function PassengerCard({
  passenger,
  isHighlighted,
  onSelect,
}: PassengerCardProps) {
  const isCoordinator = passenger.role === "Trip Coordinator";

  return (
    <article
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-pressed={isHighlighted}
      className={`print-break-avoid print-flat group text-left rounded-2xl bg-white border transition-all duration-200 cursor-pointer p-5 sm:p-6 flex flex-col justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-600 ${
        isHighlighted
          ? "border-brass-500 ring-2 ring-brass-400/35 shadow-md -translate-y-0.5"
          : "border-slate-border shadow-xs hover:border-navy-500/40 hover:shadow-md hover:-translate-y-0.5"
      }`}
    >
      {/* Top Row: Avatar, Name, Berth Chip */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`h-11 w-11 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm tracking-wide shadow-xs ${
                AVATAR_STYLES[passenger.accentTone]
              }`}
            >
              {passenger.initials}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-navy-900 truncate">
                {passenger.fullName}
              </h3>
              <div className="flex items-center flex-wrap gap-1.5 mt-1">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    isCoordinator
                      ? "bg-brass-100 text-brass-600"
                      : "bg-navy-100 text-navy-800"
                  }`}
                >
                  {isCoordinator ? (
                    <Crown className="w-3 h-3" />
                  ) : (
                    <UserCheck className="w-3 h-3" />
                  )}
                  {passenger.role}
                </span>
                <span className="text-xs text-slate-muted">
                  Age {passenger.age}
                </span>
              </div>
            </div>
          </div>

          {/* Berth reference box */}
          <div
            className={`shrink-0 rounded-xl border px-3 py-2 text-center transition-colors ${
              isHighlighted
                ? "bg-navy-900 text-white border-navy-900"
                : "bg-navy-50 text-navy-900 border-navy-100 group-hover:bg-navy-900 group-hover:text-white group-hover:border-navy-900"
            }`}
          >
            <p
              className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
                isHighlighted
                  ? "text-brass-400"
                  : "text-slate-muted group-hover:text-brass-400"
              }`}
            >
              Coach {passenger.coach}
            </p>
            <p className="font-mono text-lg font-bold leading-tight mt-0.5">
              {passenger.berthNumber}
            </p>
            <p
              className={`text-[10px] font-medium ${
                isHighlighted
                  ? "text-slate-300"
                  : "text-slate-muted group-hover:text-slate-300"
              }`}
            >
              {passenger.berthType}
            </p>
          </div>
        </div>

        {/* Metadata rows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-slate-border/70 text-xs">
          <div className="flex items-center gap-2 text-slate-ink">
            <MapPin className="w-3.5 h-3.5 text-navy-600 shrink-0" />
            <span>
              Boarding:{" "}
              <strong className="font-mono font-semibold text-navy-900">
                {passenger.boardingStationCode}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-ink">
            <Utensils className="w-3.5 h-3.5 text-navy-600 shrink-0" />
            <span className="truncate">{passenger.mealPreference}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-ink sm:col-span-2">
            <Briefcase className="w-3.5 h-3.5 text-navy-600 shrink-0" />
            <span>{passenger.baggageSummary}</span>
          </div>
        </div>

        {/* Note */}
        <p className="text-xs text-slate-muted bg-navy-50/70 rounded-xl px-3.5 py-2.5 border border-navy-100/80 leading-relaxed">
          {passenger.note}
        </p>
      </div>

      {/* Footer status */}
      <div className="flex items-center justify-between gap-2 pt-2 text-[11px] text-rail-green font-medium">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          {passenger.offlineContactStatus}
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          {isHighlighted ? "Selected" : "Private"}
        </span>
      </div>
    </article>
  );
}
