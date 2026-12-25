import type { Metadata } from "next";
import { Article } from "@/components/pages/Article";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of use (ব্যবহারের শর্ত)", description: `The rules for using ${SITE.name}.`, alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <Article
      title={["Terms of use", "ব্যবহারের শর্ত"]}
      sections={[
        { heading: ["Using the tools", "টুল ব্যবহার"], body: [["You may use the tools for personal and business work, free of charge. Only work with files you own or have permission to use, and do not use the tools to break the law, forge documents or mislead people.", "ব্যক্তিগত ও ব্যবসার কাজে টুলগুলো বিনামূল্যে ব্যবহার করতে পারবেন। শুধু নিজের বা অনুমতি আছে এমন ফাইল ব্যবহার করুন। আইন ভাঙা, ডকুমেন্ট জাল করা বা কাউকে বিভ্রান্ত করার কাজে ব্যবহার করবেন না।"]] },
        { heading: ["Check your results", "ফলাফল মিলিয়ে নিন"], body: [["The tools are provided as they are, without a guarantee. Keep your original files. Calculators for loans, zakat, health, land and exam results give estimates; confirm important figures with the right office or expert.", "টুলগুলো যেমন আছে তেমনই দেওয়া, কোনো নিশ্চয়তা নেই। আসল ফাইল রেখে দিন। লোন, যাকাত, স্বাস্থ্য, জমি ও পরীক্ষার ফলের হিসাব আনুমানিক; গুরুত্বপূর্ণ হিসাব সংশ্লিষ্ট অফিস বা বিশেষজ্ঞের কাছে মিলিয়ে নিন।"]] },
        { heading: ["Responsibility", "দায়"], body: [["As far as the law allows, we are not responsible for loss caused by using the site.", "আইন যতটুকু অনুমতি দেয়, সাইট ব্যবহারের কারণে হওয়া ক্ষতির জন্য আমরা দায়ী নই।"]] },
        { heading: ["Changes", "পরিবর্তন"], body: [["Tools and these terms may change. The version on this page is the current one.", "টুল ও শর্ত বদলাতে পারে। এই পেজে যা আছে সেটিই বর্তমান।"]] },
      ]}
    />
  );
}
