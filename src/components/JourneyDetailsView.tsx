"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  TrainFront,
  Users,
  Lock,
  MapPin,
  ShieldCheck,
  Compass,
  Info,
  Armchair,
} from "lucide-react";
import type { PrivateJourney } from "@/data/journeys";
import { JourneyActions } from "@/components/JourneyActions";
import { PassengerCard } from "@/components/PassengerCard";
import { CoachSchematic } from "@/components/CoachSchematic";
import { JourneyTimeline } from "@/components/JourneyTimeline";
import { TripChecklist } from "@/components/TripChecklist";

interface JourneyDetailsViewProps {
  journey: PrivateJourney;
}

export function JourneyDetailsView({ journey }: JourneyDetailsViewProps) {
  const [selectedPassengerId, setSelectedPassengerId] = useState<string | null>(
    null
  );

  const handleTogglePassenger = (id: string) => {
    setSelectedPassengerId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Deep Navy Itinerary Hero Header */}
      <section className="relative bg-navy-950 text-white overflow-hidden">
        <div
          className="absolute inset-0 rail-grid-bg opacity-70 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -top-24 right-[-100px] w-[380px] h-[380px] rounded-full bg-navy-600/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20 space-y-6">
          {/* Top navigation & explicit Private Itinerary label */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center flex-wrap gap-3">
              <Link
                href="/"
                className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Search
              </Link>
              <span className="hidden sm:inline text-white/20">|</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brass-500/20 border border-brass-400/35 text-[11px] font-semibold tracking-wide text-brass-100">
                <Lock className="w-3 h-3 text-brass-400" />
                Private Itinerary • Authorized Group of 4
              </span>
            </div>

            <div className="font-mono text-xs text-slate-300">
              Ref:{" "}
              <span className="text-white font-bold tracking-wider">
                {journey.referenceNumber}
              </span>
            </div>
          </div>

          {/* Title & Action Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-400">
                {journey.seasonTag}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {journey.tripTitle}
              </h1>
              <p className="text-sm text-slate-300">
                Last manually updated on {journey.lastUpdated} by{" "}
                {journey.configuredBy}.
              </p>
            </div>

            <JourneyActions journey={journey} />
          </div>

          {/* Route Summary Strip (Boarding → Destination) */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-md p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Origin */}
              <div className="md:col-span-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brass-400">
                  Boarding Station
                </p>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-white">
                    {journey.schedule.originCode}
                  </span>
                  <span className="text-base font-semibold text-slate-100">
                    {journey.schedule.originName}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 font-medium">
                  {journey.schedule.departureDay},{" "}
                  {journey.schedule.journeyDateDisplay} •{" "}
                  <span className="font-mono text-brass-100">
                    {journey.schedule.departureTime}
                  </span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {journey.schedule.originPlatformHint}
                </p>
              </div>

              {/* Center Rail Track Graphic */}
              <div className="md:col-span-4 flex flex-col items-center justify-center py-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono text-brass-400 mb-2.5">
                  <Clock className="w-3.5 h-3.5" />
                  {journey.schedule.duration}
                </div>
                <div className="relative w-full flex items-center">
                  <span className="w-3 h-3 rounded-full bg-brass-400 ring-4 ring-brass-400/20 shrink-0" />
                  <div className="h-[2px] flex-1 rail-track-line animate-draw-line mx-1.5" />
                  <TrainFront className="w-4 h-4 text-white shrink-0 mx-1 animate-pulse-soft" />
                  <div className="h-[2px] flex-1 rail-track-line animate-draw-line mx-1.5" />
                  <span className="w-3 h-3 rounded-full border-2 border-white bg-navy-950 shrink-0" />
                </div>
                <p className="font-mono text-[11px] text-slate-400 mt-2.5">
                  {journey.schedule.distanceKm.toLocaleString("en-IN")} km •
                  Overnight
                </p>
              </div>

              {/* Destination */}
              <div className="md:col-span-4 md:text-right space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brass-400">
                  Destination Station
                </p>
                <div className="flex items-baseline md:justify-end gap-2.5">
                  <span className="text-base font-semibold text-slate-100 md:order-1 order-2">
                    {journey.schedule.destinationName}
                  </span>
                  <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-white md:order-2 order-1">
                    {journey.schedule.destinationCode}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 font-medium">
                  {journey.schedule.arrivalDay},{" "}
                  {journey.schedule.arrivalDateDisplay} •{" "}
                  <span className="font-mono text-brass-100">
                    {journey.schedule.arrivalTime}
                  </span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {journey.schedule.destinationPlatformHint}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full -mt-8 pb-16 space-y-8 relative z-10">
        {/* Key Metadata Cards (Journey Date, Train, Coach, Authorized Count) */}
        <section
          aria-label="Itinerary summary cards"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="print-flat bg-white rounded-2xl border border-slate-border p-5 shadow-sm flex items-start gap-3.5 animate-fade-up">
            <span className="w-10 h-10 rounded-xl bg-navy-900 text-brass-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-muted">
                Journey Date
              </p>
              <p className="text-sm font-bold text-navy-900 mt-0.5">
                {journey.schedule.journeyDateDisplay}
              </p>
              <p className="text-xs text-slate-muted mt-0.5">
                {journey.schedule.departureDay} • {journey.schedule.departureTime}
              </p>
            </div>
          </div>

          <div className="print-flat bg-white rounded-2xl border border-slate-border p-5 shadow-sm flex items-start gap-3.5 animate-fade-up stagger-1">
            <span className="w-10 h-10 rounded-xl bg-navy-900 text-brass-400 flex items-center justify-center shrink-0">
              <TrainFront className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-muted">
                Train Record
              </p>
              <p className="text-sm font-bold text-navy-900 mt-0.5 truncate">
                {journey.train.name}
              </p>
              <p className="font-mono text-xs text-slate-muted mt-0.5">
                No. {journey.train.number} (Reference)
              </p>
            </div>
          </div>

          <div className="print-flat bg-white rounded-2xl border border-slate-border p-5 shadow-sm flex items-start gap-3.5 animate-fade-up stagger-2">
            <span className="w-10 h-10 rounded-xl bg-navy-900 text-brass-400 flex items-center justify-center shrink-0">
              <Armchair className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-muted">
                Coach &amp; Class
              </p>
              <p className="text-sm font-bold text-navy-900 mt-0.5">
                Coach {journey.train.coachCode} • {journey.train.travelClass}
              </p>
              <p className="text-xs text-slate-muted mt-0.5">
                {journey.train.berthRange}
              </p>
            </div>
          </div>

          <div className="print-flat bg-white rounded-2xl border border-slate-border p-5 shadow-sm flex items-start gap-3.5 animate-fade-up stagger-3">
            <span className="w-10 h-10 rounded-xl bg-navy-900 text-brass-400 flex items-center justify-center shrink-0">
              <Users className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-muted">
                Authorized Group
              </p>
              <p className="text-sm font-bold text-navy-900 mt-0.5">
                4 Group Members
              </p>
              <p className="text-xs text-rail-green font-medium mt-0.5">
                Private scope only
              </p>
            </div>
          </div>
        </section>

        {/* Explicit Private Itinerary Notice Bar */}
        <div className="rounded-xl border border-brass-400/40 bg-brass-100/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-brass-600 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs text-navy-900 leading-snug">
              <strong>Private Itinerary Disclosure:</strong> This page is a
              manually configured planning sheet showing only our four
              authorized group members. It is not an official ticket, not a PNR
              verification result, and is not connected to IRCTC or Indian
              Railways.
            </p>
          </div>
          <Link
            href="/privacy"
            className="no-print text-xs font-semibold text-navy-900 underline underline-offset-4 hover:text-brass-600 shrink-0 pl-6 sm:pl-0"
          >
            Learn more
          </Link>
        </div>

        {/* Authorized Passengers Grid (Strictly 4 members) */}
        <section aria-labelledby="passengers-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brass-600">
                Authorized Travelers Only
              </p>
              <h2
                id="passengers-heading"
                className="text-xl sm:text-2xl font-bold text-navy-900 mt-1"
              >
                Group Members (4)
              </h2>
            </div>
            <p className="text-xs text-slate-muted">
              No other passengers&apos; private details are stored or displayed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {journey.passengers.map((passenger) => (
              <PassengerCard
                key={passenger.id}
                passenger={passenger}
                isHighlighted={selectedPassengerId === passenger.id}
                onSelect={() => handleTogglePassenger(passenger.id)}
              />
            ))}
          </div>
        </section>

        {/* Coach Bay Reference Schematic */}
        <CoachSchematic
          coachCode={journey.train.coachCode}
          bayLabel={journey.train.bayLabel}
          travelClass={journey.train.travelClass}
          passengers={journey.passengers}
          selectedPassengerId={selectedPassengerId}
          onSelectPassenger={handleTogglePassenger}
        />

        {/* Two-column Main Workspace: Timeline + Meetup/Checklist Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <JourneyTimeline stops={journey.timeline} />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {/* Meetup & Coordinator Note Card */}
            <section
              aria-labelledby="meetup-heading"
              className="print-break-avoid print-flat rounded-2xl bg-navy-900 text-white p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex w-9 h-9 rounded-xl bg-white/10 text-brass-400 items-center justify-center">
                  <Compass className="w-4.5 h-4.5" />
                </span>
                <div>
                  <h2 id="meetup-heading" className="text-base font-bold">
                    Meetup &amp; Notes
                  </h2>
                  <p className="text-xs text-slate-300">
                    Departure &amp; arrival plan
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-400 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3" />
                    Pre-Boarding Meetup
                  </p>
                  <p className="text-white font-medium leading-snug">
                    {journey.meetup.location}
                  </p>
                  <p className="text-slate-300">{journey.meetup.time}</p>
                </div>

                <div className="space-y-1 pt-2 border-t border-white/10">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-400">
                    Arrival Exit Point
                  </p>
                  <p className="text-white font-medium leading-snug">
                    {journey.meetup.arrivalExitPoint}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3.5 text-slate-200 leading-relaxed flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-brass-400 shrink-0 mt-0.5" />
                  <span>{journey.meetup.coordinatorNote}</span>
                </div>
              </div>
            </section>

            {/* Interactive Departure Checklist */}
            <TripChecklist
              referenceNumber={journey.referenceNumber}
              items={journey.checklist}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
