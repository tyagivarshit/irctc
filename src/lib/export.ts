import type { PrivateJourney } from "@/data/journeys";

/**
 * Builds a clean plain-text summary of the private itinerary for offline saving.
 */
export function buildItineraryTextSummary(journey: PrivateJourney): string {
  const lines: string[] = [
    "================================================================",
    "GROUP JOURNEY — PRIVATE GROUP ITINERARY",
    "Notice: Manually configured record for four authorized members.",
    "Not affiliated with IRCTC or Indian Railways. Not an official ticket.",
    "================================================================",
    "",
    `Reference ID : ${journey.referenceNumber}`,
    `Trip Title   : ${journey.tripTitle}`,
    `Last Updated : ${journey.lastUpdated}`,
    "",
    "TRAIN & COACH REFERENCE",
    "----------------------------------------------------------------",
    `Train        : ${journey.train.number} — ${journey.train.name}`,
    `Class        : ${journey.train.travelClass} (${journey.train.classCode})`,
    `Coach / Bay  : Coach ${journey.train.coachCode}, ${journey.train.bayLabel}`,
    `Berths       : ${journey.train.berthRange}`,
    "",
    "SCHEDULE SUMMARY",
    "----------------------------------------------------------------",
    `Departure    : ${journey.schedule.originName} (${journey.schedule.originCode})`,
    `               ${journey.schedule.departureDay}, ${journey.schedule.journeyDateDisplay} at ${journey.schedule.departureTime}`,
    `Arrival      : ${journey.schedule.destinationName} (${journey.schedule.destinationCode})`,
    `               ${journey.schedule.arrivalDay}, ${journey.schedule.arrivalDateDisplay} at ${journey.schedule.arrivalTime}`,
    `Duration     : ${journey.schedule.duration} | Distance: ${journey.schedule.distanceKm.toLocaleString("en-IN")} km`,
    "",
    "AUTHORIZED GROUP MEMBERS (4)",
    "----------------------------------------------------------------",
  ];

  journey.passengers.forEach((p, idx) => {
    lines.push(
      `${idx + 1}. ${p.fullName} (${p.role}, Age ${p.age})`,
      `   Coach ${p.coach} • Berth ${p.berthNumber} (${p.berthType}) | Boarding: ${p.boardingStationCode}`,
      `   Meal: ${p.mealPreference} | Luggage: ${p.baggageSummary}`,
      `   Note: ${p.note}`,
      ""
    );
  });

  lines.push("GROUP MEETUP & NOTES");
  lines.push("----------------------------------------------------------------");
  lines.push(`Meetup Point : ${journey.meetup.location}`);
  lines.push(`Meetup Time  : ${journey.meetup.time}`);
  lines.push(`Arrival Exit : ${journey.meetup.arrivalExitPoint}`);
  lines.push(`Note         : ${journey.meetup.coordinatorNote}`);
  lines.push("");
  lines.push("TIMELINE HIGHLIGHTS");
  lines.push("----------------------------------------------------------------");

  journey.timeline.forEach((stop) => {
    const timePart =
      stop.arrivalTime && stop.departureTime
        ? `Arr ${stop.arrivalTime} / Dep ${stop.departureTime}`
        : stop.departureTime
          ? `Dep ${stop.departureTime}`
          : stop.arrivalTime
            ? `Arr ${stop.arrivalTime}`
            : "";
    lines.push(
      `[Day ${stop.day}] ${stop.stationName}${stop.stationCode ? ` (${stop.stationCode})` : ""} — ${timePart} (${stop.distanceKm} km)`
    );
  });

  lines.push("");
  lines.push("================================================================");
  lines.push("End of Private Group Itinerary");
  return lines.join("\n");
}

/**
 * Generates an RFC 5545 calendar invite (.ics) for the private group departure.
 */
export function buildItineraryCalendarIcs(journey: PrivateJourney): string {
  // Departure: 26 Dec 2026 16:55 IST (+05:30) = 11:25 UTC
  // Arrival:   27 Dec 2026 08:35 IST (+05:30) = 03:05 UTC
  const dtStart = "20261226T112500Z";
  const dtEnd = "20261227T030500Z";
  const description = [
    `Private Group Itinerary (${journey.referenceNumber})`,
    `Train Reference: ${journey.train.number} ${journey.train.name}`,
    `Coach ${journey.train.coachCode} • ${journey.train.berthRange}`,
    `Meetup: ${journey.meetup.location} at ${journey.meetup.time}`,
    "Manually configured record — not affiliated with IRCTC or Indian Railways.",
  ].join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Group Journey//Private Group Itinerary//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${journey.referenceNumber}@groupjourney.local`,
    `DTSTAMP:20261220T060000Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:Group Journey: ${journey.schedule.originCode} to ${journey.schedule.destinationCode} (${journey.referenceNumber})`,
    `LOCATION:${journey.schedule.originName} Railway Station (${journey.schedule.originCode})`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/**
 * Triggers a clean browser file download for text or calendar payloads.
 */
export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
