import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url");
  const referer = searchParams.get("referer");
  const origin = searchParams.get("origin");

  if (!targetUrl) {
    return new Response("Parameter url wajib diisi", { status: 400 });
  }

  const headers: Record<string, string> = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  };
  if (referer) headers["Referer"] = referer;
  if (origin) headers["Origin"] = origin;

  try {
    const res = await fetch(targetUrl, { headers });
    const contentType =
      res.headers.get("content-type") || "application/octet-stream";

    return new Response(res.body, {
      status: res.status,
      headers: {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=600",
      },
    });
  } catch {
    return new Response("Gagal memuat stream", { status: 500 });
  }
}
