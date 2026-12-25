import {
  AudioLines, Binary, Braces, Cake, Calculator, CalendarRange, CaseSensitive, Clock, Coins, Crop, Droplets, Eraser,
  FileImage, FilePenLine, FileSearch, FileSpreadsheet, FileText, Film, Fingerprint, Frame, GitCompare, GraduationCap,
  HandCoins, Hash, HeartPulse, IdCard, ImageDown, Images, KeyRound, Languages, Link, Link2, ListOrdered, LockKeyhole,
  Merge, Mic, Minimize2, MonitorUp, Music, Palette, Percent, PenLine, Pilcrow, Pipette, QrCode, Quote, Receipt, Regex,
  Ruler, Scaling, ScanFace, ScanText, Scissors, Share2, ShieldOff, Sparkles, Split, Stamp, Subtitles, Tags, Video,
  Volume2, VolumeX, Clapperboard, Image as ImageIcon, Code2, FileCode, Baseline, MonitorPlay,
  type LucideIcon,
} from "lucide-react";
import { MOVED_TOOLS } from "./moved-tools";
import { TOOL_AKA } from "./tool-aka";

export type ToolCategoryId = "image" | "pdf" | "media" | "text" | "calc" | "social" | "dev";
export type Localized = Record<"en" | "bn", string>;

export interface ToolCategory {
  id: ToolCategoryId;
  icon: LucideIcon;
  label: Localized;
  description: Localized;
}

export interface ToolDefinition {
  /** Also the address: /tools/<id> */
  id: string;
  category: ToolCategoryId;
  icon: LucideIcon;
  title: Localized;
  description: Localized;
  keywords: string;
  popular?: boolean;
  isNew?: boolean;
  /** How the tool handles data; decides the privacy note. Default: everything stays in the browser. */
  data?: "network" | "server";
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  { id: "image", icon: ImageIcon, label: { en: "Image", bn: "ছবি" }, description: { en: "Compress, resize, convert and clean up photos.", bn: "ছবি ছোট করুন, মাপ বদলান, রূপান্তর ও পরিষ্কার করুন।" } },
  { id: "pdf", icon: FileText, label: { en: "PDF", bn: "PDF" }, description: { en: "Edit, sign, join, split and shrink PDF files.", bn: "PDF এডিট, স্বাক্ষর, জোড়া, আলাদা ও ছোট করুন।" } },
  { id: "media", icon: Clapperboard, label: { en: "Video & audio", bn: "ভিডিও ও অডিও" }, description: { en: "Cut, convert and record without installing software.", bn: "সফটওয়্যার ছাড়াই কাটুন, রূপান্তর ও রেকর্ড করুন।" } },
  { id: "text", icon: Languages, label: { en: "Bangla & text", bn: "বাংলা ও লেখা" }, description: { en: "Convert Bijoy, count words and tidy up writing.", bn: "বিজয় রূপান্তর, শব্দ গণনা ও লেখা গোছানো।" } },
  { id: "calc", icon: Calculator, label: { en: "Calculators", bn: "ক্যালকুলেটর" }, description: { en: "Age, loans, land, GPA, zakat and everyday sums.", bn: "বয়স, লোন, জমি, জিপিএ, যাকাত ও দৈনন্দিন হিসাব।" } },
  { id: "social", icon: Share2, label: { en: "Social & sharing", bn: "সোশ্যাল ও শেয়ার" }, description: { en: "QR codes, captions, thumbnails and campaign links.", bn: "QR কোড, ক্যাপশন, থাম্বনেইল ও ক্যাম্পেইন লিংক।" } },
  { id: "dev", icon: Code2, label: { en: "Developer", bn: "ডেভেলপার" }, description: { en: "Format, encode, test and convert data.", bn: "ডেটা সাজান, এনকোড, পরীক্ষা ও রূপান্তর করুন।" } },
];

type Options = Pick<ToolDefinition, "popular" | "isNew" | "data">;
const tool = (
  category: ToolCategoryId,
  id: string,
  icon: LucideIcon,
  [en, bn]: [string, string],
  [den, dbn]: [string, string],
  keywords: string,
  options: Options = {}
): ToolDefinition => ({ id, category, icon, title: { en, bn }, description: { en: den, bn: dbn }, keywords, ...options });

