import { NextRequest, NextResponse } from "next/server";

const WORKER_BASE = "https://dramaqu-proxy1.hifnigb11.workers.dev";

export async function GET(request: NextRequest) {
  const { search } = new URL(request.url);

  if (!search) {
    return new Response("Parameter url wajib diisi", { status: 400 });
  }

  return NextResponse.redirect(`${WORKER_BASE}${search}`, 302);
}
