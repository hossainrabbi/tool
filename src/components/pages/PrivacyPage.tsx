import { Article } from "./Article";

const link = (href: string, text: string) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{text}</a>;

export function PrivacyPage() {
  return (
    <Article
      title={["Privacy policy", "গোপনীয়তা নীতি"]}
      sections={[
        { heading: ["Your files and text", "আপনার ফাইল ও লেখা"], body: [["Files you open and text you type are processed in your browser. We do not receive or store them.", "আপনার খোলা ফাইল ও লেখা আপনার ব্রাউজারেই প্রক্রিয়া হয়। আমরা এগুলো পাই না, জমাও রাখি না।"], ["Exceptions: the YouTube thumbnail tool sends the video id to our server and YouTube to fetch the picture. Text to speech uses voices from your device or browser, and some browsers process speech online.", "ব্যতিক্রম: ইউটিউব থাম্বনেইল টুল ছবি আনতে ভিডিওর আইডি আমাদের সার্ভার ও ইউটিউবে পাঠায়। লেখা পড়ে শোনানোর টুল আপনার ডিভাইস বা ব্রাউজারের কণ্ঠ ব্যবহার করে, কিছু ব্রাউজার তা অনলাইনে করে।"]] },
        { heading: ["What is kept on your device", "আপনার ডিভাইসে যা থাকে"], body: [["Your language, theme, favorites, recent tools and, if you save them, shop details are kept in your browser. You can remove them by clearing this site's data.", "ভাষা, থিম, পছন্দের ও সম্প্রতি ব্যবহৃত টুল এবং আপনি সেভ করলে দোকানের তথ্য ব্রাউজারে থাকে। সাইটের ডেটা মুছলে এগুলো চলে যায়।"]] },
        { heading: ["Downloads from other companies", "অন্য প্রতিষ্ঠান থেকে ডাউনলোড"], body: [["Video, background removal, text recognition and some PDF features download program files from public networks such as jsDelivr, unpkg and img.ly. Those services see your IP address, as with any website, but not your files.", "ভিডিও, ব্যাকগ্রাউন্ড রিমুভ, ছবির লেখা পড়া ও কিছু PDF সুবিধা jsDelivr, unpkg ও img.ly-এর মতো নেটওয়ার্ক থেকে প্রোগ্রাম ফাইল নামায়। যেকোনো ওয়েবসাইটের মতো তারা আপনার IP ঠিকানা দেখে, কিন্তু ফাইল দেখে না।"]] },
        { heading: ["Ads and measurement", "বিজ্ঞাপন ও পরিসংখ্যান"], body: [
          ["We may use Google AdSense, Google Ads and Google Analytics. We ask AdSense for non-personalized ads: they are chosen by the page and your rough location, not by your visits to other sites. Google and its partners may still use cookies to limit how often an ad is shown and to measure how the site and ads are used. We record which tool was used, never file names or contents.", "আমরা Google AdSense, Google Ads ও Google Analytics ব্যবহার করতে পারি। AdSense থেকে আমরা অ-ব্যক্তিগত বিজ্ঞাপন চাই: বিজ্ঞাপন বাছাই হয় পেজের বিষয় ও আপনার আনুমানিক এলাকা দেখে, অন্য সাইটে আপনার ভিজিট দেখে নয়। তবু একই বিজ্ঞাপন কতবার দেখানো হবে তা সীমিত রাখতে এবং সাইট ও বিজ্ঞাপনের ব্যবহার মাপতে Google ও তার সহযোগীরা কুকি ব্যবহার করতে পারে। কোন টুল ব্যবহার হয়েছে তা রাখা হয়, ফাইলের নাম বা ভেতরের কিছু নয়।"],
          [<>You can turn off personalized ads in {link("https://myadcenter.google.com/", "Google My Ad Center")}, and read {link("https://policies.google.com/technologies/partner-sites", "how Google uses data from sites like this")}.</>, <>{link("https://myadcenter.google.com/", "Google My Ad Center")} থেকে ব্যক্তিগত বিজ্ঞাপন বন্ধ করতে পারেন, আর {link("https://policies.google.com/technologies/partner-sites", "Google কীভাবে ডেটা ব্যবহার করে")} তা পড়তে পারেন।</>],
        ] },
        { heading: ["Server logs", "সার্ভার লগ"], body: [["Our hosting provider may keep technical logs, such as IP address and browser type, for security.", "নিরাপত্তার জন্য হোস্টিং প্রতিষ্ঠান IP ঠিকানা ও ব্রাউজারের ধরনের মতো প্রযুক্তিগত লগ রাখতে পারে।"]] },
        { heading: ["Questions", "প্রশ্ন"], body: [["Use the contact page to ask about privacy. If this policy changes, the new text appears here.", "গোপনীয়তা নিয়ে জানতে যোগাযোগ পেজ দেখুন। নীতি বদলালে নতুন লেখা এখানেই থাকবে।"]] },
      ]}
    />
  );
}
