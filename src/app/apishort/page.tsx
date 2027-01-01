export const dynamic = "force-dynamic";

export default async function ApiShortPage() {
  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  let data: any = null;
  let error = "";

  if (!apiKey) {
    error = "API Key NEXT_PUBLIC_APISHORT_API_KEY belum terbaca di server.";
  } else {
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
        error = `HTTP ${res.status} — ${text}`;
      } else {
        data = JSON.parse(text);
      }
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi apishort.com";
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white p-6 pt-24 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">APIShort — ShortMax</h1>
      <p className="text-sm text-gray-400 mb-6">
        Halaman uji koneksi API dari apishort.com (Server Component)
      </p>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4 break-all">
          Gagal mengambil data: <strong>{error}</strong>
        </div>
      )}

      {data && (
        <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[70vh]">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}
