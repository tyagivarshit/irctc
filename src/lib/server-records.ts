import { timingSafeCredentialEqual } from "@/lib/auth";

export interface CertificateMemberRow {
  serial: number;
  fullName: string;
  certificateNo: string;
  status: "Active";
}

export interface VerifiedCertificateRecord {
  pnrNumber: string;
  travelStartDate: string;
  travelEndDate: string;
  members: CertificateMemberRow[];
}

const DEFAULT_AUTHORIZED_MOBILE = "9891694594";

/**
 * Server-only, manually entered private itinerary records.
 * Never import values from this module into client components.
 */
const AUTHORIZED_RECORDS: readonly VerifiedCertificateRecord[] = [
  {
    pnrNumber: "7011823005",
    travelStartDate: "18/01/2027 18:25",
    travelEndDate: "19/01/2027 07:30",
    members: [
      {
        serial: 1,
        fullName: "Ojasvi Verma (F)",
        certificateNo: "70118230050124122026",
        status: "Active",
      },
      {
        serial: 2,
        fullName: "Nancy Chaurasia (F)",
        certificateNo: "70118230050224122026",
        status: "Active",
      },
      {
        serial: 3,
        fullName: "Aliza Arsh (F)",
        certificateNo: "70118230050324122026",
        status: "Active",
      },
      {
        serial: 4,
        fullName: "Gungun Kumari (F)",
        certificateNo: "70118230050424122026",
        status: "Active",
      },
    ],
  },
  {
    pnrNumber: "1011824463",
    travelStartDate: "21/01/2027 17:00",
    travelEndDate: "22/01/2027 05:05",
    members: [
      {
        serial: 1,
        fullName: "Ojasvi Verma (F)",
        certificateNo: "10118244630124122026",
        status: "Active",
      },
      {
        serial: 2,
        fullName: "Nancy Chaurasia (F)",
        certificateNo: "10118244630224122026",
        status: "Active",
      },
      {
        serial: 3,
        fullName: "Aliza Arsh (F)",
        certificateNo: "10118244630324122026",
        status: "Active",
      },
      {
        serial: 4,
        fullName: "Gungun Kumari (F)",
        certificateNo: "10118244630424122026",
        status: "Active",
      },
    ],
  },
];

export function normalizeReference(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

function normalizeMobile(raw: string): string {
  return raw.replace(/\D/g, "").slice(-10);
}

/**
 * Independently configured server-side mobile verification value.
 * Never import this module from client components.
 */
export function getAuthorizedMobile(): string {
  return normalizeMobile(
    process.env.AUTHORIZED_MOBILE || DEFAULT_AUTHORIZED_MOBILE
  );
}

function cloneRecord(record: VerifiedCertificateRecord): VerifiedCertificateRecord {
  return {
    pnrNumber: record.pnrNumber,
    travelStartDate: record.travelStartDate,
    travelEndDate: record.travelEndDate,
    members: record.members.map((member) => ({ ...member })),
  };
}

export function getVerifiedRecordByReference(
  rawReference: string
): VerifiedCertificateRecord | null {
  const normalized = normalizeReference(rawReference);
  if (!normalized) {
    return null;
  }

  let matched: VerifiedCertificateRecord | null = null;
  for (const record of AUTHORIZED_RECORDS) {
    if (timingSafeCredentialEqual(normalized, record.pnrNumber)) {
      matched = record;
    }
  }

  return matched ? cloneRecord(matched) : null;
}

export function cleanMobileInput(raw: string): string {
  return raw.replace(/\D/g, "");
}
