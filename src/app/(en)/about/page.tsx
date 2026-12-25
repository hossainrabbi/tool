import { AboutPage } from "@/components/pages/AboutPage";
import { infoMeta } from "@/components/pages/routes";

export const metadata = infoMeta("en", "about");

export default function Page() {
  return <AboutPage />;
}
