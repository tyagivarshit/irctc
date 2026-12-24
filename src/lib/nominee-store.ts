import fs from "node:fs";
import path from "node:path";
import {
  getVerifiedRecordByReference,
  type VerifiedCertificateRecord,
} from "@/lib/server-records";
import {
  cleanDigits,
  validateNomineeInput,
  type NomineeEntry,
  type NomineeMap,
  type NomineeRelation,
} from "@/lib/nominee-flow";

type StoreShape = Record<string, NomineeMap>;

export interface RecordWithNominees {
  record: VerifiedCertificateRecord;
  nominees: NomineeMap;
}

export interface SaveNomineeResult {
  ok: boolean;
  status: number;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: RecordWithNominees;
}

function getStorePath(): string {
  if (process.env.NOMINEE_STORE_PATH && process.env.NOMINEE_STORE_PATH.trim()) {
    return process.env.NOMINEE_STORE_PATH.trim();
  }
  return path.join(process.cwd(), "data", "nominees.json");
}

function readStore(): StoreShape {
  const storePath = getStorePath();
  if (!fs.existsSync(storePath)) {
    return {};
  }
  const raw = fs.readFileSync(storePath, "utf8");
  if (!raw.trim()) {
    return {};
  }
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }
  return parsed as StoreShape;
}

function writeStoreAtomic(store: StoreShape): void {
  const storePath = getStorePath();
  const dir = path.dirname(storePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${storePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), "utf8");
  fs.renameSync(tmpPath, storePath);
}

export function getNomineesForPnr(pnrNumber: string): NomineeMap {
  const record = getVerifiedRecordByReference(pnrNumber);
  if (!record) {
    return {};
  }
  const store = readStore();
  const rawForPnr = store[record.pnrNumber];
  if (!rawForPnr || typeof rawForPnr !== "object") {
    return {};
  }

  const allowedCerts = new Set(record.members.map((m) => m.certificateNo));
  const filtered: NomineeMap = {};
  for (const [certNo, entry] of Object.entries(rawForPnr)) {
    if (allowedCerts.has(certNo) && entry && typeof entry === "object") {
      filtered[certNo] = { ...entry };
    }
  }
  return filtered;
}

export function getRecordWithNominees(
  rawReference: string
): RecordWithNominees | null {
  const record = getVerifiedRecordByReference(rawReference);
  if (!record) {
    return null;
  }
  const nominees = getNomineesForPnr(record.pnrNumber);
  return { record, nominees };
}

export function saveNomineeForMember(input: {
  pnrNumber: string;
  certificateNo: string;
  name: string;
  relation: string;
  age: string;
  mobile: string;
}): SaveNomineeResult {
  const record = getVerifiedRecordByReference(input.pnrNumber);
  if (!record) {
    return {
      ok: false,
      status: 404,
      error: "Authorized PNR record not found.",
    };
  }

  const certNo = input.certificateNo.trim();
  const member = record.members.find((m) => m.certificateNo === certNo);
  if (!member) {
    return {
      ok: false,
      status: 403,
      error: "Certificate number does not belong to this authorized PNR.",
    };
  }

  const fieldErrors = validateNomineeInput({
    name: input.name,
    relation: input.relation,
    age: input.age,
    mobile: input.mobile,
  });

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      error: "Please correct the highlighted nominee fields.",
      fieldErrors,
    };
  }

  const entry: NomineeEntry = {
    name: input.name.trim(),
    relation: input.relation.trim() as NomineeRelation,
    age: Number(input.age.trim()),
    mobile: cleanDigits(input.mobile),
    updatedAt: new Date().toISOString(),
  };

  const store = readStore();
  const existingForPnr = store[record.pnrNumber] ? { ...store[record.pnrNumber] } : {};
  existingForPnr[certNo] = entry;
  store[record.pnrNumber] = existingForPnr;
  writeStoreAtomic(store);

  return {
    ok: true,
    status: 200,
    data: {
      record,
      nominees: getNomineesForPnr(record.pnrNumber),
    },
  };
}
