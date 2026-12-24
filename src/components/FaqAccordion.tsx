"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqEntry {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqEntry[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-border rounded-2xl bg-white border border-slate-border overflow-hidden shadow-xs">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:bg-navy-50/60 transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-[15px] font-bold text-navy-900">
                {item.question}
              </span>
              <ChevronDown
                className={`w-4.5 h-4.5 text-brass-600 shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-0.5 text-sm text-slate-muted leading-relaxed animate-slide-down">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
