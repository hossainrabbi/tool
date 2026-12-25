"use client";

import React from "react";
import { ToolGrid } from "@/components/tools/ToolCard";
import { getTool, type ToolDefinition } from "@/config/tools";

/** Tool definitions hold icon components, which a server page cannot pass down. Ids can be. */
export function ToolGridByIds({ ids }: { ids: string[] }) {
  return <ToolGrid tools={ids.map(getTool).filter((t): t is ToolDefinition => Boolean(t))} />;
}
