import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanDigits,
  NOMINEE_RELATIONS,
  validateNomineeInput,
} from "./nominee-flow.ts";

test("cleanDigits strips non-numeric characters", () => {
  assert.equal(cleanDigits("+91 98765-43210"), "919876543210");
  assert.equal(cleanDigits("abc"), "");
});

test("NOMINEE_RELATIONS contains expected options", () => {
  assert.ok(NOMINEE_RELATIONS.includes("Mother"));
  assert.ok(NOMINEE_RELATIONS.includes("Father"));
  assert.ok(NOMINEE_RELATIONS.includes("Spouse"));
});

test("validateNomineeInput rejects invalid fields and accepts valid input", () => {
  const invalid = validateNomineeInput({
    name: "A",
    relation: "Unknown",
    age: "150",
    mobile: "999",
  });
  assert.ok(invalid.name);
  assert.ok(invalid.relation);
  assert.ok(invalid.age);
  assert.ok(invalid.mobile);

  const valid = validateNomineeInput({
    name: "Test Nominee",
    relation: "Mother",
    age: "52",
    mobile: "9876543210",
  });
  assert.deepEqual(valid, {});
});
