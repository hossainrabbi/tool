"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { Field, Select } from "@/components/tools/form";
import { ErrorNote, Panel, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { saveAs } from "@/lib/download";
import { stripExtension } from "@/lib/image-utils";

type Row = Record<string, unknown>;

function toRows(data: unknown): Row[] {
  const list = Array.isArray(data) ? data : [data];
  return list.map((x) => (x && typeof x === "object" && !Array.isArray(x) ? (x as Row) : { value: x }));
}

/** Nested values would show as "[object Object]" in a sheet, so they are written as JSON. */
function flat(rows: Row[]): Row[] {
  return rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v && typeof v === "object" && !(v instanceof Date) ? JSON.stringify(v) : v])));
}

export function DataConverterTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [sheets, setSheets] = useState<Array<{ name: string; rows: Row[] }>>([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const load = async (next: File[]) => {
    setFiles(next);
    setSheets([]);
    setActive(0);
    setError(null);
    const file = next[0];
    if (!file) return;
    try {
      let found: Array<{ name: string; rows: Row[] }>;
      if (/\.json$/i.test(file.name)) {
        found = [{ name: "JSON", rows: toRows(JSON.parse((await file.text()).replace(/^\uFEFF/, ""))) }];
      } else {
        const XLSX = await import("xlsx");
        // Text files are read as UTF-8 and kept as typed: 01712345678 must not lose its zero.
        const wb = /\.(csv|tsv|txt)$/i.test(file.name)
          ? XLSX.read(await file.text(), { type: "string", raw: true })
          : XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
        found = wb.SheetNames.map((name) => ({ name, rows: XLSX.utils.sheet_to_json<Row>(wb.Sheets[name], { defval: "" }) }));
      }
      found = found.filter((s) => s.rows.length > 0);
      if (found.length === 0) return setError(L("No rows were found in this file.", "এই ফাইলে কোনো সারি পাওয়া যায়নি।"));
      setSheets(found);
    } catch {
      setError(L("This file could not be read. Check that it is a valid CSV, JSON or Excel file.", "ফাইলটি পড়া যায়নি। সঠিক CSV, JSON বা Excel ফাইল কিনা দেখুন।"));
    }
  };

  const rows = sheets[active]?.rows ?? [];
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const base = files[0] ? stripExtension(files[0].name) : "data";

  const save = async (type: "csv" | "json" | "xlsx") => {
    if (type === "json") return saveAs(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }), `${base}.json`);
    const XLSX = await import("xlsx");
    const sheet = XLSX.utils.json_to_sheet(flat(rows));
    if (type === "csv") {
      // Excel needs the byte order mark to show Bangla text correctly.
      return saveAs(new Blob(["\uFEFF", XLSX.utils.sheet_to_csv(sheet)], { type: "text/csv;charset=utf-8" }), `${base}.csv`);
    }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Sheet1");
    saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${base}.xlsx`);
  };
  const show = (v: unknown) => (v instanceof Date ? v.toLocaleDateString() : v && typeof v === "object" ? JSON.stringify(v) : String(v ?? ""));

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={load} accept=".csv,.tsv,.json,.xlsx,.xls" multiple={false} showPreviews={false} title={L("Drop a CSV, JSON or Excel file", "CSV, JSON বা Excel ফাইল দিন")} />
      <ErrorNote>{error}</ErrorNote>
      {rows.length > 0 && (
        <Panel>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-4">
              {sheets.length > 1 && <Field label={L("Sheet", "শিট")}><Select value={active} onChange={setActive} options={sheets.map((s, i) => ({ value: i, label: s.name }))} className="min-w-40" /></Field>}
              <p className="text-sm text-muted-foreground"><BnNumber value={rows.length} /> {L("rows", "টি সারি")}, <BnNumber value={columns.length} /> {L("columns", "টি কলাম")}</p>
            </div>
            <div className="flex gap-2">{(["csv", "json", "xlsx"] as const).map((t) => <Button key={t} type="button" size="sm" variant="outline" onClick={() => save(t)} className="gap-1.5"><Download className="size-3.5" />{t === "xlsx" ? "Excel" : t.toUpperCase()}</Button>)}</div>
          </div>
          <div className="max-h-96 overflow-auto rounded-lg border border-border">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-muted"><tr>{columns.map((c) => <th key={c} className="whitespace-nowrap border-b border-border px-3 py-2 font-semibold">{c}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">{rows.slice(0, 100).map((r, i) => <tr key={i}>{columns.map((c) => <td key={c} className="max-w-72 truncate whitespace-nowrap px-3 py-2">{show(r[c])}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {rows.length > 100 && <p className="text-xs text-muted-foreground">{L("Showing the first 100 rows. Downloads include all of them.", "প্রথম ১০০ সারি দেখানো হচ্ছে। ডাউনলোডে সব থাকবে।")}</p>}
        </Panel>
      )}
    </div>
  );
}
