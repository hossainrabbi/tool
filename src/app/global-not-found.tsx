import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { baseMetadata, RootShell } from "@/components/layout/RootShell";

export const metadata = { ...baseMetadata, title: "Page not found | UtilBox" };

/** Addresses that match no route at all. There are two root layouts, so this page brings its own. */
export default function GlobalNotFound() {
  return <RootShell locale="en"><NotFoundPage /></RootShell>;
}
