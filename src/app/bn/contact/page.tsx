import { ContactPage } from "@/components/pages/ContactPage";
import { infoMeta } from "@/components/pages/routes";

export const metadata = infoMeta("bn", "contact");

export default function Page() {
  return <ContactPage />;
}
