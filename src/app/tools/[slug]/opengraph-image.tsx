import { notFound } from "next/navigation";
import { getTool, TOOLS } from "@/config/tools";
import { SHARE_SIZE, shareImage } from "@/lib/share-image";

export const alt = "Free online tool on UtilBox";
export const size = SHARE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TOOLS.map(({ id }) => ({ slug: id }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  return shareImage(tool.category, tool.title.en, tool.description.en.replaceAll("১২৩ and 123", "Bangla and English digits"));
}
