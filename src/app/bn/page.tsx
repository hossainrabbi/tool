import { homeMeta, HomeRoute } from "@/components/pages/routes";

export const metadata = homeMeta("bn");

export default function Page() {
  return <HomeRoute locale="bn" />;
}
