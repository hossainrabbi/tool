import { TermsPage } from "@/components/pages/TermsPage";
import { infoMeta } from "@/components/pages/routes";

export const metadata = infoMeta("en", "terms");

export default function Page() {
  return <TermsPage />;
}
