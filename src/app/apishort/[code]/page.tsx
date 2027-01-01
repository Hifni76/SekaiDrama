export const revalidate = 3600;

export default async function FilmboxWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ path?: string; se?: string; ep?: string }>;
}) {
  const { code } = await params;
  const { path = "", se = "0", ep = "0" } = await searchParams;
  const subjectId = decodeURIComponent(code);
  const detailPath = decodeURIComponent(path);

  const apiKey =
    process.env.INDOCAST_API_KEY || process.env.NEXT_PUBLIC_INDOCAST_API_KEY;

  let detailJson: any = null;
  let playJson: any = null;
  let error = "";

  if (!apiKey) {
    error = "API Key INDOCAST_API_KEY belum terbaca di server Vercel.";
  } else if (!detailPath) {
    error = "Parameter detailPath tidak ditemukan di URL.";
  } else {
    try {
      const [detailRes, playRes] = await Promise.all([
        fetch(
          `https://indocast.site/api/filmbox/details?detailPath=${encodeURIComponent(
            detailPath
          )}&id=${encodeURIComponent(subjectId)}`,
          {
            headers: { "x-api-key": apiKey },
            next: { revalidate: 3600 },
          }
        ),
        fetch(
          `https://indocast.site/api/filmbox/getplay?subjectId=${encodeURIComponent(
            subjectId
          )}&detailPath=${encodeURIComponent(detailPath)}&se=${se}&ep=${ep}&lang=in_id`,
          {
            headers: { "x-api-key": apiKey },
            next: { revalidate: 3600 },
          }
        ),
      ]);

      if (detailRes.ok) {
        detailJson = await detailRes.json();
      }
      if (playRes.ok) {
        playJson = await playRes.json();
      } else {
        error = `Gagal mengambil link putar (HTTP ${playRes.status}).`;
      }
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi indocast.site";
    }
  }

  // Ambil URL video langsung jika sudah tersedia di respon JSON
  const rawPlayStr = JSON.stringify(playJson || {});
  const mp4Match = rawPlayStr.match(/https?:\/\/[^"']+\.(mp4|m3u8)[^"']*/i);
  const directVideoUrl = mp4Match ? mp4Match[0] : "";

  const detailData = detailJson?.data || detailJson || {};
  const title = detailData?.title || detailData?.name || detailPath || "Filmbox Player";
  const poster = detailData?.cover_url || detailData?.poster || detailData?.image || "";
  const description = detailData?.description || detailData?.synopsis || "";

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-5xl mx-auto">
      <a
        href="/apishort"
        className="inline-block text-sm text-pink-400 hover:underline mb-4"
      >
        ← Kembali ke Daftar Filmbox
      </a>

      <h1 className="text-2xl font-bold mb-4">{title}</h1>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4">
          {error}
        </div>
      )}

      {directVideoUrl ? (
        <div className="bg-black rounded-2xl overflow-hidden border border-white/10 shadow-xl mb-6">
          <video
            src={directVideoUrl}
            poster={poster}
            controls
            playsInline
            className="w-full max-h-[75vh] bg-black"
          />
        </div>
      ) : (
        playJson && (
          <div className="mb-6">
            <p className="text-xs text-gray-400 mb-2">
              Link video otomatis belum terdeteksi — berikut respon JSON{" "}
              <code>getplay</code> (kirim tangkapan layar ini jika video belum
              muncul):
            </p>
            <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[50vh]">
              {JSON.stringify(playJson, null, 2)}
            </pre>
          </div>
        )
      )}

      {description && (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-300 leading-relaxed">
          {description}
        </div>
      )}
    </div>
  );
}
