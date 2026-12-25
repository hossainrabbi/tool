import React from "react";

type Doc = { className?: string };
const INK = "#14182a";
const SOFT = "#7a8094";
const RULE = "#e0e3ec";

const Sheet = ({ className, children }: Doc & { children: React.ReactNode }) => (
  <svg viewBox="0 0 210 280" className={className} aria-hidden="true" fontFamily="var(--font-figtree), sans-serif" fill={INK}>
    <path fill="#fff" d="M0 0h210v280H0z" />
    {children}
  </svg>
);
const Lines = ({ y, widths }: { y: number; widths: number[] }) => (
  <>{widths.map((w, i) => <rect key={i} x="18" y={y + i * 9} width={w} height="3" rx="1.5" fill="#d3d7e3" />)}</>
);

export function InvoiceDoc({ className }: Doc) {
  const rows: Array<[string, string, string]> = [["Logo design", "1", "8,000"], ["Business cards", "200", "3,000"], ["Shop banner", "2", "4,500"]];
  return (
    <Sheet className={className}>
      <path fill="#2638ff" d="M18 20h16v16H18z" />
      <text x="192" y="34" fontSize="17" fontWeight="700" textAnchor="end">Invoice</text>
      <g fontSize="7"><text x="18" y="60" fill={SOFT}>Bill to</text><text x="18" y="70" fontWeight="600">Rupali Traders</text><text x="192" y="60" fill={SOFT} textAnchor="end">Number</text><text x="192" y="70" fontWeight="600" textAnchor="end">INV-0042</text></g>
      <path fill="#f1f3f9" d="M18 86h174v16H18z" />
      <g fontSize="7" fontWeight="600"><text x="24" y="96.500">Item</text><text x="134" y="96.500" textAnchor="end">Qty</text><text x="186" y="96.500" textAnchor="end">Amount</text></g>
      {rows.map(([a, b, c], i) => (
        <g key={a} fontSize="7.500"><text x="24" y={117 + i * 19}>{a}</text><text x="134" y={117 + i * 19} textAnchor="end">{b}</text><text x="186" y={117 + i * 19} textAnchor="end">{c}</text><path stroke={RULE} strokeWidth=".7" d={`M18 ${124 + i * 19}h174`} /></g>
      ))}
      <text x="24" y="182" fontSize="9" fontWeight="700">Total</text><text x="186" y="182" fontSize="12" fontWeight="700" textAnchor="end">Tk 15,500</text>
      <Lines y={214} widths={[120, 96]} />
    </Sheet>
  );
}

/** `marked` adds the highlight and the signature that the PDF editor puts on a page. */
export function LetterDoc({ className, marked }: Doc & { marked?: boolean }) {
  return (
    <Sheet className={className}>
      <text x="18" y="38" fontSize="14" fontWeight="700">Rental agreement</text>
      <text x="18" y="52" fontSize="7" fill={SOFT}>House 12, Road 5, Dhanmondi, Dhaka</text>
      <Lines y={68} widths={[174, 168, 172, 110]} />
      {marked && <path data-mark fill="#ffd84d" opacity=".75" d="M15 112h150v13H15z" />}
      <text x="18" y="121" fontSize="8" fontWeight="600">Monthly rent is due by the 5th.</text>
      <Lines y={138} widths={[170, 174, 84]} />
      <path stroke={RULE} d="M18 194h76M116 194h76" /><g fontSize="7" fill={SOFT}><text x="18" y="205">Owner</text><text x="116" y="205">Tenant</text></g>
      <Lines y={226} widths={[150, 168, 96]} />
      {marked && <path data-sign pathLength="1" strokeDasharray="1" fill="none" stroke="#2638ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -44)" d="M122 230c5-14 13-22 14-15 1 6-9 15-7 17s9-13 13-12-3 10 1 10 6-9 9-9-1 8 2 8 6-6 9-7 2 6 6 5 7-4 14-6" />}
    </Sheet>
  );
}

export function ReportDoc({ className }: Doc) {
  const bars = [34, 46, 41, 58, 66, 82];
  return (
    <Sheet className={className}>
      <text x="18" y="38" fontSize="14" fontWeight="700">Sales report</text>
      <text x="18" y="52" fontSize="7" fill={SOFT}>January to June</text>
      {bars.map((h, i) => <rect key={i} x={20 + i * 29} y={158 - h} width="20" height={h} fill={i === 5 ? "#2638ff" : "#c3c9ee"} />)}
      <path stroke={INK} d="M18 158h174" />
      <g fontSize="7" fill={SOFT} textAnchor="middle">{["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, i) => <text key={m} x={30 + i * 29} y="169">{m}</text>)}</g>
      <Lines y={190} widths={[174, 166, 172, 170, 120]} />
    </Sheet>
  );
}
