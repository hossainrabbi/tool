import type { Metadata } from "next";
import { Article } from "@/components/pages/Article";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact (যোগাযোগ)", description: `How to reach ${SITE.name}.`, alternates: { canonical: "/contact" } };

export default function Page() {
  const mail = SITE.contactEmail ? <a key="mail" href={`mailto:${SITE.contactEmail}`} className="font-semibold text-primary underline">{SITE.contactEmail}</a> : null;
  return (
    <Article
      title={["Contact", "যোগাযোগ"]}
      sections={[
        { body: [mail ? [<>Write to {mail}.</>, <>{mail} ঠিকানায় লিখুন।</>] : ["A contact address will be added here soon.", "শিগগিরই এখানে যোগাযোগের ঠিকানা দেওয়া হবে।"]] },
        { heading: ["Reporting a problem", "সমস্যা জানাতে"], body: [["Tell us which tool you used, what kind of file it was, and your phone or browser. Please do not send private documents.", "কোন টুল, কী ধরনের ফাইল এবং আপনার ফোন বা ব্রাউজারের নাম লিখুন। ব্যক্তিগত ডকুমেন্ট পাঠাবেন না।"]] },
      ]}
    />
  );
}
