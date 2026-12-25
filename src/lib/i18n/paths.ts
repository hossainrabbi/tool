export type Locale = "en" | "bn";

/** English lives at /..., Bangla at /bn/... */
export function localePath(locale: Locale, path: string): string {
  if (locale === "en" || !path.startsWith("/")) return path;
  return path === "/" ? "/bn" : `/bn${path}`;
}

/** The same address without the language part. */
export function barePath(pathname: string): string {
  return pathname.replace(/^\/bn(?=\/|$)/, "") || "/";
}
