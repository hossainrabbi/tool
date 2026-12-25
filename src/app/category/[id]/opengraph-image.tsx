import { notFound } from "next/navigation";
import { getCategory, TOOL_CATEGORIES } from "@/config/tools";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const alt = "Free online tools on UtilBox";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TOOL_CATEGORIES.map(({ id }) => ({ id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const category = getCategory((await params).id);
  if (!category) notFound();
  return shareImage(category.id, `${category.label.en} tools`, category.description.en);
}
