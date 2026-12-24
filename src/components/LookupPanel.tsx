"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import detailsBg from "@/app/details-bg.jpg";

export function LookupPanel() {
  const router = useRouter();
  const [pnr, setPnr] = useState("");
  const [mobile, setMobile] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaKey, setCaptchaKey] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refreshCaptcha = useCallback(() => {
    setCaptcha("");
    setCaptchaKey(Date.now());
  }, []);

  useEffect(() => {
    setCaptchaKey(Date.now());
  }, []);

  const isFormReady =
    pnr.trim().length > 0 &&
    mobile.replace(/\D/g, "").length === 10 &&
    captcha.trim().length > 0;

  const handleBack = () => {
    setPnr("");
    setMobile("");
    setError(null);
    refreshCaptcha();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const cleanPnr = pnr.trim();
    const cleanMobile = mobile.replace(/\D/g, "");
    const cleanCaptcha = captcha.trim();

    if (!cleanPnr) {
      setError("Please enter PNR No.");
      return;
    }
    if (cleanMobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!cleanCaptcha) {
      setError("Please enter the verification code.");
      return;
    }

    setError(null);
    setSubmitting(true);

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
        redirectTo?: string;
        refreshCaptcha?: boolean;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to verify details. Please try again.");
        if (data.refreshCaptcha) {
          refreshCaptcha();
        }
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || "/details");
      router.refresh();
    } catch {
      setError("Network error while verifying details. Please try again.");
      refreshCaptcha();
      setSubmitting(false);
    }
  };

  return (
    <div
      className="w-full flex-1 px-3 sm:px-6 lg:px-10 pt-5 pb-6 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${detailsBg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <section
        className="w-full max-w-[1320px] mx-auto bg-white border border-[#d0d7de] rounded-[5px] shadow-[0_1px_4px_rgba(0,0,0,0.08)] overflow-hidden"
        aria-labelledby="lookup-panel-title"
      >
        {/* Blue Title Bar */}
        <div className="min-h-[68px] py-3 bg-[#155bb5] flex items-center justify-center px-4 text-center">
          <h1
            id="lookup-panel-title"
            className="text-[18px] sm:text-[21px] font-bold text-white tracking-[0.01em] leading-snug"
          >
            View Certificates - Private Group Itinerary
          </h1>
        </div>

        {/* Bold Section Heading */}
        <div className="px-5 py-[13px] border-b border-[#e5e7eb] bg-white">
          <h2 className="text-[15px] sm:text-[15.5px] font-bold text-[#111827]">
            Enter below details for VARSHIT JOURNEY Itinerary Certificates
          </h2>
        </div>

        {/* Lookup Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-4 sm:px-6 pt-[28px] pb-[30px]">
            <div className="w-full max-w-[392px] mx-auto flex flex-col gap-[20px]">
              {/* PNR Number Field */}
              <div>
                <label htmlFor="pnr-input" className="sr-only">
                  PNR Number
                </label>
                <input
                  id="pnr-input"
                  name="pnr"
                  type="text"
                  value={pnr}
                  onChange={(e) => {
                    setPnr(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="PNR No.*"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15.5px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                />
              </div>

              {/* Mobile Number Field */}
              <div>
                <label htmlFor="mobile-input" className="sr-only">
                  Enter Mobile number
                </label>
                <input
                  id="mobile-input"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                    if (error) setError(null);
                  }}
                  placeholder="Enter Mobile number*"
                  autoComplete="off"
                  required
                  className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15.5px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                />
              </div>

              {/* Verification Code + Refresh Control */}
              <div className="flex items-stretch gap-2 h-[54px]">
                <div className="flex-1 h-[54px] bg-[#155bb5] rounded-[2px] overflow-hidden flex items-center select-none">
                  {captchaKey > 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/captcha?t=${captchaKey}`}
                      alt="Verification code"
                      width={330}
                      height={54}
                      draggable={false}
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
                  aria-label="Refresh verification code"
                  title="Refresh verification code"
                  className="w-[54px] h-[54px] shrink-0 rounded-[4px] border border-[#155bb5] bg-[#eef4fc] hover:bg-[#dce9f9] text-[#155bb5] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <RotateCw className="w-5 h-5" strokeWidth={2.2} />
                </button>
              </div>

              {/* Verification Code Input */}
              <div>
                <label htmlFor="captcha-input" className="sr-only">
                  Enter verification code
                </label>
                <input
                  id="captcha-input"
                  name="captcha"
                  type="text"
                  value={captcha}
                  onChange={(e) => {
                    setCaptcha(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter verification code*"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  className="w-full h-[54px] px-4 rounded-[4px] border border-[#ced4da] bg-white text-[15.5px] text-[#111827] placeholder:text-[#5c636a] focus:outline-none focus:border-[#155bb5] focus:ring-1 focus:ring-[#155bb5]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-[13px] leading-snug text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-[4px] px-3 py-2"
                >
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Fixed-Style Action Footer */}
          <div className="border-t border-[#e5e7eb] px-6 py-[18px] bg-white">
            <div className="max-w-[920px] mx-auto flex flex-col-reverse sm:flex-row items-center justify-between gap-3 sm:gap-10">
              <button
                type="button"
                onClick={handleBack}
                className="w-full sm:w-[320px] h-[42px] rounded-[4px] bg-[#78828a] hover:bg-[#646e75] text-white text-[15px] font-medium cursor-pointer transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`w-full sm:w-[320px] h-[42px] rounded-[4px] text-white text-[15px] font-medium cursor-pointer transition-colors disabled:opacity-75 ${
                  isFormReady
                    ? "bg-[#155bb5] hover:bg-[#124da0]"
                    : "bg-[#6f91c9] hover:bg-[#5f82bd]"
                }`}
              >
                {submitting ? "Verifying..." : "Continue"}
              </button>
            </div>
          </div>
        </form>

        {/* Independent Service Disclosure Footer */}
        <footer className="border-t border-[#f0f2f5] bg-white px-5 py-2.5 text-[12.5px] text-[#374151]">
          Independently operated private itinerary portal by VARSHIT JOURNEY.
          Not an official IRCTC, Indian Railways, or insurance portal.
        </footer>
      </section>
    </div>
  );
}
