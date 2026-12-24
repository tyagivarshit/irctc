"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, LogOut, RotateCw, X } from "lucide-react";
import detailsBg from "@/app/details-bg.jpg";
import { YellowPortalHeader } from "@/components/YellowPortalHeader";
import {
  NOMINEE_RELATIONS,
  cleanDigits,
  defaultMockNomineeAdapter,
  generateDemoCaptcha,
  validateLookupInput,
  validateNomineeInput,
  type NomineeBackendAdapter,
  type NomineeLookupRecord,
  type NomineeMemberRecord,
  type NomineeRelation,
  type ValidationErrors,
} from "@/lib/nominee-flow";

interface NomineeUpdateFlowProps {
  adapter?: NomineeBackendAdapter;
}

export function NomineeUpdateFlow({
  adapter = defaultMockNomineeAdapter,
}: NomineeUpdateFlowProps) {
  // Screen 1: Lookup state
  const [reference, setReference] = useState("");
  const [mobile, setMobile] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [lookupErrors, setLookupErrors] = useState<ValidationErrors>({});
  const [lookupErrorBanner, setLookupErrorBanner] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  // Screen 2: Authenticated / mock member list state
  const [record, setRecord] = useState<NomineeLookupRecord | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [updateBanner, setUpdateBanner] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Screen 3: Nominee Details modal state
  const [editingMember, setEditingMember] = useState<NomineeMemberRecord | null>(
    null
  );
  const [nomineeName, setNomineeName] = useState("");
  const [nomineeRelation, setNomineeRelation] = useState<string>("");
  const [nomineeAge, setNomineeAge] = useState("");
  const [nomineeMobile, setNomineeMobile] = useState("");
  const [nomineeErrors, setNomineeErrors] = useState<ValidationErrors>({});

  // Screen 4: Confirm modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const refreshCaptcha = useCallback(() => {
    setCaptchaCode(generateDemoCaptcha(6));
    setCaptchaInput("");
    setLookupErrors((prev) => {
      if (!prev.captcha) return prev;
      const next = { ...prev };
      delete next.captcha;
      return next;
    });
  }, []);

  useEffect(() => {
    setCaptchaCode(generateDemoCaptcha(6));
  }, []);

  const isLookupReady =
    reference.trim().length >= 4 &&
    cleanDigits(mobile).length === 10 &&
    captchaInput.trim().length > 0 &&
    captchaCode.length > 0;

  const hasSavedNominee = Boolean(
    record?.members.some((m) => m.nominee !== null)
  );

  const handleLookupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (lookingUp) return;

    const errors = validateLookupInput({
      reference,
      mobile,
      captcha: captchaInput,
      expectedCaptcha: captchaCode,
    });

    if (Object.keys(errors).length > 0) {
      setLookupErrors(errors);
      setLookupErrorBanner(null);
      if (errors.captcha && captchaInput.trim().length > 0) {
        setCaptchaCode(generateDemoCaptcha(6));
        setCaptchaInput("");
      }
      return;
    }

    setLookupErrors({});
    setLookupErrorBanner(null);
    setLookingUp(true);
    try {
      const result = await adapter.lookup(reference, mobile);
      if (!result.ok || !result.record) {
        setLookupErrorBanner(
          result.error || "No record found for the provided details."
        );
        refreshCaptcha();
        return;
      }
      setRecord(result.record);
      setUpdateBanner(null);
      setUpdateError(null);
    } finally {
      setLookingUp(false);
    }
  };

  const handleResetToLookup = () => {
    setRecord(null);
    setEditingMember(null);
    setConfirmOpen(false);
    setUpdateBanner(null);
    setUpdateError(null);
    setLookupErrorBanner(null);
    setLookupErrors({});
    refreshCaptcha();
  };

  const openNomineeModal = (member: NomineeMemberRecord) => {
    if (record?.locked) return;
    setEditingMember(member);
    setNomineeName(member.nominee?.name ?? "");
    setNomineeRelation(member.nominee?.relation ?? "");
    setNomineeAge(member.nominee ? String(member.nominee.age) : "");
    setNomineeMobile(member.nominee?.mobile ?? "");
    setNomineeErrors({});
  };

  const closeNomineeModal = () => {
    setEditingMember(null);
    setNomineeErrors({});
  };

  const handleSaveNominee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMember || !record) return;

    const errors = validateNomineeInput({
      name: nomineeName,
      relation: nomineeRelation,
      age: nomineeAge,
      mobile: nomineeMobile,
    });

    if (Object.keys(errors).length > 0) {
      setNomineeErrors(errors);
      return;
    }

    const updatedMembers = record.members.map((m) =>
      m.certificateNo === editingMember.certificateNo
        ? {
            ...m,
            nominee: {
              name: nomineeName.trim(),
              relation: nomineeRelation as NomineeRelation,
              age: Number(nomineeAge.trim()),
              mobile: cleanDigits(nomineeMobile),
            },
          }
        : m
    );

    setRecord({ ...record, members: updatedMembers });
    setUpdateError(null);
    setUpdateBanner(null);
    closeNomineeModal();
  };

  const handleConfirmUpdate = async () => {
    if (!record || submitting) return;
    setSubmitting(true);
    setUpdateError(null);
    try {
      const result = await adapter.submitUpdates(record);
      if (!result.ok) {
        setUpdateError(result.error || "Unable to update nominee details.");
        setConfirmOpen(false);
        return;
      }
      setRecord({ ...record, locked: true });
      setConfirmOpen(false);
      setUpdateBanner(
        "Nominee details saved in local demo mode. No external insurer or railway system was modified."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <YellowPortalHeader />

      <div
        className="w-full flex-1 px-3 sm:px-6 lg:px-10 py-6 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${detailsBg.src})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* SCREEN 1: Lookup */}
        {!record && (
          <section
            className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
            aria-labelledby="nominee-lookup-title"
          >
            {/* Royal Blue Section Header Bar */}
            <div className="min-h-[68px] py-3 px-5 bg-[#155bb5] flex items-center justify-center text-center">
              <h1
                id="nominee-lookup-title"
                className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
              >
                Update Nominee - Railways/ IRCTC PA Policy
              </h1>
            </div>

            {/* Bold Subheading */}
            <div className="px-5 py-[13px] border-b border-[#e5e7eb] bg-white flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] sm:text-[15.5px] font-bold text-[#111827]">
                Enter below details to update Nominee Details
              </h2>
              <span className="text-[11.5px] font-medium text-[#4b5563] bg-[#f3f4f6] border border-[#e5e7eb] rounded-[3px] px-2 py-0.5">
                Private Demo Mode (Mock Adapter)
              </span>
            </div>

            {/* Lookup Form */}
            <form onSubmit={handleLookupSubmit} noValidate>
              <div className="px-4 sm:px-6 pt-[28px] pb-[30px]">
                <div className="w-full max-w-[400px] mx-auto flex flex-col gap-[18px]">
                  {lookupErrorBanner && (
                    <div
                      role="alert"
                      className="rounded-[4px] border border-[#f5c2c7] bg-[#f8d7da] px-3.5 py-2.5 text-[13.5px] text-[#842029]"
                    >
                      {lookupErrorBanner}
                    </div>
                  )}

                  {/* Reference Field */}
                  <div>
                    <label htmlFor="nominee-ref-input" className="sr-only">
                      PNR or Certificate No. or Transaction Id.
                    </label>
                    <input
                      id="nominee-ref-input"
                      name="reference"
                      type="text"
                      value={reference}
                      onChange={(e) => {
                        setReference(e.target.value);
                        if (lookupErrors.reference) {
                          setLookupErrors((prev) => ({ ...prev, reference: "" }));
                        }
                      }}
                      placeholder="PNR or Certificate No. or Transaction Id.*"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                    {lookupErrors.reference && (
                      <p className="mt-1 text-[12.5px] text-[#dc3545]">
                        {lookupErrors.reference}
                      </p>
                    )}
                  </div>

                  {/* Mobile Field */}
                  <div>
                    <label htmlFor="nominee-mobile-input" className="sr-only">
                      Enter Mobile number
                    </label>
                    <input
                      id="nominee-mobile-input"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => {
                        setMobile(cleanDigits(e.target.value).slice(0, 10));
                        if (lookupErrors.mobile) {
                          setLookupErrors((prev) => ({ ...prev, mobile: "" }));
                        }
                      }}
                      placeholder="Enter Mobile number*"
                      autoComplete="off"
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                    {lookupErrors.mobile && (
                      <p className="mt-1 text-[12.5px] text-[#dc3545]">
                        {lookupErrors.mobile}
                      </p>
                    )}
                  </div>

                  {/* Captcha Row: Blue Box + Yellow Refresh Button */}
                  <div className="flex items-stretch gap-2 h-[54px]">
                    <div
                      aria-label="Demo verification code"
                      className="flex-1 h-[54px] bg-[#155bb5] rounded-[2px] flex items-center justify-start px-5 select-none tracking-[0.28em] text-[24px] font-bold text-white"
                    >
                      {captchaCode || "------"}
                    </div>
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      aria-label="Refresh captcha"
                      title="Refresh captcha"
                      className="w-[54px] h-[54px] shrink-0 rounded-[4px] border border-[#d4a900] bg-[#ffd43b] hover:bg-[#f2c520] text-[#1f2937] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <RotateCw className="w-5 h-5" strokeWidth={2.2} />
                    </button>
                  </div>

                  {/* Captcha Input */}
                  <div>
                    <label htmlFor="nominee-captcha-input" className="sr-only">
                      Enter captcha
                    </label>
                    <input
                      id="nominee-captcha-input"
                      name="captcha"
                      type="text"
                      value={captchaInput}
                      onChange={(e) => {
                        setCaptchaInput(e.target.value);
                        if (lookupErrors.captcha) {
                          setLookupErrors((prev) => ({ ...prev, captcha: "" }));
                        }
                      }}
                      placeholder="Enter captcha*"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                    {lookupErrors.captcha && (
                      <p className="mt-1 text-[12.5px] text-[#dc3545]">
                        {lookupErrors.captcha}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Buttons: Slate Back (left), Muted/Active Blue Continue (right) */}
              <div className="border-t border-[#e5e7eb] bg-white px-5 sm:px-10 py-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <Link
                  href="/policy"
                  className="w-full sm:w-[220px] h-[44px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium flex items-center justify-center transition-colors"
                >
                  Back
                </Link>
                <button
                  type="submit"
                  disabled={lookingUp}
                  className={`w-full sm:w-[220px] h-[44px] rounded-[4px] text-white text-[15px] font-medium flex items-center justify-center cursor-pointer transition-colors disabled:opacity-75 ${
                    isLookupReady
                      ? "bg-[#155bb5] hover:bg-[#124da0]"
                      : "bg-[#6f93c9] hover:bg-[#5b82be]"
                  }`}
                >
                  {lookingUp ? "Checking..." : "Continue"}
                </button>
              </div>
            </form>

            {/* Independent Portal Disclosure */}
            <footer className="border-t border-[#e5e7eb] bg-white px-5 py-3 text-[12.5px] text-[#374151]">
              Independently operated private itinerary portal by VARSHIT
              JOURNEY. Not an official IRCTC, Indian Railways, or insurance
              portal.
            </footer>
          </section>
        )}

        {/* SCREEN 2: Member & Nominee details */}
        {record && (
          <section
            className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
            aria-labelledby="nominee-members-title"
          >
            {/* Royal Blue Section Header Bar with Logout Icon */}
            <div className="relative min-h-[68px] py-3 px-16 bg-[#155bb5] flex items-center justify-center text-center">
              <h1
                id="nominee-members-title"
                className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
              >
                Member &amp; Nominee details - Railways/ IRCTC PA Policy
              </h1>
              <button
                type="button"
                onClick={handleResetToLookup}
                aria-label="Exit nominee lookup"
                title="Sign out"
                className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 w-[40px] h-[40px] rounded-[4px] bg-[#dc3545] hover:bg-[#c82333] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <LogOut className="w-5 h-5" strokeWidth={2.2} />
              </button>
            </div>

            <div className="bg-white px-5 sm:px-8 pt-4 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[14.5px] text-[#1f2937]">
                  <span className="font-bold text-[#111827]">Reference:</span>{" "}
                  {record.reference}
                  {record.isMock && (
                    <span className="ml-2 text-[11.5px] font-medium text-[#4b5563] bg-[#f3f4f6] border border-[#e5e7eb] rounded-[3px] px-2 py-0.5">
                      Demo Mock Data
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="text-[15px] text-[#2a5a8a] hover:underline cursor-pointer bg-transparent border-0 p-0"
                >
                  Terms and Conditions
                </button>
              </div>

              {updateBanner && (
                <div
                  role="status"
                  className="mt-3 rounded-[4px] border border-[#badbcc] bg-[#d1e7dd] px-4 py-2.5 text-[14px] text-[#0f5132] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{updateBanner}</span>
                </div>
              )}

              {updateError && (
                <div
                  role="alert"
                  className="mt-3 rounded-[4px] border border-[#f5c2c7] bg-[#f8d7da] px-4 py-2.5 text-[14px] text-[#842029]"
                >
                  {updateError}
                </div>
              )}
            </div>

            {/* Member Rows */}
            <div className="px-4 sm:px-6 pb-4">
              <div className="divide-y divide-[#eceff3] border-t border-b border-[#eceff3]">
                {record.members.map((member) => (
                  <div
                    key={member.certificateNo}
                    className="py-4 px-2 sm:px-3 bg-white"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 items-center text-[15px] text-[#1f2937]">
                      <div className="md:col-span-1 font-medium text-[#111827]">
                        {member.serial}
                      </div>
                      <div className="md:col-span-3">
                        Name: {member.fullName} ({member.gender})
                      </div>
                      <div className="md:col-span-2">Age: {member.age}</div>
                      <div className="md:col-span-4 break-all">
                        Certificate No.: {member.certificateNo}
                      </div>
                      <div className="md:col-span-2 md:text-right">
                        {record.locked ? (
                          <span className="text-[13.5px] text-[#4b5563] font-medium">
                            {member.nominee ? "Updated" : "Locked"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openNomineeModal(member)}
                            className="text-[14.5px] font-medium text-[#155bb5] hover:underline cursor-pointer bg-transparent border-0 p-0"
                          >
                            {member.nominee ? "Edit Nominee" : "Add Nominee"}
                          </button>
                        )}
                      </div>
                    </div>

                    {member.nominee && (
                      <div className="mt-2.5 md:ml-[8.333%] rounded-[4px] bg-[#f8fafc] border border-[#e2e8f0] px-3.5 py-2 text-[13.5px] text-[#334155] flex flex-wrap gap-x-6 gap-y-1">
                        <span>
                          <strong className="text-[#111827]">Nominee:</strong>{" "}
                          {member.nominee.name}
                        </span>
                        <span>
                          <strong className="text-[#111827]">Relation:</strong>{" "}
                          {member.nominee.relation}
                        </span>
                        <span>
                          <strong className="text-[#111827]">Age:</strong>{" "}
                          {member.nominee.age}
                        </span>
                        <span>
                          <strong className="text-[#111827]">Mobile:</strong>{" "}
                          {member.nominee.mobile}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Buttons: Back (left), Update Nominee (right) */}
            <div className="border-t border-[#e5e7eb] bg-white px-5 sm:px-10 py-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetToLookup}
                className="w-full sm:w-[220px] h-[44px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium cursor-pointer transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                disabled={!hasSavedNominee || record.locked}
                onClick={() => setConfirmOpen(true)}
                className="w-full sm:w-[220px] h-[44px] rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] disabled:bg-[#8faad3] disabled:cursor-not-allowed text-white text-[15px] font-medium cursor-pointer transition-colors"
              >
                Update Nominee
              </button>
            </div>

            <footer className="border-t border-[#e5e7eb] bg-white px-5 py-3 text-[12.5px] text-[#374151]">
              Independently operated by VARSHIT JOURNEY — Private itinerary
              portal only. Not affiliated with IRCTC, Indian Railways, or any
              insurance company.
            </footer>
          </section>
        )}
      </div>

      {/* SCREEN 3: Nominee Details Modal */}
      {editingMember && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nominee-modal-title"
        >
          <div className="w-full max-w-[540px] bg-white border border-[#d0d7de] rounded-[5px] shadow-lg overflow-hidden">
            <div className="h-[54px] bg-[#155bb5] px-5 flex items-center justify-between text-white">
              <h2 id="nominee-modal-title" className="text-[17px] font-bold">
                Nominee Details
              </h2>
              <button
                type="button"
                onClick={closeNomineeModal}
                aria-label="Close nominee details modal"
                className="p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNominee} noValidate>
              <div className="p-5 space-y-4">
                <h3 className="text-[15.5px] font-bold text-[#111827]">
                  Enter Nominee Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Certificate No.
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={editingMember.certificateNo}
                      className="w-full h-[42px] px-3 rounded-[4px] border border-[#d1d5db] bg-[#f3f4f6] text-[#374151]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Insured Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${editingMember.fullName} (${editingMember.gender})`}
                      className="w-full h-[42px] px-3 rounded-[4px] border border-[#d1d5db] bg-[#f3f4f6] text-[#374151]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modal-nominee-name"
                    className="block text-[13.5px] font-semibold text-[#1f2937] mb-1"
                  >
                    Nominee Name*
                  </label>
                  <input
                    id="modal-nominee-name"
                    type="text"
                    value={nomineeName}
                    onChange={(e) => {
                      setNomineeName(e.target.value);
                      if (nomineeErrors.name) {
                        setNomineeErrors((prev) => ({ ...prev, name: "" }));
                      }
                    }}
                    placeholder="Enter nominee full name"
                    className="w-full h-[44px] px-3 rounded-[4px] border border-[#ced4da] text-[14.5px] text-[#111827] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                  />
                  {nomineeErrors.name && (
                    <p className="mt-1 text-[12.5px] text-[#dc3545]">
                      {nomineeErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="modal-nominee-relation"
                    className="block text-[13.5px] font-semibold text-[#1f2937] mb-1"
                  >
                    Nominee Relation*
                  </label>
                  <select
                    id="modal-nominee-relation"
                    value={nomineeRelation}
                    onChange={(e) => {
                      setNomineeRelation(e.target.value);
                      if (nomineeErrors.relation) {
                        setNomineeErrors((prev) => ({ ...prev, relation: "" }));
                      }
                    }}
                    className="w-full h-[44px] px-3 rounded-[4px] border border-[#ced4da] bg-white text-[14.5px] text-[#111827] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                  >
                    <option value="">Select Relation</option>
                    {NOMINEE_RELATIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                  {nomineeErrors.relation && (
                    <p className="mt-1 text-[12.5px] text-[#dc3545]">
                      {nomineeErrors.relation}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="modal-nominee-age"
                      className="block text-[13.5px] font-semibold text-[#1f2937] mb-1"
                    >
                      Age*
                    </label>
                    <input
                      id="modal-nominee-age"
                      type="number"
                      min={1}
                      max={120}
                      value={nomineeAge}
                      onChange={(e) => {
                        setNomineeAge(e.target.value);
                        if (nomineeErrors.age) {
                          setNomineeErrors((prev) => ({ ...prev, age: "" }));
                        }
                      }}
                      placeholder="Age"
                      className="w-full h-[44px] px-3 rounded-[4px] border border-[#ced4da] text-[14.5px] text-[#111827] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                    {nomineeErrors.age && (
                      <p className="mt-1 text-[12.5px] text-[#dc3545]">
                        {nomineeErrors.age}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-nominee-mobile"
                      className="block text-[13.5px] font-semibold text-[#1f2937] mb-1"
                    >
                      Mobile Number*
                    </label>
                    <input
                      id="modal-nominee-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={nomineeMobile}
                      onChange={(e) => {
                        setNomineeMobile(cleanDigits(e.target.value).slice(0, 10));
                        if (nomineeErrors.mobile) {
                          setNomineeErrors((prev) => ({ ...prev, mobile: "" }));
                        }
                      }}
                      placeholder="10-digit mobile"
                      className="w-full h-[44px] px-3 rounded-[4px] border border-[#ced4da] text-[14.5px] text-[#111827] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                    {nomineeErrors.mobile && (
                      <p className="mt-1 text-[12.5px] text-[#dc3545]">
                        {nomineeErrors.mobile}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#e5e7eb] px-5 py-3.5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeNomineeModal}
                  className="h-[38px] px-5 rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[14.5px] font-medium cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="h-[38px] px-6 rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[14.5px] font-medium cursor-pointer transition-colors"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCREEN 4: Confirm Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <div className="w-full max-w-[460px] bg-white border border-[#d0d7de] rounded-[5px] shadow-lg overflow-hidden">
            <div className="h-[52px] bg-[#155bb5] px-5 flex items-center justify-between text-white">
              <h2 id="confirm-modal-title" className="text-[16.5px] font-bold">
                Confirm nominee update
              </h2>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Close confirmation modal"
                className="p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-2.5 text-[14.5px] leading-relaxed text-[#1f2937]">
              <p>
                Once nominee updated cannot be modified later, will you want to
                proceed?
              </p>
              <p className="text-[12.5px] text-[#4b5563]">
                Demo mode: this update is stored locally in the current browser
                session only and is not transmitted to any insurer or railway
                system.
              </p>
            </div>

            <div className="border-t border-[#e5e7eb] px-5 py-3.5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="h-[38px] px-5 rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[14.5px] font-medium cursor-pointer transition-colors disabled:opacity-75"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmUpdate}
                disabled={submitting}
                className="h-[38px] px-6 rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[14.5px] font-medium cursor-pointer transition-colors disabled:opacity-75"
              >
                {submitting ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terms and Conditions Modal */}
      {termsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nominee-terms-title"
        >
          <div className="w-full max-w-[520px] bg-white border border-[#d0d7de] rounded-[5px] shadow-lg overflow-hidden">
            <div className="h-[52px] bg-[#155bb5] px-5 flex items-center justify-between text-white">
              <h2 id="nominee-terms-title" className="text-[16px] font-bold">
                Terms and Conditions
              </h2>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                aria-label="Close terms and conditions"
                className="p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-[14px] leading-relaxed text-[#1f2937]">
              <p>
                <strong>Independent Private Service:</strong> VARSHIT JOURNEY is
                an independently operated private itinerary portal. It is not
                affiliated with IRCTC, Indian Railways, or any insurance
                company.
              </p>
              <p>
                <strong>Demo / Mock Adapter:</strong> Nominee updates on this
                screen use a pluggable client-side mock adapter for workflow
                preview only. No real policy or railway records are modified.
              </p>
            </div>
            <div className="border-t border-[#e5e7eb] px-5 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className="h-[36px] px-5 rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[14px] font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
