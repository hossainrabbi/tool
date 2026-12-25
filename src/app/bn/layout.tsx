import { baseMetadata, baseViewport, RootShell } from "@/components/layout/RootShell";

export const metadata = baseMetadata;
export const viewport = baseViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="bn">{children}</RootShell>;
}
