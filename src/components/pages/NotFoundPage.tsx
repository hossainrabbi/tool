import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/shared/T";
import { ToolGridByIds } from "@/components/tools/ToolGridByIds";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-20 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl"><T en="This page does not exist" bn="এই পেজটি নেই" /></h1>
      <p className="mt-3 text-lg text-muted-foreground"><T en="The address may have changed. Try one of these tools, or " bn="ঠিকানা বদলে গিয়ে থাকতে পারে। নিচের টুলগুলো দেখুন, অথবা " /><Link href="/" className="font-semibold text-primary underline"><T en="see all of them" bn="সব টুল দেখুন" /></Link>.</p>
      <div className="mt-10"><ToolGridByIds ids={["image-compressor", "pdf-editor", "bijoy-unicode", "image-to-pdf", "age-calculator", "qr-generator"]} /></div>
    </div>
  );
}
