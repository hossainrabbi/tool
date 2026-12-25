"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/context";
import { useToolHandoff } from "@/lib/tool-handoff";

interface SendToToolButtonProps {
  blob: Blob;
  filename: string;
  targetSlug: string;
  labelEn: string;
  labelBn: string;
}

export function SendToToolButton({
  blob,
  filename,
  targetSlug,
  labelEn,
  labelBn,
}: SendToToolButtonProps) {
  const router = useRouter();
  const { locale, to } = useI18n();
  const { sendFiles } = useToolHandoff();

  const handleSend = () => {
    const file = new File([blob], filename, { type: blob.type || "image/png" });
    sendFiles([file]);
    router.push(to(`/tools/${targetSlug}`));
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={handleSend}
      className="gap-1 text-xs text-primary hover:bg-primary/10 hover:text-primary"
    >
      <span>{locale === "bn" ? labelBn : labelEn}</span>
      <ArrowRight className="size-3" />
    </Button>
  );
}
