import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanDigits,
  defaultMockNomineeAdapter,
  generateDemoCaptcha,
  validateLookupInput,
  validateNomineeInput,
} from "./nominee-flow.ts";

test("cleanDigits strips non-numeric characters", () => {
  assert.equal(cleanDigits("+91 98765-43210"), "919876543210");
  assert.equal(cleanDigits("abc"), "");
});

test("generateDemoCaptcha creates expected length from safe alphabet", () => {
  const code = generateDemoCaptcha(6);
  assert.equal(code.length, 6);
  assert.match(code, /^[A-Za-z0-9]{6}$/);
});

test("validateLookupInput rejects invalid fields and accepts valid input", () => {
  const invalid = validateLookupInput({
    reference: "ab",
    mobile: "12345",
    captcha: "wrong",
    expectedCaptcha: "Ab12Cd",
  });
  assert.ok(invalid.reference);
  assert.ok(invalid.mobile);
  assert.ok(invalid.captcha);

  const valid = validateLookupInput({
    reference: "DEMO12345",
    mobile: "9876543210",
    captcha: "ab12cd",
    expectedCaptcha: "Ab12Cd",
  });
  assert.deepEqual(valid, {});
});

test("validateNomineeInput enforces required fields and ranges", () => {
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
    name: "Sample Nominee",
    relation: "Mother",
    age: "52",
    mobile: "9876543210",
  });
  assert.deepEqual(valid, {});
});

test("defaultMockNomineeAdapter supports lookup and rejects empty nominee submit", async () => {
  const badLookup = await defaultMockNomineeAdapter.lookup("x", "123");
  assert.equal(badLookup.ok, false);

  const okLookup = await defaultMockNomineeAdapter.lookup("demo10001", "9876543210");
  assert.equal(okLookup.ok, true);
  assert.ok(okLookup.record);
  assert.equal(okLookup.record.isMock, true);
  assert.equal(okLookup.record.members.length, 3);

  const emptySubmit = await defaultMockNomineeAdapter.submitUpdates(okLookup.record);
  assert.equal(emptySubmit.ok, false);

  okLookup.record.members[0].nominee = {
    name: "Sample Nominee",
    relation: "Mother",
    age: 52,
    mobile: "9876543210",
  };
  const okSubmit = await defaultMockNomineeAdapter.submitUpdates(okLookup.record);
  assert.equal(okSubmit.ok, true);
  assert.ok(okSubmit.updatedAt);
});
