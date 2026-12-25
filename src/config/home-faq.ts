import type { Localized } from "./tools";

/** Shown at the end of the home page and in its search-engine data. */
export const HOME_FAQ: Array<{ q: Localized; a: Localized }> = [
  {
    q: { en: "Are the tools really free?", bn: "টুলগুলো কি সত্যিই ফ্রি?" },
    a: { en: "Yes. There is no account to make, no trial and no watermark on your results. The site may show ads to cover its costs.", bn: "হ্যাঁ। অ্যাকাউন্ট খুলতে হয় না, ট্রায়াল নেই, ফলাফলে জলছাপও বসে না। খরচ চালাতে সাইটে বিজ্ঞাপন থাকতে পারে।" },
  },
  {
    q: { en: "Are my photos and PDFs uploaded anywhere?", bn: "আমার ছবি বা PDF কি কোথাও আপলোড হয়?" },
    a: { en: "No. Your own browser does the work, so your files never reach us. The YouTube thumbnail tool is different: it works from a link and loads the picture from YouTube.", bn: "না। কাজটি আপনার নিজের ব্রাউজারই করে, তাই ফাইল আমাদের কাছে আসে না। ইউটিউব থাম্বনেইল টুলটি আলাদা: সেটি লিংক দিয়ে চলে এবং ছবি ইউটিউব থেকে আনে।" },
  },
  {
    q: { en: "Does it work on a phone?", bn: "মোবাইলে কি চলে?" },
    a: { en: "Yes, in an up-to-date browser. Video tools need more memory, so long clips are easier on a computer. Recording the screen needs a computer.", bn: "হ্যাঁ, আপডেট করা ব্রাউজারে চলে। ভিডিওর টুলে মেমোরি বেশি লাগে, তাই লম্বা ভিডিও কম্পিউটারে করা সহজ। স্ক্রিন রেকর্ড করতে কম্পিউটার লাগবে।" },
  },
  {
    q: { en: "Why does a tool take longer the first time?", bn: "প্রথমবার কিছু টুলে সময় বেশি লাগে কেন?" },
    a: { en: "Background removal, text recognition and the video tools download a program or language data once. After that they start much faster.", bn: "ব্যাকগ্রাউন্ড সরানো, ছবি থেকে লেখা এবং ভিডিওর টুল প্রথমবার প্রোগ্রাম বা ভাষার ডেটা নামিয়ে নেয়। এরপর অনেক দ্রুত চালু হয়।" },
  },
  {
    q: { en: "How do I switch between English and Bangla?", bn: "বাংলা আর ইংরেজির মধ্যে কীভাবে বদলাব?" },
    a: { en: "Use the EN / বাংলা switch at the top of any page. Your choice is remembered on this device.", bn: "যেকোনো পেজের উপরে EN / বাংলা বাটন চাপুন। এই ডিভাইসে আপনার পছন্দ মনে থাকবে।" },
  },
];
