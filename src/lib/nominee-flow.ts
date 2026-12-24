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
  updatedAt: string;
}

export type NomineeMap = Record<string, NomineeEntry>;

export interface NomineeFormInput {
  name: string;
  relation: string;
  age: string;
  mobile: string;
}

export interface ValidationErrors {
  [field: string]: string;
}

export function cleanDigits(raw: string): string {
  return raw.replace(/\D/g, "");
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
  } else if (name.length > 100) {
    errors.name = "Nominee name must be 100 characters or fewer.";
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
