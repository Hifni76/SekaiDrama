import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const WORKER_BASE = "https://dramaqu-proxy1.hifnigb11.workers.dev";

export async function GET(req: NextRequest) {
  const { search } = new URL(req.url);

  if (!req.nextUrl.searchParams.get("url")) {
    return new NextResponse("Missing URL parameter", { status: 400 });
  }

  return NextResponse.redirect(`${WORKER_BASE}${search}`, 302);
}
