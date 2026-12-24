export const NOMINEE_RELATIONS = [
  "Spouse",
  "Father",
  "Mother",
  "Son",
  "Daughter",
  "Brother",
  "Sister",
  "Legal Guardian",
  "Other",
] as const;

export type NomineeRelation = (typeof NOMINEE_RELATIONS)[number];

export interface NomineeEntry {
  name: string;
  relation: NomineeRelation;
  age: number;
  mobile: string;
}

export interface NomineeMemberRecord {
  serial: number;
  fullName: string;
  gender: "M" | "F";
  age: number;
  certificateNo: string;
  nominee: NomineeEntry | null;
}

export interface NomineeLookupRecord {
  reference: string;
  mobile: string;
  members: NomineeMemberRecord[];
  locked: boolean;
  isMock: boolean;
}

export interface LookupFormInput {
  reference: string;
  mobile: string;
  captcha: string;
  expectedCaptcha: string;
}

export interface NomineeFormInput {
  name: string;
  relation: string;
  age: string;
  mobile: string;
}

export interface ValidationErrors {
  [field: string]: string;
}

export interface LookupResult {
  ok: boolean;
  record?: NomineeLookupRecord;
  error?: string;
}

export interface SubmitUpdateResult {
  ok: boolean;
  updatedAt?: string;
  error?: string;
}

/**
 * Pluggable backend adapter interface.
 * Swap defaultMockNomineeAdapter with an authorised API adapter when ready.
 */
export interface NomineeBackendAdapter {
  lookup(reference: string, mobile: string): Promise<LookupResult>;
  submitUpdates(record: NomineeLookupRecord): Promise<SubmitUpdateResult>;
}

const DEMO_CAPTCHA_ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export function generateDemoCaptcha(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * DEMO_CAPTCHA_ALPHABET.length);
    out += DEMO_CAPTCHA_ALPHABET[idx];
  }
  return out;
}

export function cleanDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function validateLookupInput(input: LookupFormInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const ref = input.reference.trim();
  const mobileDigits = cleanDigits(input.mobile);
  const captcha = input.captcha.trim();

  if (!ref) {
    errors.reference = "Please enter PNR, Certificate No., or Transaction Id.";
  } else if (ref.length < 4) {
    errors.reference = "Reference must be at least 4 characters.";
  }

  if (mobileDigits.length !== 10) {
    errors.mobile = "Please enter a valid 10-digit mobile number.";
  }

  if (!captcha) {
    errors.captcha = "Please enter captcha.";
  } else if (
    captcha.toLowerCase() !== input.expectedCaptcha.trim().toLowerCase()
  ) {
    errors.captcha = "Captcha does not match. Please try again.";
  }

  return errors;
}

export function validateNomineeInput(input: NomineeFormInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const name = input.name.trim();
  const relation = input.relation.trim();
  const ageStr = input.age.trim();
  const mobileDigits = cleanDigits(input.mobile);

  if (!name) {
    errors.name = "Please enter nominee name.";
  } else if (name.length < 2) {
    errors.name = "Nominee name must be at least 2 characters.";
  }

  if (!NOMINEE_RELATIONS.includes(relation as NomineeRelation)) {
    errors.relation = "Please select a valid relation.";
  }

  const ageNum = Number(ageStr);
  if (!ageStr || !Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
    errors.age = "Please enter a valid age between 1 and 120.";
  }

  if (mobileDigits.length !== 10) {
    errors.mobile = "Please enter a valid 10-digit mobile number.";
  }

  return errors;
}

export function buildMockMembersForReference(
  normalizedRef: string
): NomineeMemberRecord[] {
  const prefix = normalizedRef.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 12) || "DEMO";
  return [
    {
      serial: 1,
      fullName: "Sample Traveller One",
      gender: "F",
      age: 28,
      certificateNo: `${prefix}01`,
      nominee: null,
    },
    {
      serial: 2,
      fullName: "Sample Traveller Two",
      gender: "M",
      age: 31,
      certificateNo: `${prefix}02`,
      nominee: null,
    },
    {
      serial: 3,
      fullName: "Sample Traveller Three",
      gender: "F",
      age: 26,
      certificateNo: `${prefix}03`,
      nominee: null,
    },
  ];
}

export const defaultMockNomineeAdapter: NomineeBackendAdapter = {
  async lookup(reference: string, mobile: string): Promise<LookupResult> {
    const cleanRef = reference.trim().toUpperCase().replace(/\s+/g, "");
    const mobileDigits = cleanDigits(mobile);

    if (cleanRef.length < 4 || mobileDigits.length !== 10) {
      return {
        ok: false,
        error: "Please enter a valid reference and 10-digit mobile number.",
      };
    }

    return {
      ok: true,
      record: {
        reference: cleanRef,
        mobile: mobileDigits,
        members: buildMockMembersForReference(cleanRef),
        locked: false,
        isMock: true,
      },
    };
  },

  async submitUpdates(record: NomineeLookupRecord): Promise<SubmitUpdateResult> {
    const hasAtLeastOne = record.members.some((m) => m.nominee !== null);
    if (!hasAtLeastOne) {
      return {
        ok: false,
        error: "Please add at least one nominee before updating.",
      };
    }

    return {
      ok: true,
      updatedAt: new Date().toISOString(),
    };
  },
};
