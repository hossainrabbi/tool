"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { ErrorNote, Field, Panel, Segmented, Select, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { contrastRatio, parseColor } from "@/lib/color";
import { dataUrlToBlob, saveAs } from "@/lib/download";
import { wifiPayload } from "@/lib/text";

type Mode = "url" | "text" | "wifi" | "phone" | "whatsapp" | "email";

export function QrGeneratorTool() {
  const L = useL();
  const [mode, setMode] = useState<Mode>("url");
  const [v, setV] = useState({ url: "https://example.com", text: "", phone: "", whatsapp: "", message: "", email: "", subject: "", ssid: "", password: "" });
  const [security, setSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [fg, setFg] = useState("#0c0f1d");
  const [bg, setBg] = useState("#ffffff");
  const [size, setSize] = useState("1024");
  const [made, setMade] = useState<{ for: string; url: string } | null>(null);

  const digits = v.whatsapp.replace(/\D/g, "").replace(/^0(?=1\d{9}$)/, "880");
  const payload = {
    url: v.url.trim() && !/^[a-z][a-z\d+.-]*:/i.test(v.url.trim()) ? `https://${v.url.trim()}` : v.url.trim(),
    text: v.text,
    phone: v.phone.trim() && `tel:${v.phone.replace(/[^\d+]/g, "")}`,
    whatsapp: digits && `https://wa.me/${digits}${v.message ? `?text=${encodeURIComponent(v.message)}` : ""}`,
    email: v.email.trim() && `mailto:${v.email.trim()}${v.subject ? `?subject=${encodeURIComponent(v.subject)}` : ""}`,
    wifi: v.ssid && wifiPayload(security, v.ssid, v.password),
  }[mode];

  const key = JSON.stringify([payload, size, fg, bg]);
  useEffect(() => {
    if (!payload) return;
    let stale = false;
    QRCode.toDataURL(payload, { width: Number(size), margin: 3, color: { dark: fg, light: bg } }).then(
      (url) => !stale && setMade({ for: key, url }),
      () => !stale && setMade({ for: key, url: "" })
    );
    return () => {
      stale = true;
    };
  }, [payload, size, fg, bg, key]);

  const image = payload ? made?.url : "";
  const tooLong = Boolean(payload && made?.for === key && !made.url);
  const [f, b] = [parseColor(fg), parseColor(bg)];
  const weak = f && b && contrastRatio(f, b) < 3;

  const field = (k: keyof typeof v, label: string, placeholder = "") => (
    <Field label={label}><Input value={v[k]} placeholder={placeholder} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Panel className="h-fit min-w-0">
        <Segmented value={mode} onChange={setMode} options={[
          { id: "url", label: L("Link", "লিংক") }, { id: "text", label: L("Text", "লেখা") }, { id: "wifi", label: "Wi-Fi" },
          { id: "phone", label: L("Phone", "ফোন") }, { id: "whatsapp", label: "WhatsApp" }, { id: "email", label: L("Email", "ইমেইল") },
        ]} />
        {mode === "url" && field("url", L("Website link", "ওয়েবসাইট লিংক"), "https://example.com")}
        {mode === "text" && <Field label={L("Text", "লেখা")}><TextArea rows={4} value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} /></Field>}
        {mode === "phone" && field("phone", L("Phone number", "ফোন নম্বর"), "+8801700000000")}
        {mode === "whatsapp" && <>{field("whatsapp", L("WhatsApp number", "WhatsApp নম্বর"), "01700000000")}{field("message", L("Ready message (optional)", "তৈরি মেসেজ (ঐচ্ছিক)"))}</>}
        {mode === "email" && <>{field("email", L("Email address", "ইমেইল ঠিকানা"), "name@example.com")}{field("subject", L("Subject (optional)", "বিষয় (ঐচ্ছিক)"))}</>}
        {mode === "wifi" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {field("ssid", L("Network name", "নেটওয়ার্কের নাম"))}
            <Field label={L("Security", "সিকিউরিটি")}><Select value={security} onChange={(e) => setSecurity(e.target.value as typeof security)}><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">{L("No password", "পাসওয়ার্ড নেই")}</option></Select></Field>
            {security !== "nopass" && field("password", L("Password", "পাসওয়ার্ড"))}
          </div>
        )}
        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
          <Field label={L("Code color", "কোডের রঙ")}><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-border bg-transparent p-1" /></Field>
          <Field label={L("Background", "ব্যাকগ্রাউন্ড")}><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-border bg-transparent p-1" /></Field>
          <Field label={L("Image size", "ছবির সাইজ")}><Select value={size} onChange={(e) => setSize(e.target.value)}><option value="512">512 px</option><option value="1024">1024 px</option><option value="2048">2048 px</option></Select></Field>
        </div>
        {weak && <ErrorNote>{L("These colors are too close. Many phones will not scan this code.", "রঙ দুটি খুব কাছাকাছি। অনেক ফোন এই কোড স্ক্যান করতে পারবে না।")}</ErrorNote>}
        {tooLong && <ErrorNote>{L("This is too long for a QR code. Shorten the text.", "QR কোডের জন্য লেখা বেশি লম্বা। ছোট করুন।")}</ErrorNote>}
      </Panel>
      <Panel className="flex h-fit flex-col items-center gap-4 space-y-0">
        <div className="grid aspect-square w-full max-w-64 place-items-center overflow-hidden rounded-xl border border-border bg-muted/50 text-center text-xs text-muted-foreground">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image ? <img src={image} alt={L("Your QR code", "আপনার QR কোড")} className="size-full" /> : L("Fill in the form to see the code", "কোড দেখতে ঘর পূরণ করুন")}
        </div>
        <div className="grid w-full grid-cols-2 gap-2">
          <Button type="button" disabled={!image} className="gap-1.5" onClick={async () => { if (image) saveAs(await dataUrlToBlob(image), "qr-code.png"); }}><Download className="size-4" />PNG</Button>
          <Button type="button" variant="outline" disabled={!image} className="gap-1.5" onClick={async () => { if (payload) saveAs(new Blob([await QRCode.toString(payload, { type: "svg", margin: 3, color: { dark: fg, light: bg } })], { type: "image/svg+xml" }), "qr-code.svg"); }}><Download className="size-4" />SVG</Button>
        </div>
      </Panel>
    </div>
  );
}