const ALL_TOOLS: ToolDefinition[] = [
  // Image
  tool("image", "image-compressor", ImageDown, ["Image Compressor", "ছবির সাইজ কমান"], ["Make photos smaller in KB while they still look good.", "মান ঠিক রেখে ছবির KB কমান।"], "compress reduce size kb mb jpg png webp photo chobi choto", { popular: true }),
  tool("image", "remove-bg", Eraser, ["Background Remover", "ব্যাকগ্রাউন্ড রিমুভার"], ["Cut out the subject and get a transparent PNG.", "ছবির পেছনের অংশ মুছে স্বচ্ছ PNG নিন।"], "remove background transparent cutout bg", { popular: true }),
  tool("image", "passport-photo", ScanFace, ["Passport Photo Maker", "পাসপোর্ট ছবি মেকার"], ["Crop to passport or visa size and print many on one A4 page.", "পাসপোর্ট বা ভিসা সাইজে কেটে এক A4 পাতায় অনেকগুলো প্রিন্ট করুন।"], "passport visa photo stamp size a4 print 35x45", { popular: true }),
  tool("image", "bd-job-photo", IdCard, ["Job Application Photo & Signature", "চাকরির আবেদনের ছবি ও স্বাক্ষর"], ["Get the 300×300 photo and 300×80 signature that online forms ask for.", "অনলাইন ফর্মের ৩০০×৩০০ ছবি ও ৩০০×৮০ স্বাক্ষর তৈরি করুন।"], "teletalk bcs job signature 300x300 300x80 form chakri sakkhor", { popular: true }),
  tool("image", "image-converter", FileImage, ["Image Converter", "ইমেজ কনভার্টার"], ["Change photos between JPG, PNG, WebP and AVIF.", "JPG, PNG, WebP ও AVIF-এর মধ্যে ছবি বদলান।"], "convert jpg png webp avif format"),
  tool("image", "image-to-text", ScanText, ["Image to Text (OCR)", "ছবি থেকে লেখা (OCR)"], ["Copy Bangla and English text out of photos and scans.", "ছবি বা স্ক্যান থেকে বাংলা ও ইংরেজি লেখা কপি করুন।"], "ocr extract text scan bangla lekha photo", { isNew: true, popular: true }),
  tool("image", "image-resizer", Scaling, ["Image Resizer", "ছবির মাপ বদলান"], ["Set an exact width and height in pixels for many photos.", "একসাথে অনেক ছবির মাপ পিক্সেলে ঠিক করুন।"], "resize dimension pixel width height scale"),
  tool("image", "image-frame-crop", Frame, ["Crop & Frame for Social", "সোশ্যাল সাইজে ক্রপ ও ফ্রেম"], ["Fit photos to post, story and cover sizes.", "পোস্ট, স্টোরি ও কভার সাইজে ছবি বসান।"], "crop frame instagram facebook story square border"),
  tool("image", "bulk-watermark", Droplets, ["Photo Watermark", "ছবিতে ওয়াটারমার্ক"], ["Put your name or shop on many photos at once.", "একসাথে অনেক ছবিতে নাম বা লোগো বসান।"], "watermark logo text protect bulk batch"),
  tool("image", "color-palette-extractor", Palette, ["Color Palette from Image", "ছবির রঙের প্যালেট"], ["Find the main colors of a photo with HEX codes.", "ছবির প্রধান রঙগুলো HEX কোডসহ বের করুন।"], "color palette hex extract picker"),
  tool("image", "exif-inspector", FileSearch, ["Photo Info Viewer (EXIF)", "ছবির তথ্য দেখুন (EXIF)"], ["See the camera, date and GPS location hidden in a photo.", "ছবিতে লুকানো ক্যামেরা, তারিখ ও GPS অবস্থান দেখুন।"], "exif metadata gps location camera date"),
  tool("image", "remove-ai-label", ShieldOff, ["Image Metadata Remover", "ছবির মেটাডেটা রিমুভার"], ["Delete GPS, camera and software data before you share a photo.", "শেয়ার করার আগে ছবির GPS, ক্যামেরা ও সফটওয়্যারের তথ্য মুছুন।"], "remove metadata exif ai label c2pa privacy clean"),
  // PDF
  tool("pdf", "pdf-editor", FilePenLine, ["PDF Editor & Sign", "PDF এডিট ও স্বাক্ষর"], ["Add text, signatures and highlights, and arrange pages.", "লেখা, স্বাক্ষর ও হাইলাইট যোগ করুন, পৃষ্ঠা সাজান।"], "edit sign signature annotate highlight fill form rotate delete page", { popular: true }),
  tool("pdf", "pdf-merge", Merge, ["Merge PDF", "PDF জোড়া দিন"], ["Join several PDF files into one, in the order you choose.", "কয়েকটি PDF পছন্দের ক্রমে এক ফাইলে জোড়া দিন।"], "merge combine join pdf jora", { popular: true }),
  tool("pdf", "pdf-compress", Minimize2, ["Compress PDF", "PDF ছোট করুন"], ["Reduce the size of heavy PDFs and scans.", "বড় PDF ও স্ক্যান ফাইলের সাইজ কমান।"], "compress reduce size pdf kb mb"),
  tool("pdf", "image-to-pdf", FileImage, ["Image to PDF", "ছবি থেকে PDF"], ["Turn photos and scans into one tidy PDF.", "ছবি ও স্ক্যান থেকে একটি গোছানো PDF বানান।"], "jpg png to pdf photo scan convert", { popular: true }),
  tool("pdf", "pdf-to-jpg", Images, ["PDF to JPG", "PDF থেকে JPG"], ["Save every page of a PDF as a JPG or PNG image.", "PDF-এর প্রতিটি পৃষ্ঠা JPG বা PNG ছবি হিসেবে নিন।"], "pdf to image png jpg convert page", { isNew: true }),
  tool("pdf", "pdf-split", Split, ["Split PDF", "PDF আলাদা করুন"], ["Take out the pages you need or cut a file into parts.", "দরকারি পৃষ্ঠা বের করুন বা ফাইল ভাগ করুন।"], "split extract separate pages pdf"),
  tool("pdf", "pdf-stamp", Stamp, ["PDF Page Numbers & Watermark", "PDF পৃষ্ঠা নম্বর ও ওয়াটারমার্ক"], ["Number the pages or write a mark across them.", "পৃষ্ঠায় নম্বর বা আড়াআড়ি ওয়াটারমার্ক দিন।"], "page number watermark bates stamp confidential"),
  // Media
  tool("media", "video-compressor", Film, ["Video Compressor", "ভিডিও কম্প্রেসর"], ["Shrink a video so it is easy to send or upload.", "পাঠানো বা আপলোডের জন্য ভিডিও ছোট করুন।"], "compress video reduce size mp4 whatsapp", { popular: true }),
  tool("media", "video-to-audio", Music, ["Video to MP3", "ভিডিও থেকে MP3"], ["Take the sound out of a video as MP3 or WAV.", "ভিডিওর শব্দ MP3 বা WAV হিসেবে নিন।"], "mp4 to mp3 extract audio wav convert", { popular: true }),
  tool("media", "video-trimmer", Scissors, ["Trim Video", "ভিডিও কাটুন"], ["Keep only the part of a video you want.", "ভিডিওর শুধু দরকারি অংশটুকু রাখুন।"], "trim cut video clip"),
  tool("media", "video-to-gif", MonitorPlay, ["Video to GIF", "ভিডিও থেকে GIF"], ["Turn a short moment into a looping GIF.", "ছোট একটি মুহূর্তকে GIF বানান।"], "gif animation convert video", { isNew: true }),
  tool("media", "video-to-jpg", Images, ["Video to Photos", "ভিডিও থেকে ছবি"], ["Save still frames from a video as pictures.", "ভিডিও থেকে স্থির ছবি নিন।"], "frame screenshot video jpg extract"),
  tool("media", "mute-video", VolumeX, ["Mute Video", "ভিডিওর শব্দ মুছুন"], ["Remove the sound without losing picture quality.", "ছবির মান ঠিক রেখে শব্দ সরান।"], "mute remove audio sound video", { isNew: true }),
  tool("media", "audio-cutter", AudioLines, ["Audio Cutter", "অডিও কাটার"], ["Cut a song or recording, for example for a ringtone.", "গান বা রেকর্ডিং কাটুন, যেমন রিংটোনের জন্য।"], "cut trim mp3 ringtone song audio", { isNew: true }),
  tool("media", "audio-toolkit", Volume2, ["Audio Speed & Volume", "অডিওর গতি ও ভলিউম"], ["Speed up, slow down or make a recording louder.", "রেকর্ডিং দ্রুত, ধীর বা জোরে করুন।"], "audio speed volume louder slow fast normalize"),
  tool("media", "audio-recorder", Mic, ["Voice Recorder", "ভয়েস রেকর্ডার"], ["Record your microphone and save the file.", "মাইক্রোফোনে রেকর্ড করে ফাইল সেভ করুন।"], "record voice microphone audio"),
  tool("media", "screen-recorder", MonitorUp, ["Screen Recorder", "স্ক্রিন রেকর্ডার"], ["Record a tab, window or your whole screen.", "ট্যাব, উইন্ডো বা পুরো স্ক্রিন রেকর্ড করুন।"], "screen record capture video tutorial"),
  tool("media", "srt-converter", Subtitles, ["Subtitle Converter & Sync", "সাবটাইটেল কনভার্টার ও সিঙ্ক"], ["Change SRT and VTT files and fix their timing.", "SRT ও VTT ফাইল বদলান এবং সময় ঠিক করুন।"], "srt vtt subtitle caption sync shift"),
  // Text
  tool("text", "bijoy-unicode", Languages, ["Bijoy to Unicode Converter", "বিজয় ↔ ইউনিকোড কনভার্টার"], ["Convert SutonnyMJ text to Unicode Bangla and back.", "বিজয়ের লেখা ইউনিকোডে বদলান, আবার ইউনিকোড থেকে বিজয়েও।"], "bijoy unicode sutonnymj avro ansi bangla converter", { popular: true }),
  tool("text", "word-counter", FileText, ["Word Counter", "শব্দ গণনা"], ["Count words, letters and reading time in Bangla or English.", "বাংলা বা ইংরেজি লেখার শব্দ, অক্ষর ও পড়ার সময় গুনুন।"], "word character count letter sentence"),
  tool("text", "bangla-number-converter", Hash, ["Number to Bangla Words", "সংখ্যা থেকে কথায়"], ["Write taka amounts in words and switch between ১২৩ and 123.", "টাকার অঙ্ক কথায় লিখুন, ১২৩ ও 123 বদলান।"], "number to words taka kothay bangla digit cheque amount", { popular: true }),
  tool("text", "case-converter", CaseSensitive, ["Case Converter", "কেস কনভার্টার"], ["Switch to UPPERCASE, Title Case, camelCase and more.", "UPPERCASE, Title Case, camelCase ইত্যাদিতে বদলান।"], "uppercase lowercase title camel snake text case"),
  tool("text", "text-line-tools", ListOrdered, ["List Sorter & Duplicate Remover", "তালিকা সাজান ও ডুপ্লিকেট মুছুন"], ["Sort lines, remove repeats, and find and replace.", "লাইন সাজান, একই লাইন মুছুন, খুঁজে বদলান।"], "sort duplicate remove line list find replace shuffle", { isNew: true }),
  tool("text", "text-to-speech", Baseline, ["Text to Speech", "লেখা পড়ে শোনান"], ["Hear Bangla or English text read aloud.", "বাংলা বা ইংরেজি লেখা কণ্ঠে শুনুন।"], "tts speak voice read aloud bangla", { isNew: true }),
  tool("text", "text-diff", GitCompare, ["Text Compare", "লেখা তুলনা"], ["See which lines were added or removed between two texts.", "দুটি লেখার কোন লাইন যোগ বা বাদ হয়েছে দেখুন।"], "diff compare text difference checker"),
  tool("text", "lorem-ipsum", Pilcrow, ["Lorem Ipsum Generator", "নমুনা লেখা জেনারেটর"], ["Make placeholder text in Latin or Bangla.", "ল্যাটিন বা বাংলায় নমুনা লেখা তৈরি করুন।"], "lorem ipsum dummy placeholder text bangla", { isNew: true }),
  // Calculators
  tool("calc", "age-calculator", Cake, ["Age Calculator", "বয়স ক্যালকুলেটর"], ["Find exact age on any date, for example a job circular date.", "যেকোনো তারিখে সঠিক বয়স বের করুন, যেমন সার্কুলারের তারিখে।"], "age boyosh birthday date job circular", { popular: true }),
  tool("calc", "unit-converter", Ruler, ["Unit & Land Converter", "একক ও জমির মাপ"], ["Convert shotangsho, katha, bigha, bhori, feet, kg and more.", "শতাংশ, কাঠা, বিঘা, ভরি, ফুট, কেজি ইত্যাদি বদলান।"], "unit convert land katha bigha decimal shotangsho acre bhori length weight", { isNew: true, popular: true }),
  tool("calc", "bd-finance-calc", HandCoins, ["EMI, VAT & Discount Calculator", "কিস্তি, ভ্যাট ও ছাড়ের হিসাব"], ["Work out loan payments, VAT and sale prices in taka.", "লোনের কিস্তি, ভ্যাট ও ছাড়ের দাম টাকায় হিসাব করুন।"], "emi loan vat discount interest taka kisti"),
  tool("calc", "gpa-calculator", GraduationCap, ["GPA & CGPA Calculator", "জিপিএ ও সিজিপিএ"], ["Calculate SSC and HSC GPA or a university CGPA.", "SSC, HSC জিপিএ বা বিশ্ববিদ্যালয়ের সিজিপিএ বের করুন।"], "gpa cgpa ssc hsc result grade university", { isNew: true }),
  tool("calc", "invoice-generator", Receipt, ["Invoice & Cash Memo", "ইনভয়েস ও ক্যাশ মেমো"], ["Fill in a memo, then print it or save it as PDF.", "মেমো পূরণ করে প্রিন্ট বা PDF সেভ করুন।"], "invoice cash memo receipt bill shop print"),
  tool("calc", "percentage-calculator", Percent, ["Percentage Calculator", "শতাংশ ক্যালকুলেটর"], ["Find a percentage, a share, or an increase.", "শতাংশ, অংশ বা বৃদ্ধির হার বের করুন।"], "percent percentage increase marks shotokora", { isNew: true }),
  tool("calc", "date-difference", CalendarRange, ["Days Between Dates", "দুই তারিখের পার্থক্য"], ["Count days, weeks and working days between two dates.", "দুই তারিখের মাঝের দিন, সপ্তাহ ও কর্মদিবস গুনুন।"], "date difference days between working day", { isNew: true }),
  tool("calc", "zakat-calculator", Coins, ["Zakat Calculator", "যাকাত ক্যালকুলেটর"], ["Check nisab and work out 2.5% zakat in taka.", "নিসাব মিলিয়ে ২.৫% যাকাত টাকায় হিসাব করুন।"], "zakat nisab gold silver islam jakat", { isNew: true }),
  tool("calc", "bmi-calculator", HeartPulse, ["BMI Calculator", "বিএমআই ক্যালকুলেটর"], ["Check whether your weight suits your height.", "উচ্চতা অনুযায়ী ওজন ঠিক আছে কিনা দেখুন।"], "bmi weight height health ojon", { isNew: true }),
  // Social
  tool("social", "qr-generator", QrCode, ["QR Code Generator", "QR কোড জেনারেটর"], ["Make QR codes for links, Wi-Fi, WhatsApp and more.", "লিংক, Wi-Fi, WhatsApp ইত্যাদির QR কোড বানান।"], "qr code wifi link whatsapp phone", { popular: true }),
  tool("social", "youtube-thumbnail", Video, ["YouTube Thumbnail Downloader", "ইউটিউব থাম্বনেইল ডাউনলোডার"], ["Save the cover image of a YouTube video in HD.", "ইউটিউব ভিডিওর কভার ছবি HD-তে সেভ করুন।"], "youtube thumbnail cover download hd", { data: "network" }),
  tool("social", "bangla-quote-card", Quote, ["Quote Card Maker", "উক্তির কার্ড মেকার"], ["Turn a line of text into a post image, in Bangla or English.", "বাংলা বা ইংরেজি উক্তি দিয়ে পোস্টের ছবি বানান।"], "quote card bangla ukti post image facebook"),
  tool("social", "hashtag-formatter", Tags, ["Caption & Hashtag Formatter", "ক্যাপশন ও হ্যাশট্যাগ"], ["Keep line breaks and turn words into hashtags.", "লাইন ব্রেক ঠিক রাখুন, শব্দকে হ্যাশট্যাগ বানান।"], "hashtag caption instagram bio line break"),
  tool("social", "utm-link-builder", Link2, ["UTM Link Builder & Cleaner", "UTM লিংক বিল্ডার ও ক্লিনার"], ["Tag campaign links, or strip tracking from any link.", "ক্যাম্পেইন লিংকে ট্যাগ দিন বা ট্র্যাকিং সরান।"], "utm campaign link tracking clean fbclid"),
  tool("social", "og-preview", Share2, ["Link Preview & Meta Tags", "লিংক প্রিভিউ ও মেটা ট্যাগ"], ["See how a page looks when shared, and copy its tags.", "শেয়ার করলে পেজ কেমন দেখাবে দেখুন, ট্যাগ কপি করুন।"], "og open graph meta tag preview seo facebook"),
  // Developer
  tool("dev", "json-formatter", Braces, ["JSON Formatter", "JSON ফরম্যাটার"], ["Tidy up, check and minify JSON.", "JSON সাজান, যাচাই ও মিনিফাই করুন।"], "json format validate minify pretty", { popular: true }),
  tool("dev", "data-converter", FileSpreadsheet, ["CSV, JSON & Excel Converter", "CSV, JSON ও Excel কনভার্টার"], ["Move tables between CSV, JSON and Excel.", "টেবিল CSV, JSON ও Excel-এর মধ্যে বদলান।"], "csv json excel xlsx convert table data"),
  tool("dev", "password-generator", LockKeyhole, ["Password Generator", "পাসওয়ার্ড জেনারেটর"], ["Create strong random passwords on your device.", "নিজের ডিভাইসেই শক্তিশালী পাসওয়ার্ড বানান।"], "password random strong secure", { isNew: true }),
  tool("dev", "favicon-generator", Sparkles, ["Favicon Generator", "ফ্যাভিকন জেনারেটর"], ["Turn a logo into a full website icon pack.", "লোগো থেকে ওয়েবসাইটের সব আইকন বানান।"], "favicon ico icon website app manifest"),
  tool("dev", "base64-tool", Binary, ["Base64 Encode & Decode", "Base64 এনকোড ও ডিকোড"], ["Convert text to Base64 and back, Bangla included.", "বাংলাসহ যেকোনো লেখা Base64-এ বদলান ও ফেরান।"], "base64 encode decode"),
  tool("dev", "url-encoder", Link, ["URL Encode & Decode", "URL এনকোড ও ডিকোড"], ["Make text safe for links, or read a coded link.", "লিংকের জন্য লেখা এনকোড করুন বা ডিকোড করে পড়ুন।"], "url encode decode percent uri", { isNew: true }),
  tool("dev", "color-converter", Pipette, ["Color Converter & Contrast", "কালার কনভার্টার ও কনট্রাস্ট"], ["Convert HEX, RGB and HSL and check readability.", "HEX, RGB, HSL বদলান এবং পড়া যায় কিনা দেখুন।"], "color hex rgb hsl contrast wcag", { isNew: true }),
  tool("dev", "regex-tester", Regex, ["Regex Tester", "Regex টেস্টার"], ["Test JavaScript patterns with live highlighting.", "লাইভ হাইলাইটসহ JavaScript প্যাটার্ন পরীক্ষা করুন।"], "regex regular expression pattern match test"),
  tool("dev", "timestamp-converter", Clock, ["Unix Timestamp Converter", "Unix টাইমস্ট্যাম্প কনভার্টার"], ["Turn timestamps into dates and dates into timestamps.", "টাইমস্ট্যাম্প থেকে তারিখ, তারিখ থেকে টাইমস্ট্যাম্প।"], "unix timestamp epoch date time", { isNew: true }),
  tool("dev", "jwt-decoder", KeyRound, ["JWT Decoder", "JWT ডিকোডার"], ["Read the header and payload of a token.", "টোকেনের হেডার ও পেলোড পড়ুন।"], "jwt token decode header payload"),
  tool("dev", "uuid-generator", Fingerprint, ["UUID & Hash Generator", "UUID ও হ্যাশ জেনারেটর"], ["Create UUIDs and SHA hashes of text or files.", "UUID এবং লেখা বা ফাইলের SHA হ্যাশ বানান।"], "uuid guid sha256 hash checksum"),
  tool("dev", "markdown-preview", PenLine, ["Markdown Preview", "মার্কডাউন প্রিভিউ"], ["Write Markdown, see the result and copy HTML.", "মার্কডাউন লিখুন, ফল দেখুন, HTML কপি করুন।"], "markdown md html preview readme", { isNew: true }),
  tool("dev", "svg-cleaner", FileCode, ["SVG Cleaner", "SVG ক্লিনার"], ["Remove editor leftovers and make SVG code smaller.", "বাড়তি কোড সরিয়ে SVG ছোট করুন।"], "svg optimize minify clean"),
];

