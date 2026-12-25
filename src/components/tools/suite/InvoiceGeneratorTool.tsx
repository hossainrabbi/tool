"use client";

import React, { useRef, useState } from "react";
import { useConfirm } from "@/components/shared/Confirm";
import { NumberInput } from "@/components/tools/digit-input";
import { ImagePlus, Plus, Printer, Save, Trash2, X } from "lucide-react";
import { DatePicker } from "@/components/tools/date-picker";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { takaFormat } from "@/lib/calculators";
import { todayIso } from "@/lib/dates";
import { loadImageElement } from "@/lib/image-utils";
import { useI18n } from "@/lib/i18n/context";
import { numberToBanglaWords, numberToEnglishWords } from "@/lib/number-to-bangla-words";

const SHOP_KEY = "utilbox-invoice-shop";

interface Shop {
  name: string;
  address: string;
  phone: string;
  logo?: string;
}

function readShop(): Shop {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SHOP_KEY) ?? "null") as Partial<Shop> | null;
    if (saved) return { name: saved.name ?? "", address: saved.address ?? "", phone: saved.phone ?? "", logo: saved.logo };
  } catch {
    // Storage is blocked or holds something else
  }
  return { name: "", address: "", phone: "" };
}

const num = (s: string) => Math.max(0, Number(s) || 0);

