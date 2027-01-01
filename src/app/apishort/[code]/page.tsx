import PlayerClient from "./PlayerClient";

export const dynamic = "force-dynamic";

export default async function ShortMaxDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  let detailData: any = null;
  let episodesList: any[] = [];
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

      if (detailRes.ok) {
        const dJson = await detailRes.json();
        detailData = dJson?.data || null;
      }

      if (epsRes.ok) {
        const eJson = await epsRes.json();
        episodesList = Array.isArray(eJson?.data?.episodes)
          ? eJson.data.episodes
          : [];
      } else {
        error = `Gagal memuat daftar episode (HTTP ${epsRes.status})`;
      }
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi apishort.com";
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-4xl mx-auto">
      <a
        href="/apishort"
        className="inline-block text-sm text-pink-400 hover:underline mb-4"
      >
        ← Kembali ke Daftar ShortMax
      </a>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4">
          {error}
        </div>
      )}

      {episodesList.length > 0 ? (
        <PlayerClient
          title={detailData?.name || `Drama ${code}`}
          summary={detailData?.summary}
          cover={detailData?.cover}
          tags={detailData?.tags}
          episodes={episodesList}
        />
      ) : (
        !error && (
          <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-300">
            Episode belum tersedia untuk drama ini.
          </div>
        )
      )}
    </div>
  );
}
