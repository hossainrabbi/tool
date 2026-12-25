import React from "react";

type Art = { className?: string };

/** A river evening: the sample photo used across the demos. */
export function RiverArt({ className }: Art) {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="river-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffb25e" /><stop offset="1" stopColor="#ffe3a8" /></linearGradient>
        <linearGradient id="river-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f2a765" /><stop offset="1" stopColor="#2f6d8c" /></linearGradient>
      </defs>
      <path fill="url(#river-sky)" d="M0 0h400v150H0z" />
      <circle cx="286" cy="104" r="34" fill="#fff3d1" />
      <path fill="#d98a63" d="M0 128c50-26 92-20 140-6s92 4 142-4 84-8 118 4v34H0z" />
      <path fill="#7a5a5e" d="M0 142c40-14 86-10 128 0s110 6 162-2 80-2 110 2v16H0z" />
      <path fill="url(#river-water)" d="M0 154h400v106H0z" />
      <path fill="#ffe9bd" opacity=".75" d="M262 162h50v4h-50zM252 175h68v4h-68zM266 188h42v4h-42zM246 203h82v4h-82z" />
      <path fill="#1f3a4d" d="M70 196c44 20 118 22 178-4-10 28-32 40-84 40s-82-14-94-36z" />
      <path fill="#8f3b2e" d="M112 203c2-26 20-34 44-34s42 8 46 32c-30 8-62 9-90 2z" />
      <path fill="#c65a3f" d="M112 203c2-26 20-34 44-34-20 6-26 20-26 38-6-1-12-2-18-4z" />
      <path stroke="#1f3a4d" strokeWidth="4" strokeLinecap="round" d="M232 150l-14 72" />
      <circle cx="226" cy="150" r="8" fill="#1f3a4d" /><path fill="#1f3a4d" d="M218 160h16l5 34h-26z" />
      <path fill="#22453a" d="M0 260V120c18 10 26 34 24 60 14-8 30-2 36 14-18-2-28 8-30 24s-2 30-2 42z" />
    </svg>
  );
}

/** Head and shoulders, drawn without a background so one can be placed behind it. */
export function PersonArt({ className }: Art) {
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
      <path fill="#182253" d="M52 96c-8-52 18-76 50-76s56 26 48 78c-2 30 2 52 10 66H44c8-16 12-38 8-68z" />
      <path fill="#a8623f" d="M82 134h38v40c0 14-38 14-38 0z" />
      <path fill="#8a4c30" d="M82 146c12 14 28 14 38 0v14c-10 12-28 12-38 0z" />
      <path fill="#0b7a5c" d="M14 240c2-44 26-62 66-72 10 16 32 16 42 0 40 10 62 28 64 72z" />
      <path fill="#075c45" d="M122 168c40 10 62 28 64 72h-40c2-30-6-54-24-72z" />
      <path fill="#ffc53a" d="M76 169c14 26 36 26 50 0l8 3c-16 38-50 38-66 0z" />
      <ellipse cx="101" cy="96" rx="36" ry="45" fill="#c67c55" />
      <path fill="#b06a46" d="M116 55c26 12 28 66-8 85 40 4 40-78 8-85z" />
      <path fill="#182253" d="M62 90c2-40 20-52 42-52 20 0 34 14 36 50-14-6-26-16-32-30-8 16-24 28-46 32z" />
      <g fill="none" stroke="#3b1f16" strokeWidth="3" strokeLinecap="round">
        <path d="M80 98c3-4 9-4 12 0M110 98c3-4 9-4 12 0M90 120c7 6 15 6 22 0" />
      </g>
      <circle cx="101" cy="78" r="3" fill="#cf1d3b" />
    </svg>
  );
}

/** Lines of text on a sheet of paper. */
export function PaperArt({ className, accent = "#cf1d3b", children }: Art & { accent?: string; children?: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 156" className={className} aria-hidden="true">
      <path fill="#fff" d="M8 0h76l36 36v112a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" />
      <path fill="#d5d9e6" d="M84 0l36 36H92a8 8 0 0 1-8-8z" />
      <rect x="14" y="20" width="44" height="9" rx="3" fill={accent} />
      <path fill="#dde0eb" d="M14 48h92v6H14zM14 62h84v6H14zM14 76h92v6H14zM14 90h60v6H14z" />
      {children}
    </svg>
  );
}

export function WaveArt({ className }: Art) {
  const bars = [18, 34, 52, 30, 64, 88, 58, 40, 72, 96, 66, 44, 80, 54, 28, 46, 70, 38, 24, 42, 60, 32, 16];
  return (
    <svg viewBox="0 0 276 100" className={className} aria-hidden="true">
      {bars.map((h, i) => <rect key={i} data-bar x={i * 12} y={50 - h / 2} width="7" height={h} rx="3.5" fill="currentColor" opacity={i < 13 ? 1 : 0.35} />)}
    </svg>
  );
}
