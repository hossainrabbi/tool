import React from "react";

/** An open box with a tile dropping in. The same drawing is in app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#2638ff" />
      <path d="M8 13v5.5a5.5 5.5 0 0 0 5.5 5.5h5a5.5 5.5 0 0 0 5.5-5.5V13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <rect x="12.2" y="6.6" width="7.6" height="7.6" rx="2" fill="#ffc53a" transform="rotate(14 16 10.4)" />
    </svg>
  );
}
