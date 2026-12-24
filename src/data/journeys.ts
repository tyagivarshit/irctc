export type StopCategory = "milestone" | "major" | "halt";

export interface AuthorizedPassenger {
  id: string;
  initials: string;
  fullName: string;
  role: "Trip Coordinator" | "Group Member";
  age: number;
  coach: string;
  berthNumber: number;
  berthType: "Lower" | "Upper";
  boardingStationCode: string;
  mealPreference: string;
  baggageSummary: string;
  note: string;
  offlineContactStatus: string;
  accentTone: "navy" | "slate" | "steel" | "brass";
}

export interface JourneyStop {
  id: string;
  title: string;
  stationName: string;
  stationCode?: string;
  day: 1 | 2;
  dateLabel: string;
  arrivalTime?: string;
  departureTime?: string;
  haltDuration?: string;
  distanceKm: number;
  platformHint?: string;
  category: StopCategory;
  groupNote: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  category: "Before Departure" | "At the Station" | "On Board";
}

export interface PrivateJourney {
  referenceNumber: string;
  itineraryLabel: string;
  tripTitle: string;
  seasonTag: string;
  lastUpdated: string;
  configuredBy: string;
  train: {
    number: string;
    name: string;
    travelClass: string;
    classCode: string;
    coachCode: string;
    bayLabel: string;
    berthRange: string;
  };
  schedule: {
    journeyDateIso: string;
    journeyDateDisplay: string;
    departureDay: string;
    departureTime: string;
    arrivalDateDisplay: string;
    arrivalDay: string;
    arrivalTime: string;
    duration: string;
    distanceKm: number;
    originName: string;
    originCode: string;
    originPlatformHint: string;
    destinationName: string;
    destinationCode: string;
    destinationPlatformHint: string;
  };
  meetup: {
    location: string;
    time: string;
    arrivalExitPoint: string;
    coordinatorNote: string;
  };
  passengers: [
    AuthorizedPassenger,
    AuthorizedPassenger,
    AuthorizedPassenger,
    AuthorizedPassenger,
  ];
  timeline: JourneyStop[];
  checklist: ChecklistItem[];
}

/**
 * Manually configured, authorized private itinerary dataset.
 * No live database, IRCTC, or Indian Railways connectivity is used.
 */
