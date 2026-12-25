import type { CSSProperties } from "react";
import type { ToolCategoryId } from "@/config/tools";

/** Colors everything inside the element with a category's color. */
export const catStyle = (id: ToolCategoryId) =>
  ({ "--cat": `var(--cat-${id})`, "--cat-solid": `var(--solid-${id})` }) as CSSProperties;
