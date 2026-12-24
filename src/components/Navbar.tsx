"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Lock, Search } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/journey", label: "Lookup" },
  { href: "/info", label: "Guide & FAQ" },
  { href: "/privacy", label: "Privacy" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="no-print sticky top-0 z-50 bg-navy-950/95 backdrop-blur-md border-b border-white/10">
      {/* Subtle brass top accent pinstripe */}
      <div className="h-[2px] w-full bg-gradient-to-r from-navy-950 via-brass-400/80 to-navy-950" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-400 rounded-lg pr-2"
            onClick={() => setMobileOpen(false)}
          >
            <BrandMark
              variant="dark"
              className="h-9 w-9 group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[15px] font-bold tracking-tight text-white">
                Group Journey
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-brass-400 mt-1">
                Private Itinerary
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "text-white bg-white/10"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-3.5 right-3.5 h-[2px] rounded-full bg-brass-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right status pill + CTA */}
          <div className="hidden md:flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-slate-300">
              <Lock className="w-3 h-3 text-brass-400" />
              Authorized Access Only
            </span>
            <Link
              href="/journey"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-navy-900 hover:bg-brass-100 text-xs font-semibold tracking-wide transition-colors duration-200 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              Find Itinerary
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden animate-slide-down bg-navy-900 border-t border-white/10">
          <nav className="px-4 py-4 space-y-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/10 text-white border-l-2 border-brass-400"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 mt-2 border-t border-white/10 flex items-center gap-2 text-xs text-slate-300 px-3">
              <Lock className="w-3.5 h-3.5 text-brass-400 shrink-0" />
              <span>Private itinerary portal — no IRCTC / live railway access</span>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
