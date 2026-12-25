import { PrivacyPage } from "@/components/pages/PrivacyPage";
import { infoMeta } from "@/components/pages/routes";

export const metadata = infoMeta("en", "privacy");

export default function Page() {
  return <PrivacyPage />;
}
