import { AboutPage } from "@/components/pages/AboutPage";
import { infoMeta } from "@/components/pages/routes";

export const metadata = infoMeta("bn", "about");

export default function Page() {
  return <AboutPage />;
}