/** Needs a backend (DOWNLOADER_API_URL). Video downloaders are also risky for AdSense approval, so it is off by default. */
if (process.env.NEXT_PUBLIC_ENABLE_DOWNLOADER === "1") {
  ALL_TOOLS.push(
    tool("social", "social-video-downloader", Crop, ["Video Downloader", "ভিডিও ডাউনলোডার"], ["Save videos you own from a link.", "নিজের ভিডিও লিংক থেকে সেভ করুন।"], "download video facebook tiktok instagram", { data: "server" })
  );
}

export const TOOLS: readonly ToolDefinition[] = ALL_TOOLS;

const BY_ID = new Map(TOOLS.map((t) => [t.id, t]));

export function getTool(id: string): ToolDefinition | undefined {
  return BY_ID.get(MOVED_TOOLS[id] ?? id);
}
export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}
export function getCategory(id: string): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

/** Every word must appear somewhere; title matches come first. */
export function searchTools(query: string): ToolDefinition[] {
  const words = query.toLowerCase().normalize("NFC").split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...TOOLS];
  const scored = TOOLS.map((t) => {
    const title = `${t.title.en} ${t.title.bn}`.toLowerCase().normalize("NFC");
    const cat = getCategory(t.category);
    const rest = `${t.id} ${t.keywords} ${TOOL_AKA[t.id]?.join(" ") ?? ""} ${t.description.en} ${t.description.bn} ${cat?.label.en} ${cat?.label.bn}`.toLowerCase().normalize("NFC");
    let score = 0;
    let missed = 0;
    for (const w of words) {
      if (title.split(/\s+/).some((x) => x.startsWith(w))) score += 4;
      else if (title.includes(w)) score += 3;
      else if (rest.split(/\s+/).some((x) => x.startsWith(w))) score += 2;
      else if (rest.includes(w)) score += 1;
      else missed++;
    }
    return { t, missed, score: score && score + (t.popular ? 0.5 : 0) };
  });
  // Every word should match. If no tool has them all, half is enough: "bijoy theke unicode", "boyosh hisab".
  const allowed = scored.some((x) => x.missed === 0) ? 0 : words.length / 2;
  return scored.filter((x) => x.score > 0 && x.missed <= allowed).sort((a, b) => b.score - a.score).map((x) => x.t);
}
