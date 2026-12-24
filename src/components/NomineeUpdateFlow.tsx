"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, LogOut, RotateCw, X } from "lucide-react";
import type {
  CertificateMemberRow,
  VerifiedCertificateRecord,
} from "@/lib/server-records";
import detailsBg from "@/app/details-bg.jpg";
import { YellowPortalHeader } from "@/components/YellowPortalHeader";
import {
  NOMINEE_RELATIONS,
  cleanDigits,
  validateNomineeInput,
  type NomineeMap,
  type ValidationErrors,
} from "@/lib/nominee-flow";

interface NomineeUpdateFlowProps {
  initialRecord: VerifiedCertificateRecord | null;
  initialNominees: NomineeMap;
}

export function NomineeUpdateFlow({
  initialRecord,
  initialNominees,
}: NomineeUpdateFlowProps) {
  // Screen 1: Real server-verified lookup state (/api/captcha + /api/verify)
  const [pnr, setPnr] = useState("");
  const [mobile, setMobile] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaKey, setCaptchaKey] = useState<number>(0);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  // Screen 2: Authenticated real record + persisted nominees
  const [record, setRecord] = useState<VerifiedCertificateRecord | null>(
    initialRecord
  );
  const [nominees, setNominees] = useState<NomineeMap>(initialNominees);
  const [signingOut, setSigningOut] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Screen 3: Nominee Details modal state
  const [editingMember, setEditingMember] =
    useState<CertificateMemberRow | null>(null);
  const [nomineeName, setNomineeName] = useState("");
  const [nomineeRelation, setNomineeRelation] = useState("");
  const [nomineeAge, setNomineeAge] = useState("");
  const [nomineeMobile, setNomineeMobile] = useState("");
  const [nomineeErrors, setNomineeErrors] = useState<ValidationErrors>({});

  // Screen 4: Confirm modal state
  const [pendingSave, setPendingSave] = useState<{
    certificateNo: string;
    memberName: string;
    name: string;
    relation: string;
    age: string;
    mobile: string;
    isEdit: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const refreshCaptcha = useCallback(() => {
    setCaptcha("");
    setCaptchaKey(Date.now());
  }, []);

  useEffect(() => {
    if (!record) {
      setCaptchaKey(Date.now());
    }
  }, [record]);

  const isLookupReady =
    pnr.trim().length > 0 &&
    cleanDigits(mobile).length === 10 &&
    captcha.trim().length > 0;

  const loadAuthenticatedNominees = async () => {
    const res = await fetch("/api/nominees", { cache: "no-store" });
    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData.error || "Unable to load authenticated record.");
    }
    const data = (await res.json()) as {
      ok?: boolean;
      record?: VerifiedCertificateRecord;
      nominees?: NomineeMap;
      error?: string;
    };
    if (!data.ok || !data.record || !data.nominees) {
      throw new Error(data.error || "Authorized record could not be loaded.");
    }
    setRecord(data.record);
    setNominees(data.nominees);
  };

  const handleLookupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (lookingUp) return;

    const cleanPnr = pnr.trim();
    const cleanMobile = cleanDigits(mobile);
    const cleanCaptcha = captcha.trim();

    if (!cleanPnr) {
      setLookupError("Please enter PNR No.");
      return;
    }
    if (cleanMobile.length !== 10) {
      setLookupError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!cleanCaptcha) {
      setLookupError("Please enter captcha.");
      return;
    }

    setLookupError(null);
    setLookingUp(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pnr: cleanPnr,
          mobile: cleanMobile,
          captcha: cleanCaptcha,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        refreshCaptcha?: boolean;
      };

      if (!res.ok || !data.ok) {
        setLookupError(data.error || "Unable to verify details. Please try again.");
        if (data.refreshCaptcha) {
          refreshCaptcha();
        }
        return;
      }

      await loadAuthenticatedNominees();
      setFeedback(null);
    } catch (err) {
      setLookupError(
        err instanceof Error
          ? err.message
          : "Network error while verifying details. Please try again."
      );
      refreshCaptcha();
    } finally {
      setLookingUp(false);
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      setRecord(null);
      setNominees({});
      setEditingMember(null);
      setPendingSave(null);
      setFeedback(null);
      setLookupError(null);
      setSigningOut(false);
      refreshCaptcha();
    }
  };

  const openNomineeModal = (member: CertificateMemberRow) => {
    const existing = nominees[member.certificateNo];
    setEditingMember(member);
    setNomineeName(existing?.name ?? "");
    setNomineeRelation(existing?.relation ?? "");
    setNomineeAge(existing ? String(existing.age) : "");
    setNomineeMobile(existing?.mobile ?? "");
    setNomineeErrors({});
    setFeedback(null);
  };

  const closeNomineeModal = () => {
    setEditingMember(null);
    setNomineeErrors({});
  };

  const handleStageNominee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMember) return;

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

    const isEdit = Boolean(nominees[editingMember.certificateNo]);
    setPendingSave({
      certificateNo: editingMember.certificateNo,
      memberName: editingMember.fullName,
      name: nomineeName.trim(),
      relation: nomineeRelation,
      age: nomineeAge.trim(),
      mobile: cleanDigits(nomineeMobile),
      isEdit,
    });
    setEditingMember(null);
    setNomineeErrors({});
  };

  const handleConfirmPersist = async () => {
    if (!pendingSave || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/nominees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateNo: pendingSave.certificateNo,
          name: pendingSave.name,
          relation: pendingSave.relation,
          age: pendingSave.age,
          mobile: pendingSave.mobile,
        }),
      });

      if (res.status === 401) {
        setRecord(null);
        setNominees({});
        setPendingSave(null);
        setLookupError("Session expired. Please verify your details again.");
        refreshCaptcha();
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        record?: VerifiedCertificateRecord;
        nominees?: NomineeMap;
      };

      if (!res.ok || !data.ok) {
        setPendingSave(null);
        setFeedback({
          type: "error",
          text: data.error || "Unable to save nominee details.",
        });
        return;
      }

      if (data.record && data.nominees) {
        setRecord(data.record);
        setNominees(data.nominees);
      }
      await loadAuthenticatedNominees();
      const actionLabel = pendingSave.isEdit ? "updated" : "saved";
      const memberLabel = pendingSave.memberName;
      setPendingSave(null);
      setFeedback({
        type: "success",
        text: `Nominee ${actionLabel} for ${memberLabel}.`,
      });
    } catch {
      setPendingSave(null);
      setFeedback({
        type: "error",
        text: "Network error while saving nominee details. Please try again.",
      });
    } finally {
      setSaving(false);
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
        {/* SCREEN 1: Real Authenticated Lookup */}
        {!record && (
          <section
            className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
            aria-labelledby="nominee-lookup-title"
          >
            <div className="min-h-[68px] py-3 px-5 bg-[#155bb5] flex items-center justify-center text-center">
              <h1
                id="nominee-lookup-title"
                className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
              >
                Update Nominee - Railways/ IRCTC PA Policy
              </h1>
            </div>

            <div className="px-5 py-[13px] border-b border-[#e5e7eb] bg-white">
              <h2 className="text-[15px] sm:text-[15.5px] font-bold text-[#111827]">
                Enter below details to update Nominee Details
              </h2>
            </div>

            <form onSubmit={handleLookupSubmit} noValidate>
              <div className="px-4 sm:px-6 pt-[28px] pb-[30px]">
                <div className="w-full max-w-[400px] mx-auto flex flex-col gap-[18px]">
                  {lookupError && (
                    <div
                      role="alert"
                      className="rounded-[4px] border border-[#f5c2c7] bg-[#f8d7da] px-3.5 py-2.5 text-[13.5px] text-[#842029]"
                    >
                      {lookupError}
                    </div>
                  )}

                  <div>
                    <label htmlFor="nominee-pnr-input" className="sr-only">
                      PNR or Certificate No. or Transaction Id.
                    </label>
                    <input
                      id="nominee-pnr-input"
                      name="pnr"
                      type="text"
                      value={pnr}
                      onChange={(e) => {
                        setPnr(e.target.value);
                        if (lookupError) setLookupError(null);
                      }}
                      placeholder="PNR or Certificate No. or Transaction Id.*"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                  </div>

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
                        if (lookupError) setLookupError(null);
                      }}
                      placeholder="Enter Mobile number*"
                      autoComplete="off"
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                  </div>

                  {/* Real Server Captcha Row: Blue Box + Yellow Refresh Button */}
                  <div className="flex items-stretch gap-2 h-[54px]">
                    <div className="flex-1 h-[54px] bg-[#155bb5] rounded-[2px] overflow-hidden flex items-center select-none">
                      {captchaKey > 0 ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/api/captcha?t=${captchaKey}`}
                          alt="Verification code"
                          className="w-full h-full object-contain object-left"
                        />
                      ) : (
                        <span className="px-4 text-xs text-white/80">
                          Loading code...
                        </span>
                      )}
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

                  <div>
                    <label htmlFor="nominee-captcha-input" className="sr-only">
                      Enter captcha
                    </label>
                    <input
                      id="nominee-captcha-input"
                      name="captcha"
                      type="text"
                      value={captcha}
                      onChange={(e) => {
                        setCaptcha(e.target.value);
                        if (lookupError) setLookupError(null);
                      }}
                      placeholder="Enter captcha*"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                    />
                  </div>
                </div>
              </div>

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
                  {lookingUp ? "Verifying..." : "Continue"}
                </button>
              </div>
            </form>

            <footer className="border-t border-[#e5e7eb] bg-white px-5 py-3 text-[12.5px] text-[#374151]">
              Independent demo — Independently operated private itinerary portal
              by VARSHIT JOURNEY. Not an official IRCTC, Indian Railways, or
              insurance portal.
            </footer>
          </section>
        )}

        {/* SCREEN 2: Authenticated Member & Nominee Details (Real Record) */}
        {record && (
          <section
            className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
            aria-labelledby="nominee-members-title"
          >
            <div className="relative min-h-[68px] py-3 px-16 bg-[#155bb5] flex items-center justify-center text-center">
              <h1
                id="nominee-members-title"
                className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
              >
                Member &amp; Nominee details - Railways/ IRCTC PA Policy
              </h1>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-label="Sign out and return to lookup"
                title="Sign out"
                className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 w-[40px] h-[40px] rounded-[4px] bg-[#dc3545] hover:bg-[#c82333] text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-75"
              >
                <LogOut className="w-5 h-5" strokeWidth={2.2} />
              </button>
            </div>

            <div className="bg-white px-5 sm:px-8 pt-5 pb-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-center text-[15.5px] sm:text-[16px]">
                <div className="flex items-center md:justify-start gap-3">
                  <span className="font-bold text-[#111827] whitespace-nowrap">
                    PNR No.:
                  </span>
                  <span className="text-[#1f2937] font-normal whitespace-nowrap">
                    {record.pnrNumber}
                  </span>
                </div>
                <div className="flex items-center md:justify-center gap-3">
                  <span className="font-bold text-[#111827] whitespace-nowrap">
                    Travel Start Date:
                  </span>
                  <span className="text-[#1f2937] font-normal whitespace-nowrap">
                    {record.travelStartDate}
                  </span>
                </div>
                <div className="flex items-center md:justify-end gap-3">
                  <span className="font-bold text-[#111827] whitespace-nowrap">
                    Travel End Date:
                  </span>
                  <span className="text-[#1f2937] font-normal whitespace-nowrap">
                    {record.travelEndDate}
                  </span>
                </div>
              </div>

              <div className="mt-3 text-right">
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="text-[15px] text-[#2a5a8a] hover:underline cursor-pointer bg-transparent border-0 p-0"
                >
                  Terms and Conditions
                </button>
              </div>

              {feedback && (
                <div
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`mt-3 rounded-[4px] border px-4 py-2.5 text-[14px] flex items-center justify-between gap-2 ${
                    feedback.type === "success"
                      ? "border-[#badbcc] bg-[#d1e7dd] text-[#0f5132]"
                      : "border-[#f5c2c7] bg-[#f8d7da] text-[#842029]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {feedback.type === "success" && (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Dismiss message"
                    className="p-0.5 cursor-pointer bg-transparent border-0 text-current opacity-80 hover:opacity-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 sm:px-6 pt-1 pb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#111827]">
                Member Details
              </h2>
              <span className="text-[12px] font-medium text-[#4b5563] bg-[#eef0f3] border border-[#d8dde4] rounded-[4px] px-2.5 py-0.5">
                Independent Demo
              </span>
            </div>

            <div className="px-4 sm:px-6 pb-4">
              <div className="divide-y divide-[#eceff3] border-t border-b border-[#eceff3]">
                {record.members.map((member) => {
                  const savedNominee = nominees[member.certificateNo];
                  return (
                    <div
                      key={member.certificateNo}
                      className="py-4 px-2 sm:px-3 bg-white"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 items-center text-[15px] text-[#1f2937]">
                        <div className="md:col-span-1 font-medium text-[#111827]">
                          {member.serial}
                        </div>
                        <div className="md:col-span-3">
                          Name: {member.fullName}
                        </div>
                        <div className="md:col-span-4 break-all">
                          Certificate No.: {member.certificateNo}
                        </div>
                        <div className="md:col-span-2">{member.status}</div>
                        <div className="md:col-span-2 md:text-right">
                          <button
                            type="button"
                            onClick={() => openNomineeModal(member)}
                            className="text-[14.5px] font-medium text-[#155bb5] hover:underline cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap"
                          >
                            {savedNominee ? "Update Nominee" : "Add Nominee"}
                          </button>
                        </div>
                      </div>

                      {savedNominee && (
                        <div className="mt-2.5 md:ml-[8.333%] rounded-[4px] bg-[#f8fafc] border border-[#e2e8f0] px-3.5 py-2 text-[13.5px] text-[#334155] flex flex-wrap gap-x-6 gap-y-1">
                          <span>
                            <strong className="text-[#111827]">Nominee:</strong>{" "}
                            {savedNominee.name}
                          </span>
                          <span>
                            <strong className="text-[#111827]">Relation:</strong>{" "}
                            {savedNominee.relation}
                          </span>
                          <span>
                            <strong className="text-[#111827]">Age:</strong>{" "}
                            {savedNominee.age}
                          </span>
                          <span>
                            <strong className="text-[#111827]">Mobile:</strong>{" "}
                            {savedNominee.mobile}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#e5e7eb] bg-white px-5 sm:px-10 py-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="w-full sm:w-[220px] h-[44px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium cursor-pointer transition-colors disabled:opacity-75"
              >
                Back
              </button>
              <Link
                href="/policy"
                className="w-full sm:w-[220px] h-[44px] rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[15px] font-medium flex items-center justify-center transition-colors"
              >
                Policy Home
              </Link>
            </div>

            <footer className="border-t border-[#e5e7eb] bg-white px-5 py-3 text-[12.5px] text-[#374151]">
              Independent demo — Independently operated by VARSHIT JOURNEY.
              Private record portal only; not affiliated with IRCTC, Indian
              Railways, or any insurance company. These manually entered
              statuses are not externally verified insurance or railway
              certificates.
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

            <form onSubmit={handleStageNominee} noValidate>
              <div className="p-5 space-y-4">
                <h3 className="text-[15.5px] font-bold text-[#111827]">
                  {nominees[editingMember.certificateNo]
                    ? "Update Nominee Details"
                    : "Enter Nominee Details"}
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
                      value={editingMember.fullName}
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

      {/* SCREEN 4: Confirm Nominee Save Modal */}
      {pendingSave && (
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
                onClick={() => setPendingSave(null)}
                disabled={saving}
                aria-label="Close confirmation modal"
                className="p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-2.5 text-[14.5px] leading-relaxed text-[#1f2937]">
              <p>
                Save nominee <strong>{pendingSave.name}</strong> (
                {pendingSave.relation}, Age {pendingSave.age},{" "}
                {pendingSave.mobile}) for{" "}
                <strong>{pendingSave.memberName}</strong> (
                {pendingSave.certificateNo})?
              </p>
            </div>

            <div className="border-t border-[#e5e7eb] px-5 py-3.5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingSave(null)}
                disabled={saving}
                className="h-[38px] px-5 rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[14.5px] font-medium cursor-pointer transition-colors disabled:opacity-75"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmPersist}
                disabled={saving}
                className="h-[38px] px-6 rounded-[4px] bg-[#155bb5] hover:bg-[#124da0] text-white text-[14.5px] font-medium cursor-pointer transition-colors disabled:opacity-75"
              >
                {saving ? "Saving..." : "Confirm"}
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
                <strong>Independent Demo Service:</strong> VARSHIT JOURNEY is an
                independently operated private demo itinerary portal. It is not
                affiliated with IRCTC, Indian Railways, or any insurance
                company.
              </p>
              <p>
                <strong>Private Server Persistence:</strong> Nominee records
                entered here are stored privately on this portal server per
                authorized PNR and certificate number. They do not modify any
                external insurer or railway policy.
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
