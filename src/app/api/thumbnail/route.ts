import { NextRequest } from "next/server";

const QUALITIES = new Set(["maxresdefault", "sddefault", "hqdefault", "mqdefault"]);

/** Passes a YouTube thumbnail through, because i.ytimg.com does not allow cross-site downloads. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const quality = request.nextUrl.searchParams.get("q") ?? "";
  if (!/^[\w-]{11}$/.test(id) || !QUALITIES.has(quality)) {
    return Response.json({ message: "Invalid video or size." }, { status: 400 });
  }
  try {
    const upstream = await fetch(`https://i.ytimg.com/vi/${id}/${quality}.jpg`, { signal: AbortSignal.timeout(10_000) });
    if (!upstream.ok) return Response.json({ message: "Not found." }, { status: 404 });
    return new Response(upstream.body, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    });
  } catch {
    return Response.json({ message: "YouTube did not answer." }, { status: 502 });
  }
}