const AUTHORIZED_JOURNEYS: PrivateJourney[] = [
  {
    referenceNumber: "GJ-2026-408",
    itineraryLabel: "Private Group Itinerary • Four Authorized Members",
    tripTitle: "Winter Coast Escape",
    seasonTag: "December 2026 Group Trip",
    lastUpdated: "20 Dec 2026",
    configuredBy: "Trip Coordinator (Manual Entry)",
    train: {
      number: "12952",
      name: "Mumbai Tejas Rajdhani Express",
      travelClass: "AC 2-Tier",
      classCode: "2A",
      coachCode: "A2",
      bayLabel: "Bay 4 (Inner Cabin)",
      berthRange: "Berths 19, 20, 21 & 22",
    },
    schedule: {
      journeyDateIso: "2026-12-26",
      journeyDateDisplay: "26 Dec 2026",
      departureDay: "Saturday",
      departureTime: "16:55 IST",
      arrivalDateDisplay: "27 Dec 2026",
      arrivalDay: "Sunday",
      arrivalTime: "08:35 IST",
      duration: "15h 40m",
      distanceKm: 1384,
      originName: "New Delhi",
      originCode: "NDLS",
      originPlatformHint: "Platform 3 (planned — verify on board)",
      destinationName: "Mumbai Central",
      destinationCode: "MMCT",
      destinationPlatformHint: "Platform 1 (planned — verify on board)",
    },
    meetup: {
      location: "New Delhi (NDLS) — Ajmeri Gate Side, Main Concourse",
      time: "15:55 IST (60 mins prior to departure)",
      arrivalExitPoint: "Mumbai Central (MMCT) — East Exit Taxi Stand, Gate 1",
      coordinatorNote:
        "Please carry an original government photo ID for boarding as required by rail travel rules. Keep digital copies offline in case of weak mobile reception along the Kota–Ratlam stretch.",
    },
    passengers: [
      {
        id: "member-1",
        initials: "AM",
        fullName: "Aarav Mehta",
        role: "Trip Coordinator",
        age: 29,
        coach: "A2",
        berthNumber: 19,
        berthType: "Lower",
        boardingStationCode: "NDLS",
        mealPreference: "Vegetarian",
        baggageSummary: "1 Cabin bag, 1 Duffel",
        note: "Holding printed copy of the private itinerary & hotel check-in details.",
        offlineContactStatus: "Emergency contact recorded offline",
        accentTone: "navy",
      },
      {
        id: "member-2",
        initials: "PN",
        fullName: "Priya Nair",
        role: "Group Member",
        age: 27,
        coach: "A2",
        berthNumber: 20,
        berthType: "Upper",
        boardingStationCode: "NDLS",
        mealPreference: "Vegetarian",
        baggageSummary: "1 Compact suitcase, 1 Tote",
        note: "Shared snack pouch & reusable water flasks packed for the cabin.",
        offlineContactStatus: "Emergency contact recorded offline",
        accentTone: "steel",
      },
      {
        id: "member-3",
        initials: "RD",
        fullName: "Rohan Deshmukh",
        role: "Group Member",
        age: 30,
        coach: "A2",
        berthNumber: 21,
        berthType: "Lower",
        boardingStationCode: "NDLS",
        mealPreference: "Non-Vegetarian",
        baggageSummary: "1 Backpack, 1 Carry-on",
        note: "Carrying shared power bank, universal charger & light travel games.",
        offlineContactStatus: "Emergency contact recorded offline",
        accentTone: "slate",
      },
      {
        id: "member-4",
        initials: "AS",
        fullName: "Ananya Sharma",
        role: "Group Member",
        age: 28,
        coach: "A2",
        berthNumber: 22,
        berthType: "Upper",
        boardingStationCode: "NDLS",
        mealPreference: "Vegetarian (No Onion/Garlic)",
        baggageSummary: "1 Cabin bag, 1 Daypack",
        note: "Coordinating Mumbai station cab pickup after arrival at Gate 1.",
        offlineContactStatus: "Emergency contact recorded offline",
        accentTone: "brass",
      },
    ],
    timeline: [
      {
        id: "stop-meetup",
        title: "Group Meetup & Check-In",
        stationName: "New Delhi — Ajmeri Gate Concourse",
        stationCode: "NDLS",
        day: 1,
        dateLabel: "Sat, 26 Dec",
        arrivalTime: "15:55",
        distanceKm: 0,
        platformHint: "Near Lounge Entrance",
        category: "milestone",
        groupNote:
          "All four members meet to confirm coach position and walk together to the platform.",
      },
      {
        id: "stop-ndls",
        title: "Scheduled Departure",
        stationName: "New Delhi",
        stationCode: "NDLS",
        day: 1,
        dateLabel: "Sat, 26 Dec",
        departureTime: "16:55",
        distanceKm: 0,
        platformHint: "Planned PF 3",
        category: "major",
        groupNote:
          "Board Coach A2, Bay 4 (Berths 19–22). Stow larger luggage securely under lower berths 19 and 21.",
      },
      {
        id: "stop-evening-tea",
        title: "Evening Tea & Settling In",
        stationName: "En Route — Mathura–Bharatpur Corridor",
        day: 1,
        dateLabel: "Sat, 26 Dec",
        arrivalTime: "18:15",
        distanceKm: 175,
        category: "milestone",
        groupNote:
          "Good time to distribute light snacks, confirm blankets/linens, and review Mumbai arrival plan.",
      },
      {
        id: "stop-kota",
        title: "Evening Halt",
        stationName: "Kota Junction",
        stationCode: "KOTA",
        day: 1,
        dateLabel: "Sat, 26 Dec",
        arrivalTime: "21:30",
        departureTime: "21:40",
        haltDuration: "10 min",
        distanceKm: 465,
        category: "major",
        groupNote:
          "Longest evening halt. Stay close to Coach A2 doors if stepping onto the platform to stretch.",
      },
      {
        id: "stop-nad",
        title: "Late Evening Halt",
        stationName: "Nagda Junction",
        stationCode: "NAD",
        day: 1,
        dateLabel: "Sat, 26 Dec",
        arrivalTime: "23:43",
        departureTime: "23:45",
        haltDuration: "2 min",
        distanceKm: 690,
        category: "halt",
        groupNote:
          "Brief operational stop — recommended to remain seated inside the cabin.",
      },
      {
        id: "stop-rtm",
        title: "Midnight Halt",
        stationName: "Ratlam Junction",
        stationCode: "RTM",
        day: 2,
        dateLabel: "Sun, 27 Dec",
        arrivalTime: "00:22",
        departureTime: "00:25",
        haltDuration: "3 min",
        distanceKm: 731,
        category: "halt",
        groupNote:
          "Overnight quiet hours. Keep valuables tucked securely near upper/inner pillows.",
      },
      {
        id: "stop-brc",
        title: "Early Morning Halt",
        stationName: "Vadodara Junction",
        stationCode: "BRC",
        day: 2,
        dateLabel: "Sun, 27 Dec",
        arrivalTime: "03:44",
        departureTime: "03:54",
        haltDuration: "10 min",
        distanceKm: 992,
        category: "major",
        groupNote:
          "Major junction halt before dawn. Keep jackets handy as platform air can feel cool in late December.",
      },
      {
        id: "stop-st",
        title: "Sunrise Halt",
        stationName: "Surat",
        stationCode: "ST",
        day: 2,
        dateLabel: "Sun, 27 Dec",
        arrivalTime: "05:27",
        departureTime: "05:32",
        haltDuration: "5 min",
        distanceKm: 1121,
        category: "halt",
        groupNote:
          "Optional early wake-up for sunrise coffee as the route enters coastal Gujarat.",
      },
      {
        id: "stop-bvi",
        title: "Suburban Arrival Prep",
        stationName: "Borivali",
        stationCode: "BVI",
        day: 2,
        dateLabel: "Sun, 27 Dec",
        arrivalTime: "07:53",
        departureTime: "07:55",
        haltDuration: "2 min",
        distanceKm: 1354,
        category: "halt",
        groupNote:
          "Gather chargers, fold cabin bags, and double-check all berth pouches before final descent into Mumbai.",
      },
      {
        id: "stop-mmct",
        title: "Final Destination",
        stationName: "Mumbai Central",
        stationCode: "MMCT",
        day: 2,
        dateLabel: "Sun, 27 Dec",
        arrivalTime: "08:35",
        distanceKm: 1384,
        platformHint: "Planned PF 1",
        category: "major",
        groupNote:
          "Regroup on the platform near Coach A2 before walking together to East Exit, Gate 1.",
      },
    ],
    checklist: [
      {
        id: "chk-id",
        label: "Carry original government photo ID (required for rail travel)",
        category: "Before Departure",
      },
      {
        id: "chk-offline",
        label: "Save a printed or offline copy of this private itinerary",
        category: "Before Departure",
      },
      {
        id: "chk-charger",
        label: "Pack phone charger, power bank, and earpieces in daypack",
        category: "Before Departure",
      },
      {
        id: "chk-meetup",
        label: "Arrive at NDLS Ajmeri Gate entrance by 15:55 IST",
        category: "At the Station",
      },
      {
        id: "chk-board",
        label: "Confirm planned platform number on the station display board",
        category: "At the Station",
      },
      {
        id: "chk-bags",
        label: "Secure cabin bags under Berths 19 & 21 after boarding",
        category: "On Board",
      },
      {
        id: "chk-alarm",
        label: "Set a 07:30 IST alarm to pack up before Borivali",
        category: "On Board",
      },
    ],
  },
];

export const SAMPLE_REFERENCE_CODE = "GJ-2026-408";

/**
 * Normalizes a user-entered reference string for comparison.
 */
export function normalizeReference(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

/**
 * Looks up a manually configured private journey by its reference number.
 * Returns null if no authorized group record matches.
 */
export function findJourneyByReference(rawReference: string): PrivateJourney | null {
  const normalized = normalizeReference(rawReference);
  if (!normalized) return null;
  return (
    AUTHORIZED_JOURNEYS.find(
      (journey) => normalizeReference(journey.referenceNumber) === normalized
    ) ?? null
  );
}

/**
 * Basic format validation for UI hints (does NOT expose valid codes).
 */
export function isReferenceFormatValid(raw: string): boolean {
  const normalized = normalizeReference(raw);
  return /^[A-Z]{2}-\d{4}-\d{3,4}$/.test(normalized);
}