export function InvoiceGeneratorTool() {
  const L = useL();
  const { locale } = useI18n();
  const confirm = useConfirm();
  const [shop, setShop] = useState<Shop>(readShop);
  const [info, setInfo] = useState(() => ({ no: "INV-001", date: todayIso(), customer: "", customerInfo: "", note: "" }));
  const [items, setItems] = useState([{ id: 1, name: "", qty: "1", price: "" }]);
  const [tax, setTax] = useState("");
  const [discount, setDiscount] = useState("");
  const [paid, setPaid] = useState("");
  const [saved, setSaved] = useState<"yes" | "failed" | null>(null);
  const logoInput = useRef<HTMLInputElement | null>(null);

  const subtotal = items.reduce((s, i) => s + num(i.qty) * num(i.price), 0);
  const off = Math.min(subtotal, num(discount));
  const taxAmount = ((subtotal - off) * num(tax)) / 100;
  const total = Math.round((subtotal - off + taxAmount) * 100) / 100;
  const due = total - num(paid);
  const money = (n: number) => <>৳<BnNumber value={takaFormat(n, Math.abs(n % 1) > 0.004 ? 2 : 0)} /></>;
  const setItem = (id: number, patch: Partial<(typeof items)[number]>) => setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const save = () => {
    try {
      window.localStorage.setItem(SHOP_KEY, JSON.stringify(shop));
      setSaved("yes");
    } catch {
      setSaved("failed");
    }
    setTimeout(() => setSaved(null), 2500);
  };

  const addLogo = async (file: File) => {
    try {
      const img = await loadImageElement(blobUrl(file));
      const k = Math.min(1, 320 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      setShop((s) => ({ ...s, logo: canvas.toDataURL("image/png") }));
    } catch {
      setSaved("failed");
    }
  };

  // On paper the fields look like plain text and empty ones disappear.
  const field = "h-9 print:h-auto print:border-0 print:bg-transparent print:p-0 print:shadow-none print:placeholder:text-transparent";
  const grid = "grid grid-cols-[1fr_4rem_5.5rem_2rem] sm:grid-cols-[1fr_5rem_7rem_7rem_2rem] print:grid-cols-[1fr_5rem_7rem_7rem] items-center gap-2";
  const text = (value: string, onChange: (v: string) => void, label: string, className = "") => (
    <Input value={value} aria-label={label} placeholder={label} onChange={(e) => onChange(e.target.value)} className={`${field} ${className}`} />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={save} className="gap-1.5"><Save className="size-4" />{L("Remember my shop", "দোকানের তথ্য মনে রাখুন")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => logoInput.current?.click()} className="gap-1.5"><ImagePlus className="size-4" />{L("Logo", "লোগো")}</Button>
          <input ref={logoInput} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void addLogo(f); }} />
          <span role="status" className="text-xs text-muted-foreground">{saved === "yes" ? L("Saved on this device", "এই ডিভাইসে সেভ হয়েছে") : saved === "failed" ? L("That did not work", "কাজ হয়নি") : ""}</span>
        </div>
        <Button type="button" onClick={() => window.print()} className="gap-1.5"><Printer className="size-4" />{L("Print or save as PDF", "প্রিন্ট বা PDF সেভ")}</Button>
      </div>

      <div data-print-area className="space-y-6 rounded-2xl border border-border bg-card shadow-lift p-4 sm:p-8 print:border-0 print:p-0">
        <div className="grid gap-6 border-b border-border pb-6 sm:grid-cols-2 print:grid-cols-2">
          <div className="space-y-2">
            {shop.logo && (
              <div className="relative w-fit">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shop.logo} alt={shop.name} className="max-h-16 max-w-40" />
                <button type="button" aria-label={L("Remove logo", "লোগো সরান")} onClick={() => confirm(L("Remove the logo?", "লোগোটি মুছবেন?"), () => setShop({ ...shop, logo: undefined }))} className="absolute -right-3 -top-3 grid size-6 cursor-pointer place-items-center rounded-full border border-border bg-card print:hidden"><X className="size-3" /></button>
              </div>
            )}
            {text(shop.name, (name) => setShop({ ...shop, name }), L("Your shop name", "দোকানের নাম"), "text-lg font-bold")}
            {text(shop.address, (address) => setShop({ ...shop, address }), L("Address", "ঠিকানা"))}
            {text(shop.phone, (phone) => setShop({ ...shop, phone }), L("Phone", "ফোন"))}
          </div>
          <div className="space-y-2 sm:text-right print:text-right">
            <h2 className="font-display text-2xl font-bold">{L("Invoice", "ক্যাশ মেমো")}</h2>
            {text(info.no, (no) => setInfo({ ...info, no }), L("Invoice number", "মেমো নম্বর"), "sm:text-right print:text-right")}
            <DatePicker value={info.date} aria-label={L("Date", "তারিখ")} onChange={(date) => setInfo({ ...info, date })} className="print:hidden" />
            <p className="hidden print:block"><BnNumber value={info.date.split("-").reverse().join("/")} /></p>
            {text(info.customer, (customer) => setInfo({ ...info, customer }), L("Customer name", "ক্রেতার নাম"), "sm:text-right print:text-right")}
            {text(info.customerInfo, (customerInfo) => setInfo({ ...info, customerInfo }), L("Customer phone or address", "ক্রেতার ফোন বা ঠিকানা"), "sm:text-right print:text-right")}
          </div>
        </div>

        <div className="space-y-2">
          <div className={`${grid} text-xs font-semibold text-muted-foreground`}>
            <span>{L("Item", "বিবরণ")}</span><span className="text-right">{L("Qty", "পরিমাণ")}</span><span className="text-right">{L("Price", "দর")}</span><span className="hidden text-right sm:block print:block">{L("Total", "মোট")}</span>
          </div>
          {items.map((i) => (
            <div key={i.id} className={grid}>
              {text(i.name, (name) => setItem(i.id, { name }), L("Product or service", "পণ্য বা সেবা"))}
              <NumberInput min={0} step="any" value={i.qty} aria-label={L("Quantity", "পরিমাণ")} onChange={(v) => setItem(i.id, { qty: v })} className={`${field} text-right`} />
              <NumberInput min={0} step="any" value={i.price} placeholder="0" aria-label={L("Price", "দর")} onChange={(v) => setItem(i.id, { price: v })} className={`${field} text-right`} />
              <span className="hidden text-right text-sm font-semibold sm:block print:block">{money(num(i.qty) * num(i.price))}</span>
              <button type="button" disabled={items.length === 1} aria-label={L("Remove item", "আইটেম সরান")} onClick={() => confirm(i.name ? L(`Remove "${i.name}"?`, `"${i.name}" মুছবেন?`) : L("Remove this item?", "আইটেমটি মুছবেন?"), () => setItems(items.filter((x) => x.id !== i.id)))} className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-destructive disabled:opacity-30 print:hidden"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setItems([...items, { id: Math.max(...items.map((i) => i.id)) + 1, name: "", qty: "1", price: "" }])} className="gap-1.5 print:hidden"><Plus className="size-4" />{L("Add item", "আইটেম যোগ করুন")}</Button>
        </div>

        <div className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2 print:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">{L("Amount in words", "টাকা কথায়")}</p>
            <p className="text-sm font-semibold">{locale === "bn" ? numberToBanglaWords(total) : numberToEnglishWords(total)}</p>
            {text(info.note, (note) => setInfo({ ...info, note }), L("Note", "নোট"))}
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">{L("Subtotal", "উপমোট")}</dt><dd>{money(subtotal)}</dd></div>
            {([[L("Discount (৳)", "ছাড় (৳)"), discount, setDiscount, off], [L("VAT (%)", "ভ্যাট (%)"), tax, setTax, taxAmount], [L("Paid (৳)", "জমা (৳)"), paid, setPaid, num(paid)]] as const).map(([label, value, set, amount], i) => (
              <div key={i} className={`flex items-center justify-between ${amount ? "" : "print:hidden"} ${i === 2 ? "order-last" : ""}`}>
                <dt className="text-muted-foreground">{label}{i === 1 && value ? <span className="hidden print:inline"> <BnNumber value={`${value}%`} /></span> : null}</dt>
                <dd><NumberInput min={0} step="any" value={value} placeholder="0" aria-label={label} onChange={set} className="h-8 w-28 text-right print:hidden" /><span className="hidden print:inline">{money(amount)}</span></dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-border pt-2 text-lg font-bold"><dt>{L("Total", "সর্বমোট")}</dt><dd>{money(total)}</dd></div>
            {num(paid) > 0 && <div className="flex justify-between font-semibold"><dt>{due >= 0 ? L("Due", "বাকি") : L("Change", "ফেরত")}</dt><dd>{money(Math.abs(due))}</dd></div>}
          </dl>
        </div>
      </div>
    </div>
  );
}
