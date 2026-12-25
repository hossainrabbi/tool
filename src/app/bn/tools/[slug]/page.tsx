import { toolMeta, ToolRoute } from "@/components/pages/routes";
import { TOOLS } from "@/config/tools";

// The whole page depends on the address and is built ahead of time, so there is no shared shell to show first.
export const instant = false;
// Unknown addresses wait for their result, and so answer with a real 404 instead of 200.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return TOOLS.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps<"/bn/tools/[slug]">) {
  return toolMeta("bn", (await params).slug);
}

export default async function Page({ params }: PageProps<"/bn/tools/[slug]">) {
  return <ToolRoute locale="bn" slug={(await params).slug} />;
}
