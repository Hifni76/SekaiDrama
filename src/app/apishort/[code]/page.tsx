export const dynamic = "force-dynamic";

export default async function ShortMaxDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  let detail: any = null;
  let episodes: any = null;
  let error = "";

  if (!apiKey) {
    error = "API Key NEXT_PUBLIC_APISHORT_API_KEY belum terbaca di server.";
  } else {
    try {
      const [detailRes, epsRes] = await Promise.all([
        fetch(`https://apishort.com/v1/shortmax/api/v1/detail/${code}`, {
          headers: { "X-API-Key": apiKey },
          cache: "no-store",
        }),
        fetch(`https://apishort.com/v1/shortmax/api/v1/alleps/${code}`, {
          headers: { "X-API-Key": apiKey },
          cache: "no-store",
        }),
      ]);

      const detailText = await detailRes.text();
      detail = detailRes.ok
        ? JSON.parse(detailText)
        : { status: detailRes.status, error: detailText };

      const epsText = await epsRes.text();
      episodes = epsRes.ok
        ? JSON.parse(epsText)
        : { status: epsRes.status, error: epsText };
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi apishort.com";
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-5xl mx-auto">
      <a
        href="/apishort"
        className="inline-block text-sm text-pink-400 hover:underline mb-4"
      >
        ← Kembali ke Daftar ShortMax
      </a>

      <h1 className="text-2xl font-bold mb-2">Drama Code: {code}</h1>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4">
          {error}
        </div>
      )}

      {episodes && (
        <div className="mt-4">
          <h2 className="text-lg font-semibold mb-2">Data Episode (alleps)</h2>
          <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[60vh]">
            {JSON.stringify(episodes, null, 2)}
          </pre>
        </div>
      )}

      {detail && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">Detail Drama</h2>
          <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[40vh]">
            {JSON.stringify(detail, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
