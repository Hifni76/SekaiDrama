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

  // Teruskan Range header agar MP4 bisa di-seek
  const range = request.headers.get("range");
  if (range) headers["Range"] = range;

  try {
    const res = await fetch(targetUrl, { headers });
    const contentType =
      res.headers.get("content-type") || "application/octet-stream";

    // Jika file adalah playlist HLS (.m3u8), tulis ulang semua link di dalamnya lewat /api/proxy
    const isM3u8 =
      targetUrl.includes(".m3u8") ||
      contentType.includes("mpegurl") ||
      contentType.includes("x-mpegurl");

    if (isM3u8 && res.ok) {
      const text = await res.text();
      const baseUrl = targetUrl;

      const wrapUrl = (rawUrl: string) => {
        try {
          const absoluteUrl = new URL(rawUrl, baseUrl).toString();
          const params = new URLSearchParams({ url: absoluteUrl });
          if (referer) params.set("referer", referer);
          if (origin) params.set("origin", origin);
          return `/api/proxy?${params.toString()}`;
        } catch {
          return rawUrl;
        }
      };

      const rewritten = text
        .split(/\r?\n/)
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return line;
          if (trimmed.startsWith("#")) {
            // Tulis ulang atribut URI="..." (misal untuk audio/subtitle/key)
            return line.replace(/URI="([^"]+)"/g, (_, uri) => {
              return `URI="${wrapUrl(uri)}"`;
            });
          }
          return wrapUrl(trimmed);
        })
        .join("\n");

      return new Response(rewritten, {
        status: res.status,
        headers: {
          "Content-Type": "application/vnd.apple.mpegurl",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-cache",
        },
      });
    }

    // Selain .m3u8 (segmen .ts atau .mp4)
    const responseHeaders = new Headers({
      "Content-Type": contentType,
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=600",
    });
    const contentLength = res.headers.get("content-length");
    const contentRange = res.headers.get("content-range");
    const acceptRanges = res.headers.get("accept-ranges");

    if (contentLength) responseHeaders.set("Content-Length", contentLength);
    if (contentRange) responseHeaders.set("Content-Range", contentRange);
    if (acceptRanges) responseHeaders.set("Accept-Ranges", acceptRanges);

    return new Response(res.body, {
      status: res.status,
      headers: responseHeaders,
    });
  } catch {
    return new Response("Gagal memuat stream", { status: 500 });
  }
}
