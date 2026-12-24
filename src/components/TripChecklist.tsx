"use client";

import React, { useEffect, useState } from "react";
import { CheckSquare, Square, RotateCcw, ListChecks } from "lucide-react";
import type { ChecklistItem } from "@/data/journeys";

interface TripChecklistProps {
  referenceNumber: string;
  items: ChecklistItem[];
}

export function TripChecklist({ referenceNumber, items }: TripChecklistProps) {
  const storageKey = `gj-checklist-${referenceNumber}`;
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        setCheckedIds(parsed);
      }
    } catch {
      // Ignore storage access errors gracefully
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedIds({});
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  };

  const completedCount = items.filter((item) => checkedIds[item.id]).length;
  const percent =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const categories: ChecklistItem["category"][] = [
    "Before Departure",
    "At the Station",
    "On Board",
  ];

  return (
    <section
      aria-labelledby="checklist-heading"
      className="no-print bg-white rounded-2xl border border-slate-border p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex w-9 h-9 rounded-xl bg-navy-900 text-brass-400 items-center justify-center shrink-0">
            <ListChecks className="w-4.5 h-4.5" />
          </span>
          <div>
            <h2
              id="checklist-heading"
              className="text-base font-bold text-navy-900"
            >
              Departure Checklist
            </h2>
            <p className="text-xs text-slate-muted">
              Saved locally in your browser
            </p>
          </div>
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={resetChecklist}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-muted hover:text-navy-900 transition-colors cursor-pointer"
            title="Reset checklist items"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-navy-900">
            {hydrated ? `${completedCount} of ${items.length} ready` : "Loading..."}
          </span>
          <span className="font-mono text-slate-muted">{percent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-navy-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-navy-800 to-brass-500 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Grouped items */}
      <div className="space-y-4">
        {categories.map((cat) => {
          const groupItems = items.filter((item) => item.category === cat);
          if (groupItems.length === 0) return null;
          return (
            <div key={cat} className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brass-600">
                {cat}
              </h3>
              <ul className="space-y-1.5">
                {groupItems.map((item) => {
                  const checked = Boolean(checkedIds[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-pressed={checked}
                        className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                          checked
                            ? "bg-rail-green-soft/60 border-rail-green/25 text-slate-muted"
                            : "bg-navy-50/50 hover:bg-navy-50 border-navy-100/80 text-slate-ink"
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-rail-green shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-navy-500 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs leading-snug ${
                            checked ? "line-through" : "font-medium"
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
