import type { Metadata } from "next";
import { Article } from "@/components/pages/Article";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About (আমাদের সম্পর্কে)", description: `What ${SITE.name} is and how it works.`, alternates: { canonical: "/about" } };

export default function Page() {
  return (
    <Article
      title={[`About ${SITE.name}`, `${SITE.name} সম্পর্কে`]}
      sections={[
        { body: [["This site collects the small jobs people do every week: shrinking a photo for a form, joining two PDFs, turning Bijoy text into Unicode, checking an age for a job circular.", "প্রতি সপ্তাহে যে ছোট কাজগুলো লাগে সেগুলো এখানে এক জায়গায় আছে: ফর্মের জন্য ছবি ছোট করা, দুটি PDF জোড়া দেওয়া, বিজয় লেখা ইউনিকোড করা, চাকরির সার্কুলারের তারিখে বয়স দেখা।"]] },
        { heading: ["Your files stay with you", "আপনার ফাইল আপনার কাছেই থাকে"], body: [["Most online tools upload your file to a server. Here your own browser does the work, so photos and documents are not sent to us. Some tools download a program or language data first, and the YouTube thumbnail tool loads pictures from YouTube.", "বেশিরভাগ অনলাইন টুল আপনার ফাইল সার্ভারে পাঠায়। এখানে কাজটি আপনার ব্রাউজারই করে, তাই ছবি বা ডকুমেন্ট আমাদের কাছে আসে না। কিছু টুল আগে প্রোগ্রাম বা ভাষার ডেটা নামায়, আর ইউটিউব থাম্বনেইল টুল ইউটিউব থেকে ছবি আনে।"]] },
        { heading: ["How it is paid for", "খরচ কীভাবে চলে"], body: [["The tools are free. The site may show ads to cover its costs.", "টুলগুলো ফ্রি। খরচ চালাতে সাইটে বিজ্ঞাপন থাকতে পারে।"]] },
      ]}
    />
  );
}
