import { NextResponse } from "next/server";

export async function GET() {
  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API Key APIShort belum terbaca di server." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      "https://apishort.com/v1/shortmax/api/v1/category/1",
      {
        headers: {
          "X-API-Key": apiKey,
        },
        cache: "no-store",
      }
    );

    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { error: `HTTP ${res.status}`, detail: text },
        { status: res.status }
      );
    }

    return NextResponse.json(JSON.parse(text));
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Gagal menghubungi apishort.com" },
      { status: 500 }
    );
  }
}
