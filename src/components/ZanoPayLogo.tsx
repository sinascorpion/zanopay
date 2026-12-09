import React from "react";

interface ZanoPayLogoProps {
  className?: string;
  showText?: boolean;
}

export function ZanoPayLogo({ className = "w-9 h-9", showText = true }: ZanoPayLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-label="ZanoPay Logo"
      >
        <defs>
          <linearGradient id="zanoPayGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#0B0F19" />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          stroke="url(#zanoPayGrad)"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M18 20H46L22 44H46"
          stroke="url(#zanoPayGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="20" r="3.5" fill="#38BDF8" />
        <circle cx="18" cy="44" r="3.5" fill="#A855F7" />
      </svg>
      {showText && (
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight text-white">
            Zano<span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">Pay</span>
          </span>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-indigo-300">
            Merchant
          </span>
        </div>
      )}
    </div>
  );
}
