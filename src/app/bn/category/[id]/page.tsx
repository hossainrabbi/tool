import { categoryMeta, CategoryRoute } from "@/components/pages/routes";
import { TOOL_CATEGORIES } from "@/config/tools";

// The whole page depends on the address and is built ahead of time, so there is no shared shell to show first.
export const instant = false;
// Unknown addresses wait for their result, and so answer with a real 404 instead of 200.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return TOOL_CATEGORIES.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/bn/category/[id]">) {
  return categoryMeta("bn", (await params).id);
}

export default async function Page({ params }: PageProps<"/bn/category/[id]">) {
  return <CategoryRoute locale="bn" id={(await params).id} />;
}
