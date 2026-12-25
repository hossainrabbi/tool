import { TOOL_AKA } from "./tool-aka";
import { TOOL_SEO } from "./tool-seo";
import { getTool, type Localized, type ToolDefinition } from "./tools";

export interface ToolContent {
  /** Other names people search with. */
  aka: string[];
  /** What the tool is for, in two or three sentences */
  about: Localized | null;
  steps: Localized[];
  faq: Array<{ q: Localized; a: Localized }>;
}

type Pair = [en: string, bn: string];
type Entry = { steps: Pair[]; faq: Array<[q: Pair, a: Pair]> };

const CONTENT: Record<string, Entry> = {
  "image-compressor": {
    steps: [["Drop one or more photos.", "এক বা একাধিক ছবি দিন।"], ["Set the quality, or a smaller width and height.", "মান ঠিক করুন, চাইলে দৈর্ঘ্য-প্রস্থও কমান।"], ["Compare the sizes and download.", "সাইজ মিলিয়ে ডাউনলোড করুন।"]],
    faq: [[["Which format gives the smallest file?", "কোন ফরম্যাটে ফাইল সবচেয়ে ছোট হয়?"], ["WebP is usually smaller than JPG at the same quality. Use JPG when a form or an old program does not accept WebP.", "একই মানে WebP সাধারণত JPG-এর চেয়ে ছোট। কোনো ফর্ম বা পুরনো সফটওয়্যার WebP না নিলে JPG ব্যবহার করুন।"]]],
  },
  "remove-bg": {
    steps: [["Drop a photo with a clear subject.", "স্পষ্ট মানুষ বা বস্তুর ছবি দিন।"], ["Wait while the model finds the edges.", "মডেল কিনারা খুঁজে বের করা পর্যন্ত অপেক্ষা করুন।"], ["Keep it transparent or add a color, then download.", "স্বচ্ছ রাখুন বা রঙ দিন, তারপর ডাউনলোড করুন।"]],
    faq: [[["Why is the first photo slow?", "প্রথম ছবিতে সময় বেশি লাগে কেন?"], ["Your browser downloads the model once, about 100 MB, so use Wi-Fi the first time if you can. Later photos start much faster.", "প্রথমবার ব্রাউজার প্রায় ১০০ MB-এর মডেল নামিয়ে নেয়, তাই সম্ভব হলে তখন Wi-Fi ব্যবহার করুন। পরের ছবিগুলো অনেক দ্রুত হয়।"]]],
  },
  "passport-photo": {
    steps: [["Drop a front-facing portrait.", "সামনে তাকানো একটি ছবি দিন।"], ["Pick the size and drag the face into place.", "সাইজ বেছে মুখ ঠিক জায়গায় টেনে আনুন।"], ["Download the A4 sheet and print it at 100%.", "A4 শিট নামিয়ে ১০০% সাইজে প্রিন্ট করুন।"]],
    faq: [[["What is the passport photo size in Bangladesh?", "বাংলাদেশে পাসপোর্ট ছবির মাপ কত?"], ["Printed passport photos are commonly 35 × 45 mm. Check the notice of the office you are applying to, because some ask for another size.", "প্রিন্ট করা পাসপোর্ট ছবি সাধারণত ৩৫ × ৪৫ মিমি। যেখানে আবেদন করছেন তাদের নোটিশ দেখে নিন, কোথাও অন্য মাপ চায়।"]], [["Why does my print come out smaller?", "প্রিন্টে ছবি ছোট আসে কেন?"], ["The printer is shrinking the page to fit. Choose Actual size or 100% in the print window.", "প্রিন্টার পাতা ছোট করে দিচ্ছে। প্রিন্ট উইন্ডোতে Actual size বা ১০০% বেছে নিন।"]]],
  },
  "bd-job-photo": {
    steps: [["Choose photo or signature.", "ছবি নাকি স্বাক্ষর তা বেছে নিন।"], ["Drop a picture from your phone.", "ফোনে তোলা ছবিটি দিন।"], ["Download the JPG and upload it to the form.", "JPG নামিয়ে ফর্মে আপলোড করুন।"]],
    faq: [[["What sizes do online job forms ask for?", "অনলাইন চাকরির ফর্মে কোন মাপ চায়?"], ["Many Teletalk forms ask for a 300 × 300 pixel photo under 100 KB and a 300 × 80 pixel signature under 60 KB. Read your circular first; use Other size if it differs.", "অনেক টেলিটক ফর্মে ৩০০ × ৩০০ পিক্সেলের ছবি (১০০ KB-এর কম) ও ৩০০ × ৮০ পিক্সেলের স্বাক্ষর (৬০ KB-এর কম) চায়। আগে সার্কুলার পড়ুন; ভিন্ন হলে অন্য সাইজ ব্যবহার করুন।"]], [["How should I photograph my signature?", "স্বাক্ষরের ছবি কীভাবে তুলব?"], ["Sign with a dark pen on plain white paper and take the photo in good light. Empty paper around the signature is cut off for you.", "সাদা কাগজে গাঢ় কলমে স্বাক্ষর করে ভালো আলোতে ছবি তুলুন। চারপাশের ফাঁকা কাগজ নিজে থেকেই কেটে যাবে।"]]],
  },
  "image-converter": {
    steps: [["Drop your images.", "ছবিগুলো দিন।"], ["Choose JPG, PNG, WebP or AVIF.", "JPG, PNG, WebP বা AVIF বেছে নিন।"], ["Download one by one or as a ZIP.", "একটি একটি করে বা ZIP হিসেবে নামান।"]],
    faq: [[["What happens to transparent areas in JPG?", "JPG করলে স্বচ্ছ অংশের কী হয়?"], ["JPG has no transparency, so those areas get a solid background. Choose PNG or WebP to keep them clear.", "JPG-তে স্বচ্ছতা নেই, তাই সেখানে একরঙা ব্যাকগ্রাউন্ড বসে। স্বচ্ছ রাখতে PNG বা WebP নিন।"]]],
  },
  "image-to-text": {
    steps: [["Drop a clear photo or scan.", "স্পষ্ট ছবি বা স্ক্যান দিন।"], ["Choose Bangla, English or both.", "বাংলা, ইংরেজি বা দুটোই বেছে নিন।"], ["Correct the text if needed, then copy it.", "দরকার হলে ঠিক করে লেখা কপি করুন।"]],
    faq: [[["How can I get better results?", "ভালো ফল পেতে কী করব?"], ["Use a straight, sharp photo of printed text in good light. Handwriting is often read wrongly.", "ছাপা লেখার সোজা ও পরিষ্কার ছবি ভালো আলোতে তুলুন। হাতের লেখা প্রায়ই ভুল পড়া হয়।"]]],
  },
  "image-resizer": {
    steps: [["Drop your images.", "ছবিগুলো দিন।"], ["Enter the pixels or pick a ready size.", "পিক্সেল লিখুন বা তৈরি মাপ বেছে নিন।"], ["Download the resized images.", "নতুন মাপের ছবি নামান।"]],
    faq: [[["Does making a photo larger improve it?", "ছবি বড় করলে কি মান বাড়ে?"], ["No. It adds pixels but no new detail, so large increases look soft.", "না। পিক্সেল বাড়ে কিন্তু নতুন কিছু যোগ হয় না, তাই বেশি বড় করলে ঝাপসা দেখায়।"]]],
  },
  "image-frame-crop": {
    steps: [["Drop your photos.", "ছবিগুলো দিন।"], ["Pick a post, story or cover shape.", "পোস্ট, স্টোরি বা কভার আকৃতি বেছে নিন।"], ["Crop to fill or add a frame, then download.", "ভরাট করে কাটুন বা ফ্রেম দিন, তারপর নামান।"]],
    faq: [[["Can I keep the whole photo in a square post?", "স্কয়ার পোস্টে পুরো ছবি রাখা যাবে?"], ["Yes. Use the fit option and the empty sides are filled with your background.", "যাবে। ফিট অপশন দিলে ফাঁকা পাশে আপনার ব্যাকগ্রাউন্ড বসে।"]]],
  },
  "bulk-watermark": {
    steps: [["Drop all your photos.", "সব ছবি একসাথে দিন।"], ["Write your name or shop.", "আপনার বা দোকানের নাম লিখুন।"], ["Set size and position, then download.", "সাইজ ও জায়গা ঠিক করে নামান।"]],
    faq: [[["Where should a watermark go?", "ওয়াটারমার্ক কোথায় দেব?"], ["A corner looks tidy but is easy to crop out. A light mark over the middle protects better.", "কোণায় দিলে সুন্দর দেখায় কিন্তু কেটে ফেলা সহজ। মাঝখানে হালকা করে দিলে সুরক্ষা বেশি।"]]],
  },
  "color-palette-extractor": {
    steps: [["Drop a photo or design.", "ছবি বা ডিজাইন দিন।"], ["See its main colors.", "প্রধান রঙগুলো দেখুন।"], ["Click a color to copy its code.", "কোড কপি করতে রঙে ক্লিক করুন।"]],
    faq: [[["How are the colors chosen?", "রঙ কীভাবে বাছাই হয়?"], ["Similar pixels are grouped, and the largest groups become the palette.", "কাছাকাছি রঙের পিক্সেল দলে ভাগ হয়, বড় দলগুলো দিয়ে প্যালেট তৈরি হয়।"]]],
  },
  "exif-inspector": {
    steps: [["Drop an original photo.", "আসল ছবিটি দিন।"], ["Read the camera, date and location.", "ক্যামেরা, তারিখ ও অবস্থান দেখুন।"], ["Save a clean copy if you want to share it.", "শেয়ার করতে চাইলে পরিষ্কার কপি নিন।"]],
    faq: [[["Why does my photo show no data?", "ছবিতে কোনো তথ্য দেখায় না কেন?"], ["WhatsApp, Facebook and screenshots usually strip this data. Try the original file from the camera.", "WhatsApp, Facebook বা স্ক্রিনশটে এই তথ্য সাধারণত থাকে না। ক্যামেরার আসল ফাইল দিয়ে দেখুন।"]]],
  },
  "remove-ai-label": {
    steps: [["Drop your images.", "ছবিগুলো দিন।"], ["Check what data was found.", "কী তথ্য পাওয়া গেছে দেখুন।"], ["Download copies without it.", "তথ্য ছাড়া কপি নামান।"]],
    faq: [[["Does this change how the picture looks?", "ছবির চেহারা কি বদলায়?"], ["No. Only the hidden data is removed. Visible marks and watermarks stay, and you should still say when an image was made with AI.", "না। শুধু লুকানো তথ্য মোছে। দৃশ্যমান চিহ্ন বা ওয়াটারমার্ক থেকে যায়, আর AI দিয়ে বানানো ছবি হলে তা জানানো উচিত।"]]],
  },
  "pdf-editor": {
    steps: [["Open a PDF.", "একটি PDF খুলুন।"], ["Add text, a signature, highlights or images.", "লেখা, স্বাক্ষর, হাইলাইট বা ছবি যোগ করুন।"], ["Arrange the pages and download.", "পৃষ্ঠা সাজিয়ে নামান।"]],
    faq: [[["Can I change text that is already in the PDF?", "PDF-এর পুরনো লেখা বদলানো যাবে?"], ["No. You can add new text on top, but existing text stays as it is.", "না। উপরে নতুন লেখা যোগ করা যায়, পুরনো লেখা একই থাকে।"]], [["Can I write Bangla on a PDF?", "PDF-এ বাংলা লেখা যাবে?"], ["Yes. Bangla text is placed as a sharp image, so letters join correctly on every device.", "যাবে। বাংলা লেখা পরিষ্কার ছবি হিসেবে বসে, তাই সব ডিভাইসে যুক্তাক্ষর ঠিক থাকে।"]]],
  },
  "pdf-merge": {
    steps: [["Drop two or more PDFs.", "দুই বা তার বেশি PDF দিন।"], ["Put them in the right order.", "ঠিক ক্রমে সাজান।"], ["Download the joined file.", "জোড়া দেওয়া ফাইল নামান।"]],
    faq: [[["Is there a limit on files?", "ফাইলের কোনো সীমা আছে?"], ["There is no fixed number. Very large files depend on the memory of your phone or computer.", "নির্দিষ্ট সংখ্যা নেই। খুব বড় ফাইল আপনার ফোন বা কম্পিউটারের মেমোরির উপর নির্ভর করে।"]]],
  },
  "pdf-compress": {
    steps: [["Drop a PDF.", "একটি PDF দিন।"], ["Choose light, medium or smallest.", "হালকা, মাঝারি বা সবচেয়ে ছোট বেছে নিন।"], ["Check the new size and download.", "নতুন সাইজ দেখে নামান।"]],
    faq: [[["Which level should I choose?", "কোন লেভেল নেব?"], ["Use Light when you need to copy or search the text. Use Medium or Smallest for scans, where pages are already pictures.", "লেখা কপি বা সার্চ করতে হলে হালকা নিন। স্ক্যান করা ফাইলে মাঝারি বা সবচেয়ে ছোট নিন, কারণ সেগুলো এমনিতেই ছবি।"]]],
  },
  "image-to-pdf": {
    steps: [["Drop your photos.", "ছবিগুলো দিন।"], ["Set the order, page size and margin.", "ক্রম, পাতার সাইজ ও মার্জিন ঠিক করুন।"], ["Create and download the PDF.", "PDF বানিয়ে নামান।"]],
    faq: [[["Will sideways phone photos be fixed?", "ফোনের কাত হওয়া ছবি কি সোজা হবে?"], ["Yes. The rotation saved by the phone is applied, and wide photos get a landscape page.", "হ্যাঁ। ফোনের সেভ করা রোটেশন মেনে সোজা হয়, আর চওড়া ছবি আড়াআড়ি পাতা পায়।"]]],
  },
  "pdf-to-jpg": {
    steps: [["Drop a PDF.", "একটি PDF দিন।"], ["Choose the quality and JPG or PNG.", "মান এবং JPG বা PNG বেছে নিন।"], ["Download single pages or a ZIP.", "আলাদা পৃষ্ঠা বা ZIP নামান।"]],
    faq: [[["Which quality is right for printing?", "প্রিন্টের জন্য কোন মান নেব?"], ["Choose 300 DPI. For sharing on a phone, 150 DPI is clear and much smaller.", "৩০০ DPI নিন। ফোনে শেয়ারের জন্য ১৫০ DPI-ই পরিষ্কার ও অনেক ছোট।"]]],
  },
  "pdf-split": {
    steps: [["Drop a PDF.", "একটি PDF দিন।"], ["Write the pages, such as 1-3, 5.", "পৃষ্ঠা লিখুন, যেমন ১-৩, ৫।"], ["Download the new file or ZIP.", "নতুন ফাইল বা ZIP নামান।"]],
    faq: [[["How do I take pages to the end of the file?", "শেষ পর্যন্ত পৃষ্ঠা কীভাবে নেব?"], ["Leave the end empty. For example, 8- means page 8 to the last page.", "শেষ সংখ্যাটি খালি রাখুন। যেমন ৮- মানে ৮ থেকে শেষ পৃষ্ঠা।"]]],
  },
  "pdf-stamp": {
    steps: [["Drop a PDF.", "একটি PDF দিন।"], ["Choose page numbers, a watermark or a code.", "পৃষ্ঠা নম্বর, ওয়াটারমার্ক বা কোড বেছে নিন।"], ["Download the marked file.", "চিহ্ন দেওয়া ফাইল নামান।"]],
    faq: [[["Can I skip the cover page?", "কভার পাতা বাদ দেওয়া যাবে?"], ["Yes. Write 2- in the pages box to start from page 2.", "যাবে। পৃষ্ঠার ঘরে ২- লিখলে ২য় পৃষ্ঠা থেকে শুরু হবে।"]]],
  },
  "video-compressor": {
    steps: [["Drop a video.", "একটি ভিডিও দিন।"], ["Choose how small it should be.", "কতটা ছোট হবে তা বেছে নিন।"], ["Wait for it to finish, then download.", "শেষ হলে নামান।"]],
    faq: [[["Why does it take time?", "সময় লাগে কেন?"], ["Your own device does the work instead of a server. Short clips and a computer are fastest; keep the tab open.", "সার্ভারের বদলে আপনার ডিভাইসেই কাজ হয়। ছোট ক্লিপ ও কম্পিউটারে দ্রুত হয়; ট্যাবটি খোলা রাখুন।"]]],
  },
  "video-to-audio": {
    steps: [["Drop one or more videos.", "এক বা একাধিক ভিডিও দিন।"], ["Choose MP3 or WAV.", "MP3 বা WAV বেছে নিন।"], ["Download the sound.", "অডিও নামান।"]],
    faq: [[["MP3 or WAV?", "MP3 নাকি WAV?"], ["MP3 is small and plays everywhere. WAV is large and suits further editing.", "MP3 ছোট এবং সবখানে চলে। WAV বড়, পরে এডিট করলে ভালো।"]]],
  },
  "video-trimmer": {
    steps: [["Drop a video.", "একটি ভিডিও দিন।"], ["Set the start and end.", "শুরু ও শেষ ঠিক করুন।"], ["Cut and download.", "কেটে নামান।"]],
    faq: [[["Does trimming lower the quality?", "কাটলে কি মান কমে?"], ["The fast cut copies the video as it is, so quality stays the same. It may start slightly before the point you chose.", "দ্রুত কাটায় ভিডিও হুবহু কপি হয়, তাই মান একই থাকে। বাছাই করা জায়গার সামান্য আগে থেকে শুরু হতে পারে।"]]],
  },
  "video-to-gif": {
    steps: [["Drop a video.", "একটি ভিডিও দিন।"], ["Choose a short part.", "ছোট একটি অংশ বেছে নিন।"], ["Create and download the GIF.", "GIF বানিয়ে নামান।"]],
    faq: [[["How long should a GIF be?", "GIF কত লম্বা হওয়া উচিত?"], ["Two to six seconds works best. GIF files grow quickly with length and width.", "২ থেকে ৬ সেকেন্ড সবচেয়ে ভালো। লম্বা বা চওড়া হলে GIF দ্রুত বড় হয়ে যায়।"]]],
  },
  "video-to-jpg": {
    steps: [["Drop a video.", "একটি ভিডিও দিন।"], ["Pause and capture, or save a frame every few seconds.", "থামিয়ে ছবি নিন, বা কয়েক সেকেন্ড পরপর ফ্রেম নিন।"], ["Download the pictures.", "ছবিগুলো নামান।"]],
    faq: [[["How large are the pictures?", "ছবির মাপ কত হয়?"], ["They match the resolution of the video. A 1080p video gives 1920 × 1080 pictures.", "ভিডিওর রেজোলিউশনের সমান। 1080p ভিডিও থেকে ১৯২০ × ১০৮০ ছবি পাবেন।"]]],
  },
  "mute-video": {
    steps: [["Drop a video.", "একটি ভিডিও দিন।"], ["Press the mute button.", "শব্দ মোছার বাটন চাপুন।"], ["Download the silent video.", "নিঃশব্দ ভিডিও নামান।"]],
    faq: [[["Can I get the sound back later?", "পরে শব্দ ফেরত পাব?"], ["Not from the new file. Your original video is not changed, so keep it.", "নতুন ফাইল থেকে পাবেন না। আসল ভিডিও বদলায় না, সেটি রেখে দিন।"]]],
  },
  "audio-cutter": {
    steps: [["Drop a song or recording.", "গান বা রেকর্ডিং দিন।"], ["Set the start and end while listening.", "শুনে শুনে শুরু ও শেষ ঠিক করুন।"], ["Download the clip.", "কাটা অংশ নামান।"]],
    faq: [[["How long is a good ringtone?", "রিংটোন কত লম্বা ভালো?"], ["About 20 to 30 seconds. iPhones accept ringtones of up to 30 seconds.", "২০ থেকে ৩০ সেকেন্ড। iPhone-এ রিংটোন সর্বোচ্চ ৩০ সেকেন্ড হয়।"]]],
  },
  "audio-toolkit": {
    steps: [["Drop an audio file.", "একটি অডিও ফাইল দিন।"], ["Set the speed and volume.", "গতি ও ভলিউম ঠিক করুন।"], ["Download the new file.", "নতুন ফাইল নামান।"]],
    faq: [[["Does the voice pitch change?", "কণ্ঠের সুর কি বদলে যায়?"], ["No. Speech becomes faster or slower while the pitch stays natural.", "না। কথা দ্রুত বা ধীর হয়, কণ্ঠ স্বাভাবিক থাকে।"]]],
  },
  "audio-recorder": {
    steps: [["Press record and allow the microphone.", "রেকর্ড চাপুন ও মাইক্রোফোনের অনুমতি দিন।"], ["Speak, then stop.", "কথা বলুন, তারপর থামান।"], ["Listen and download.", "শুনে নামিয়ে নিন।"]],
    faq: [[["The microphone does not work. What now?", "মাইক্রোফোন কাজ করছে না, কী করব?"], ["Click the icon beside the address bar, allow the microphone for this site and try again.", "ঠিকানার পাশের আইকনে ক্লিক করে এই সাইটের জন্য মাইক্রোফোনের অনুমতি দিন, তারপর আবার চেষ্টা করুন।"]]],
  },
  "screen-recorder": {
    steps: [["Press record and choose what to share.", "রেকর্ড চেপে কী দেখাবেন তা বেছে নিন।"], ["Do what you want to show.", "যা দেখাতে চান করুন।"], ["Stop and download the video.", "থামিয়ে ভিডিও নামান।"]],
    faq: [[["Does it work on phones?", "ফোনে কি কাজ করে?"], ["Phone browsers do not allow screen recording. Use a computer, or the recorder built into your phone.", "ফোনের ব্রাউজার স্ক্রিন রেকর্ড করতে দেয় না। কম্পিউটার বা ফোনের নিজস্ব রেকর্ডার ব্যবহার করুন।"]]],
  },
  "srt-converter": {
    steps: [["Drop an SRT or VTT file.", "SRT বা VTT ফাইল দিন।"], ["Move the timing earlier or later.", "সময় আগে বা পরে সরান।"], ["Download as SRT, VTT or plain text.", "SRT, VTT বা সাধারণ লেখা হিসেবে নামান।"]],
    faq: [[["Subtitles appear too late. What do I enter?", "সাবটাইটেল দেরিতে আসে, কী লিখব?"], ["Enter a minus number. If they are 2 seconds late, enter -2.", "মাইনাস সংখ্যা লিখুন। ২ সেকেন্ড দেরি হলে -২ লিখুন।"]]],
  },
  "bijoy-unicode": {
    steps: [["Paste Bijoy or Unicode text in its box.", "বিজয় বা ইউনিকোড লেখা তার ঘরে পেস্ট করুন।"], ["Press the convert button.", "রূপান্তর বাটন চাপুন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["Why does Bijoy text look like English letters?", "বিজয় লেখা ইংরেজি অক্ষরের মতো দেখায় কেন?"], ["Bijoy stores Bangla in English character codes. It only looks right with a font such as SutonnyMJ. Unicode text works everywhere.", "বিজয় ইংরেজি অক্ষরের কোডে বাংলা রাখে। SutonnyMJ-এর মতো ফন্টেই কেবল ঠিক দেখায়। ইউনিকোড সবখানে চলে।"]], [["Can I paste mixed English text?", "মিশ্র ইংরেজি লেখা দেওয়া যাবে?"], ["Convert only the Bangla parts. English words inside Bijoy text would also be read as Bangla codes.", "শুধু বাংলা অংশ রূপান্তর করুন। বিজয় লেখার ভেতরের ইংরেজি শব্দও বাংলা কোড হিসেবে পড়া হবে।"]]],
  },
  "word-counter": {
    steps: [["Paste or type your text.", "লেখা পেস্ট বা টাইপ করুন।"], ["Read the counts as you write.", "লিখতে লিখতেই গণনা দেখুন।"], ["Copy the text when it fits.", "ঠিক হলে লেখা কপি করুন।"]],
    faq: [[["How are Bangla letters counted?", "বাংলা অক্ষর কীভাবে গোনা হয়?"], ["A letter with its sign or conjunct, such as ক্ষ, counts as one character.", "কার বা যুক্তবর্ণসহ একটি অক্ষর, যেমন ক্ষ, একটি হিসেবে গোনা হয়।"]]],
  },
  "bangla-number-converter": {
    steps: [["Type a number or an amount.", "সংখ্যা বা টাকার অঙ্ক লিখুন।"], ["See it in digits and in words.", "অঙ্কে ও কথায় দেখুন।"], ["Copy the line you need.", "দরকারি লাইনটি কপি করুন।"]],
    faq: [[["Can I use this for a cheque?", "চেকে ব্যবহার করা যাবে?"], ["Yes. The amount is written in crore, lakh and thousand and ends with টাকা মাত্র. Always check it against the digits.", "যাবে। কোটি, লক্ষ, হাজার হিসেবে লেখা হয় এবং শেষে টাকা মাত্র থাকে। অঙ্কের সাথে মিলিয়ে নিন।"]]],
  },
  "case-converter": {
    steps: [["Paste your text.", "লেখা পেস্ট করুন।"], ["Press the style you want.", "যে ধরন চান তা চাপুন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["Does this change Bangla text?", "বাংলা লেখা কি বদলায়?"], ["Bangla has no capital letters, so it stays the same. The remove spaces button works for Bangla too.", "বাংলায় বড়-ছোট হাতের অক্ষর নেই, তাই একই থাকে। বাড়তি স্পেস মোছার বাটন বাংলাতেও কাজ করে।"]]],
  },
  "text-line-tools": {
    steps: [["Paste a list, one item per line.", "তালিকা দিন, প্রতি লাইনে একটি।"], ["Sort it, clean it or replace words.", "সাজান, পরিষ্কার করুন বা শব্দ বদলান।"], ["Copy the new list.", "নতুন তালিকা কপি করুন।"]],
    faq: [[["Are capital letters treated as different?", "বড় হাতের অক্ষর কি আলাদা ধরা হয়?"], ["Yes, when removing duplicates: Dhaka and dhaka are two items.", "ডুপ্লিকেট মোছার সময় হ্যাঁ: Dhaka ও dhaka দুটি আলাদা।"]]],
  },
  "text-to-speech": {
    steps: [["Type or paste text.", "লেখা টাইপ বা পেস্ট করুন।"], ["Choose a voice and speed.", "কণ্ঠ ও গতি বেছে নিন।"], ["Press Read aloud.", "পড়ে শোনান চাপুন।"]],
    faq: [[["Where do the voices come from?", "কণ্ঠগুলো কোথা থেকে আসে?"], ["From your own device or browser, so the list differs. Microsoft Edge includes Bangla voices and may process speech online.", "আপনার ডিভাইস বা ব্রাউজার থেকে, তাই তালিকা আলাদা হয়। Microsoft Edge-এ বাংলা কণ্ঠ আছে, সেগুলো অনলাইনে কাজ করতে পারে।"]]],
  },
  "text-diff": {
    steps: [["Paste the old text on the left.", "বামে পুরনো লেখা দিন।"], ["Paste the new text on the right.", "ডানে নতুন লেখা দিন।"], ["Read the marked lines.", "চিহ্ন দেওয়া লাইন দেখুন।"]],
    faq: [[["How are changes shown?", "পরিবর্তন কীভাবে দেখায়?"], ["Removed lines are red with a minus, new lines are green with a plus.", "বাদ পড়া লাইন লাল ও মাইনাসসহ, নতুন লাইন সবুজ ও প্লাসসহ।"]]],
  },
  "lorem-ipsum": {
    steps: [["Choose Latin or Bangla.", "ল্যাটিন বা বাংলা বেছে নিন।"], ["Set the number of paragraphs.", "অনুচ্ছেদের সংখ্যা ঠিক করুন।"], ["Copy the text.", "লেখা কপি করুন।"]],
    faq: [[["Why use placeholder text?", "নমুনা লেখা কেন লাগে?"], ["It shows how a design looks before the real writing is ready.", "আসল লেখা তৈরির আগে ডিজাইন কেমন দেখাবে তা বোঝা যায়।"]]],
  },
  "age-calculator": {
    steps: [["Enter the date of birth.", "জন্মতারিখ দিন।"], ["Set the date you need the age for.", "যে তারিখে বয়স চান তা দিন।"], ["Read years, months and days.", "বছর, মাস ও দিন দেখুন।"]],
    faq: [[["How do I check age for a government job?", "সরকারি চাকরির বয়স কীভাবে দেখব?"], ["Enter the cut-off date printed in the circular as the second date. The result is your exact age on that day.", "সার্কুলারে লেখা নির্দিষ্ট তারিখটি দ্বিতীয় ঘরে দিন। ফলাফলই সেদিনের সঠিক বয়স।"]]],
  },
  "unit-converter": {
    steps: [["Choose land, weight, length or another group.", "জমি, ওজন, দৈর্ঘ্য বা অন্য গ্রুপ বেছে নিন।"], ["Enter a value and its unit.", "মান ও একক দিন।"], ["Read the result and all other units.", "ফলাফল ও অন্য সব একক দেখুন।"]],
    faq: [[["How many shotangsho is one katha?", "এক কাঠা কত শতাংশ?"], ["About 1.65, when one katha is 720 square feet. Twenty katha make one bigha, or about 33 shotangsho.", "১ কাঠা ৭২০ বর্গফুট ধরলে প্রায় ১.৬৫ শতাংশ। ২০ কাঠায় ১ বিঘা, প্রায় ৩৩ শতাংশ।"]], [["How many grams is one bhori?", "এক ভরি কত গ্রাম?"], ["One bhori is about 11.664 grams, which is 16 ana.", "এক ভরি প্রায় ১১.৬৬৪ গ্রাম, অর্থাৎ ১৬ আনা।"]]],
  },
  "bd-finance-calc": {
    steps: [["Choose EMI, VAT or discount.", "কিস্তি, ভ্যাট বা ছাড় বেছে নিন।"], ["Enter the amount and rate.", "পরিমাণ ও হার দিন।"], ["Read the result in taka.", "টাকায় ফলাফল দেখুন।"]],
    faq: [[["Will my bank charge exactly this EMI?", "ব্যাংক কি ঠিক এই কিস্তিই নেবে?"], ["It uses the standard reducing balance formula. Your bank may add fees or insurance, so ask for its schedule.", "এখানে প্রচলিত ক্রমহ্রাসমান পদ্ধতির সূত্র আছে। ব্যাংক ফি বা বিমা যোগ করতে পারে, তাই তাদের তালিকা চেয়ে নিন।"]]],
  },
  "gpa-calculator": {
    steps: [["Choose school or university.", "স্কুল-কলেজ বা বিশ্ববিদ্যালয় বেছে নিন।"], ["Enter your grades or credits.", "গ্রেড বা ক্রেডিট দিন।"], ["Read the GPA or CGPA.", "জিপিএ বা সিজিপিএ দেখুন।"]],
    faq: [[["How does the 4th subject count?", "৪র্থ বিষয় কীভাবে যোগ হয়?"], ["Grade points above 2 are added to the total before dividing by the main subjects. The result cannot pass 5.00.", "২-এর বেশি পয়েন্টটুকু মোটের সাথে যোগ করে মূল বিষয়ের সংখ্যা দিয়ে ভাগ হয়। ফল ৫.০০-এর বেশি হয় না।"]]],
  },
  "invoice-generator": {
    steps: [["Fill in your shop and customer.", "দোকান ও ক্রেতার তথ্য দিন।"], ["Add items, discount and VAT.", "আইটেম, ছাড় ও ভ্যাট যোগ করুন।"], ["Print, or choose Save as PDF.", "প্রিন্ট করুন বা Save as PDF বেছে নিন।"]],
    faq: [[["Is my shop information stored online?", "দোকানের তথ্য কি অনলাইনে জমা হয়?"], ["No. If you press Remember my shop, it is kept only in this browser.", "না। মনে রাখুন চাপলে তথ্য শুধু এই ব্রাউজারেই থাকে।"]]],
  },
  "percentage-calculator": {
    steps: [["Pick the question that fits yours.", "আপনার প্রশ্নের সাথে মেলে এমনটি বেছে নিন।"], ["Type the two numbers.", "দুটি সংখ্যা লিখুন।"], ["Read the answer beside it.", "পাশেই উত্তর দেখুন।"]],
    faq: [[["How do I turn marks into a percentage?", "নম্বরকে শতাংশ করব কীভাবে?"], ["Divide your marks by the total and multiply by 100. For 450 out of 600 that is 75%.", "প্রাপ্ত নম্বরকে মোট দিয়ে ভাগ করে ১০০ দিয়ে গুণ করুন। ৬০০-তে ৪৫০ মানে ৭৫%।"]]],
  },
  "date-difference": {
    steps: [["Choose the first date.", "প্রথম তারিখ দিন।"], ["Choose the second date.", "দ্বিতীয় তারিখ দিন।"], ["Read days, weeks and working days.", "দিন, সপ্তাহ ও কর্মদিবস দেখুন।"]],
    faq: [[["Are public holidays removed?", "সরকারি ছুটি কি বাদ যায়?"], ["Only Friday and Saturday are left out. Subtract public holidays yourself.", "শুধু শুক্র ও শনিবার বাদ যায়। সরকারি ছুটি নিজে বাদ দিন।"]]],
  },
  "zakat-calculator": {
    steps: [["Enter today's gold and silver prices.", "আজকের সোনা ও রুপার দাম দিন।"], ["Add your savings, metal and debts.", "জমা, সোনা-রুপা ও ঋণ লিখুন।"], ["See if zakat is due and how much.", "যাকাত দিতে হবে কিনা ও কত তা দেখুন।"]],
    faq: [[["Which nisab should I use?", "কোন নিসাব ব্যবহার করব?"], ["Many scholars advise the silver nisab for mixed wealth because it helps more people in need. Ask a scholar you trust if you are unsure.", "মিশ্র সম্পদে অনেক আলেম রুপার নিসাব ধরতে বলেন, এতে বেশি অভাবী মানুষ উপকৃত হন। নিশ্চিত না হলে বিশ্বস্ত আলেমকে জিজ্ঞাসা করুন।"]]],
  },
  "bmi-calculator": {
    steps: [["Enter your weight.", "ওজন দিন।"], ["Enter your height in feet or centimeters.", "ফুট বা সেন্টিমিটারে উচ্চতা দিন।"], ["Read your BMI and healthy range.", "BMI ও স্বাভাবিক সীমা দেখুন।"]],
    faq: [[["Is BMI right for everyone?", "BMI কি সবার জন্য ঠিক?"], ["No. It is not meant for children, pregnant women or very muscular people. A doctor can give a fuller picture.", "না। শিশু, গর্ভবতী নারী বা খুব পেশিবহুল মানুষের জন্য নয়। চিকিৎসক সঠিক ধারণা দিতে পারবেন।"]]],
  },
  "qr-generator": {
    steps: [["Choose link, Wi-Fi, WhatsApp or another type.", "লিংক, Wi-Fi, WhatsApp বা অন্য ধরন বেছে নিন।"], ["Fill in the details.", "তথ্য দিন।"], ["Download a PNG or SVG.", "PNG বা SVG নামান।"]],
    faq: [[["Do these QR codes expire?", "QR কোডের কি মেয়াদ আছে?"], ["No. Your information is inside the code itself, so it works as long as the link does.", "না। তথ্য কোডের ভেতরেই থাকে, তাই লিংক যতদিন চলবে কোডও ততদিন চলবে।"]], [["PNG or SVG for printing?", "প্রিন্টের জন্য PNG নাকি SVG?"], ["SVG stays sharp at any size, so it is best for banners and packaging.", "SVG যেকোনো মাপে পরিষ্কার থাকে, তাই ব্যানার ও প্যাকেটের জন্য সেরা।"]]],
  },
  "youtube-thumbnail": {
    steps: [["Paste a video link.", "ভিডিওর লিংক দিন।"], ["Choose a size.", "সাইজ বেছে নিন।"], ["Download the JPG.", "JPG নামান।"]],
    faq: [[["Why is there no HD size for some videos?", "কিছু ভিডিওর HD সাইজ নেই কেন?"], ["YouTube only has it when the owner uploaded a large enough picture.", "নির্মাতা বড় ছবি আপলোড করলেই কেবল ইউটিউবে HD থাকে।"]]],
  },
  "bangla-quote-card": {
    steps: [["Write the quote and a name.", "উক্তি ও নাম লিখুন।"], ["Choose a shape and color.", "আকৃতি ও রঙ বেছে নিন।"], ["Download the picture.", "ছবি নামান।"]],
    faq: [[["What if my quote is long?", "উক্তি লম্বা হলে কী হবে?"], ["The letters shrink to fit. For very long text, choose the portrait or story shape.", "লেখা নিজে থেকে ছোট হয়ে জায়গা করে নেয়। খুব লম্বা হলে পোর্ট্রেট বা স্টোরি আকৃতি নিন।"]]],
  },
  "hashtag-formatter": {
    steps: [["Write your caption.", "ক্যাপশন লিখুন।"], ["Add words or phrases for hashtags.", "হ্যাশট্যাগের শব্দ দিন।"], ["Copy and paste into your post.", "কপি করে পোস্টে বসান।"]],
    faq: [[["How many hashtags can I use?", "কতগুলো হ্যাশট্যাগ দেওয়া যায়?"], ["The counter warns above 30, but a few tags that match the post usually work better than many.", "৩০-এর বেশি হলে সতর্ক করা হয়, তবে অনেকগুলোর চেয়ে মিল আছে এমন কয়েকটি ট্যাগ ভালো কাজ করে।"]]],
  },
  "utm-link-builder": {
    steps: [["Paste your page link.", "পেজের লিংক দিন।"], ["Fill in source, medium and campaign.", "সোর্স, মিডিয়াম ও ক্যাম্পেইন লিখুন।"], ["Copy the tagged or cleaned link.", "ট্যাগ করা বা পরিষ্কার লিংক কপি করুন।"]],
    faq: [[["What are UTM tags for?", "UTM ট্যাগ কী কাজে লাগে?"], ["They tell Google Analytics which post, ad or message brought a visitor.", "কোন পোস্ট, বিজ্ঞাপন বা মেসেজ থেকে ভিজিটর এসেছে তা Google Analytics-কে জানায়।"]]],
  },
  "og-preview": {
    steps: [["Write a title and description.", "শিরোনাম ও বিবরণ লিখুন।"], ["Add the page and image links.", "পেজ ও ছবির লিংক দিন।"], ["Copy the tags into your page.", "ট্যাগগুলো পেজে বসান।"]],
    faq: [[["Why does Facebook still show the old picture?", "Facebook পুরনো ছবি দেখায় কেন?"], ["Facebook keeps a saved copy. Open its Sharing Debugger and press Scrape Again.", "Facebook পুরনো কপি রেখে দেয়। Sharing Debugger খুলে Scrape Again চাপুন।"]]],
  },
  "json-formatter": {
    steps: [["Paste your JSON.", "JSON পেস্ট করুন।"], ["Format or minify it.", "সাজান বা মিনিফাই করুন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["Why is my JSON invalid?", "JSON ভুল দেখায় কেন?"], ["Common causes are single quotes, a comma after the last item and missing quotes around names. The message shows the position.", "সাধারণ কারণ: সিঙ্গেল কোট, শেষ আইটেমের পর কমা, নামের পাশে কোট না থাকা। বার্তায় জায়গাটি দেখানো হয়।"]]],
  },
  "data-converter": {
    steps: [["Drop a CSV, JSON or Excel file.", "CSV, JSON বা Excel ফাইল দিন।"], ["Check the table.", "টেবিল দেখে নিন।"], ["Download it in another format.", "অন্য ফরম্যাটে নামান।"]],
    faq: [[["Will phone numbers keep their first zero?", "ফোন নম্বরের প্রথম শূন্য কি থাকবে?"], ["Yes. CSV values are kept as text. When you open a CSV directly in Excel, Excel itself may drop the zero, so choose the Excel download.", "থাকবে। CSV-এর মান লেখা হিসেবেই থাকে। CSV সরাসরি Excel-এ খুললে Excel শূন্য ফেলে দিতে পারে, তাই Excel ফাইল নামান।"]]],
  },
  "password-generator": {
    steps: [["Set the length.", "দৈর্ঘ্য ঠিক করুন।"], ["Choose which characters to use.", "কোন অক্ষর থাকবে বেছে নিন।"], ["Generate and copy.", "তৈরি করে কপি করুন।"]],
    faq: [[["How long should a password be?", "পাসওয়ার্ড কত লম্বা হওয়া উচিত?"], ["At least 12 characters, and 16 or more for email and banking. Use a different one for every account.", "কমপক্ষে ১২ অক্ষর, ইমেইল ও ব্যাংকের জন্য ১৬ বা বেশি। প্রতি অ্যাকাউন্টে আলাদা দিন।"]]],
  },
  "favicon-generator": {
    steps: [["Drop your logo.", "লোগো দিন।"], ["Add a name and background.", "নাম ও ব্যাকগ্রাউন্ড দিন।"], ["Unzip the pack into your site and paste the code.", "প্যাকটি সাইটে রেখে কোড বসান।"]],
    faq: [[["Which files are in the pack?", "প্যাকে কোন ফাইল থাকে?"], ["favicon.ico, PNG icons, an Apple touch icon, a web manifest and the HTML to use them.", "favicon.ico, PNG আইকন, Apple touch আইকন, ওয়েব ম্যানিফেস্ট ও ব্যবহারের HTML।"]]],
  },
  "base64-tool": {
    steps: [["Choose encode or decode.", "এনকোড বা ডিকোড বেছে নিন।"], ["Paste your text.", "লেখা দিন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["Is Base64 a way to hide secrets?", "Base64 দিয়ে কি গোপন রাখা যায়?"], ["No. Anyone can decode it. It only makes data safe to send as text.", "না। যে কেউ ডিকোড করতে পারে। শুধু ডেটাকে লেখা হিসেবে পাঠানোর উপযোগী করে।"]]],
  },
  "url-encoder": {
    steps: [["Choose encode or decode.", "এনকোড বা ডিকোড বেছে নিন।"], ["Paste text or a link.", "লেখা বা লিংক দিন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["Why do Bangla links look like %E0%A6?", "বাংলা লিংক %E0%A6 এর মতো দেখায় কেন?"], ["Links may only hold certain characters, so Bangla letters are written as codes. Decode the link to read it.", "লিংকে সব অক্ষর রাখা যায় না, তাই বাংলা অক্ষর কোড হয়ে যায়। পড়তে লিংকটি ডিকোড করুন।"]]],
  },
  "color-converter": {
    steps: [["Pick or type a color.", "রঙ বেছে নিন বা লিখুন।"], ["Copy it as HEX, RGB or HSL.", "HEX, RGB বা HSL হিসেবে কপি করুন।"], ["Compare it with a background.", "ব্যাকগ্রাউন্ডের সাথে মেলান।"]],
    faq: [[["What contrast is enough?", "কতটা কনট্রাস্ট যথেষ্ট?"], ["Aim for 4.5:1 for normal text and 3:1 for large headings.", "সাধারণ লেখায় ৪.৫:১ এবং বড় শিরোনামে ৩:১ রাখুন।"]]],
  },
  "regex-tester": {
    steps: [["Write a pattern and flags.", "প্যাটার্ন ও ফ্ল্যাগ লিখুন।"], ["Paste text to test.", "পরীক্ষার লেখা দিন।"], ["Check the marked matches and groups.", "চিহ্নিত মিল ও গ্রুপ দেখুন।"]],
    faq: [[["Which regex style is this?", "এটি কোন ধরনের Regex?"], ["JavaScript, as run by your browser. PHP and Python differ in a few details.", "JavaScript, আপনার ব্রাউজারেই চলে। PHP ও Python-এ সামান্য পার্থক্য আছে।"]]],
  },
  "timestamp-converter": {
    steps: [["Paste a timestamp or pick a date.", "টাইমস্ট্যাম্প দিন বা তারিখ বাছুন।"], ["Read it in your time and Bangladesh time.", "আপনার ও বাংলাদেশ সময়ে দেখুন।"], ["Copy the format you need.", "দরকারি ফরম্যাট কপি করুন।"]],
    faq: [[["Seconds or milliseconds?", "সেকেন্ড নাকি মিলিসেকেন্ড?"], ["Ten digits means seconds, thirteen means milliseconds. The tool detects this for you.", "১০ অঙ্ক মানে সেকেন্ড, ১৩ অঙ্ক মানে মিলিসেকেন্ড। টুলটি নিজেই বুঝে নেয়।"]]],
  },
  "jwt-decoder": {
    steps: [["Paste a token.", "টোকেন পেস্ট করুন।"], ["Read the header and payload.", "হেডার ও পেলোড পড়ুন।"], ["Check when it expires.", "মেয়াদ কখন শেষ দেখুন।"]],
    faq: [[["Is it safe to paste a token here?", "এখানে টোকেন দেওয়া কি নিরাপদ?"], ["The token stays in your browser. Even so, treat live tokens like passwords and never share them.", "টোকেন আপনার ব্রাউজারেই থাকে। তবু সচল টোকেনকে পাসওয়ার্ডের মতো ভাবুন, কাউকে দেবেন না।"]]],
  },
  "uuid-generator": {
    steps: [["Choose UUID or hash.", "UUID বা হ্যাশ বেছে নিন।"], ["Set the amount, or enter text or a file.", "সংখ্যা ঠিক করুন, বা লেখা অথবা ফাইল দিন।"], ["Copy the result.", "ফলাফল কপি করুন।"]],
    faq: [[["How do I check a download with a hash?", "হ্যাশ দিয়ে ডাউনলোড যাচাই করব কীভাবে?"], ["Choose the file and compare its SHA-256 with the one on the official site. If they match, the file is the same.", "ফাইলটি দিয়ে তার SHA-256 অফিসিয়াল সাইটের সাথে মেলান। মিললে ফাইল একই।"]]],
  },
  "markdown-preview": {
    steps: [["Write or paste Markdown.", "মার্কডাউন লিখুন বা পেস্ট করুন।"], ["See the result beside it.", "পাশেই ফল দেখুন।"], ["Copy the HTML.", "HTML কপি করুন।"]],
    faq: [[["Which Markdown is supported?", "কোন মার্কডাউন চলে?"], ["GitHub style, including tables, task lists and code blocks.", "GitHub ধরনের, টেবিল, টাস্ক লিস্ট ও কোড ব্লকসহ।"]]],
  },
  "svg-cleaner": {
    steps: [["Open an SVG file or paste code.", "SVG ফাইল খুলুন বা কোড দিন।"], ["Compare the sizes.", "সাইজ মিলিয়ে দেখুন।"], ["Copy the cleaned code.", "পরিষ্কার কোড কপি করুন।"]],
    faq: [[["Can cleaning break my icon?", "পরিষ্কার করলে আইকন নষ্ট হবে?"], ["Only comments, editor data and empty space are removed. Shapes and colors are not touched.", "শুধু মন্তব্য, এডিটরের তথ্য ও ফাঁকা জায়গা মোছে। আকৃতি ও রঙে হাত দেওয়া হয় না।"]]],
  },
};

const loc = ([en, bn]: Pair): Localized => ({ en, bn });

const FILES_FAQ: Array<[Pair, Pair]> = [
  [["Are my files uploaded?", "আমার ফাইল কি আপলোড হয়?"], ["No. The work happens inside your browser, and we never receive your files.", "না। সব কাজ আপনার ব্রাউজারের ভেতরেই হয়, আমরা ফাইল পাই না।"]],
];
const INPUT_FAQ: Array<[Pair, Pair]> = [
  [["Is what I type sent anywhere?", "আমি যা লিখি তা কি কোথাও যায়?"], ["No. It stays in your browser and disappears when you close the page.", "না। ব্রাউজারেই থাকে এবং পেজ বন্ধ করলে মুছে যায়।"]],
];
/** Tools with a more exact answer of their own about where data goes. */
const NO_SHARED_FAQ = new Set(["jwt-decoder", "invoice-generator", "text-to-speech"]);

function sharedFaq(tool: ToolDefinition) {
  if (tool.data || NO_SHARED_FAQ.has(tool.id)) return [];
  const usesFiles = ["image", "pdf", "media"].includes(tool.category) || ["data-converter", "favicon-generator", "svg-cleaner"].includes(tool.id);
  return usesFiles ? FILES_FAQ : INPUT_FAQ;
}

export function getToolContent(id: string): ToolContent {
  const tool = getTool(id);
  const entry = CONTENT[id];
  if (!tool || !entry) return { about: null, aka: [], steps: [], faq: [] };
  return {
    about: TOOL_SEO[id] ? { en: TOOL_SEO[id][2], bn: TOOL_SEO[id][3] } : null,
    aka: [...(TOOL_AKA[tool.id] ?? [])],
    steps: entry.steps.map(loc),
    faq: [...entry.faq, ...sharedFaq(tool)].map(([q, a]) => ({ q: loc(q), a: loc(a) })),
  };
}
