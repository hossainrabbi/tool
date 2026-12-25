import { NextRequest } from "next/server";

/** Optional: forwards to your own backend (DOWNLOADER_API_URL). Off unless the tool is enabled. */
export async function GET(request: NextRequest) {
  const backend = process.env.DOWNLOADER_API_URL;
  if (!backend || process.env.NEXT_PUBLIC_ENABLE_DOWNLOADER !== "1") {
    return Response.json({ message: "The downloader is not enabled." }, { status: 501 });
  }
  let target: URL;
  try {
    target = new URL(request.nextUrl.searchParams.get("url") ?? "");
  } catch {
    return Response.json({ message: "A valid link is required." }, { status: 400 });
  }
  if (!/^https?:$/.test(target.protocol)) {
    return Response.json({ message: "A valid link is required." }, { status: 400 });
  }
  try {
    const endpoint = new URL(backend);
    endpoint.searchParams.set("url", target.toString());
    const upstream = await fetch(endpoint, { signal: AbortSignal.timeout(30_000) });
    return Response.json(await upstream.json(), { status: upstream.status });
  } catch {
    return Response.json({ message: "The download service did not answer." }, { status: 502 });
  }
}
