"use client";

import React from "react";
import NextLink from "next/link";
import { useI18n } from "@/lib/i18n/context";

/** next/link that stays in the language of the current page. */
export function Link({ href, ...props }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const { to } = useI18n();
  return <NextLink href={to(href)} {...props} />;
}
