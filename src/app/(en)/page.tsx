import { homeMeta, HomeRoute } from "@/components/pages/routes";

export const metadata = homeMeta("en");

export default function Page() {
  return <HomeRoute locale="en" />;
}
