import React from "react";

interface BrandMarkProps {
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Original minimalist geometric emblem for Group Journey.
 * Depicts two converging parallel rail tracks inside a crisp frame.
 * Intentionally distinct from any official railway logo.
 */
export function BrandMark({
  variant = "light",
  className = "h-9 w-9",
}: BrandMarkProps) {
  const isDark = variant === "dark";

  return (
    <div
      className={`${className} shrink-0 rounded-lg flex items-center justify-center transition-transform duration-300 ${
        isDark
          ? "bg-white/10 ring-1 ring-white/20"
          : "bg-navy-900 ring-1 ring-navy-900/10 shadow-sm"
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        className="w-5 h-5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Parallel converging tracks */}
        <path
          d="M9 26L14 6"
          stroke={isDark ? "#FFFFFF" : "#FFFFFF"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M23 26L18 6"
          stroke={isDark ? "#FFFFFF" : "#FFFFFF"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Sleeper accents in understated brass */}
        <path
          d="M11.2 19.5H20.8"
          stroke="#D9B061"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M12.6 13.5H19.4"
          stroke="#D9B061"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Horizon marker dot */}
        <circle cx="16" cy="24.5" r="1.6" fill="#D9B061" />
      </svg>
    </div>
  );
}
