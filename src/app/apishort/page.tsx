export const revalidate = 3600; // Cache 1 jam agar hemat kuota API

interface Lk21Item {
  id?: string | number;
  slug?: string;
  title?: string;
  name?: string;
  poster?: string;
  image?: string;
  cover?: string;
  rating?: string | number;
  quality?: string;
  type?: string;
  year?: string | number;
  url?: string;
}

export default async function IndocastLk21Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Number(page) > 0 ? Number(page) : 1;

  const apiKey =
    process.env.INDOCAST_API_KEY || process.env.NEXT_PUBLIC_INDOCAST_API_KEY;

  let items: Lk21Item[] = [];
  let rawSample: any = null;
  let error = "";

  if (!apiKey) {
    error = "API Key INDOCAST_API_KEY belum ditambahkan di Environment Variables Vercel.";
  } else {
    try {
      const res = await fetch(
        `https://indocast.site/api/lk21/home?page=${currentPage}`,
        {
          headers: {
            "x-api-key": apiKey,
          },
          next: { revalidate: 3600 },
        }
      );

      const text = await res.text();
      if (!res.ok) {
        error = `HTTP ${res.status} — ${text.slice(0, 200)}`;
      } else {
        const json = JSON.parse(text);
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
          ? json.data.items
          : Array.isArray(json?.data?.movies)
          ? json.data.movies
          : Array.isArray(json?.results)
          ? json.results
          : [];

        items = list;
        if (items.length === 0) {
          rawSample = json;
        }
      }
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi indocast.site";
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-7xl mx-auto">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Indocast — LK21</h1>
          <p className="text-sm text-gray-400">
            Film &amp; Series terbaru (Halaman {currentPage})
          </p>
        </div>

        <div className="flex items-center gap-2">
          {currentPage > 1 && (
            <a
              href={`/apishort?page=${currentPage - 1}`}
              className="px-3.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold hover:bg-white/20 transition"
            >
              ← Sebelumnya
            </a>
          )}
          <a
            href={`/apishort?page=${currentPage + 1}`}
            className="px-3.5 py-1.5 rounded-lg bg-pink-600 text-xs font-semibold hover:bg-pink-700 transition"
          >
            Selanjutnya →
          </a>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-6 break-all">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item, idx) => {
            const title = item.title || item.name || `Judul ${idx + 1}`;
            const poster = item.poster || item.image || item.cover || "";
            const badge = item.quality || item.type || item.year || "";

            return (
              <div
                key={`${item.slug || item.id || idx}`}
                className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:ring-2 hover:ring-pink-500 transition flex flex-col"
              >
                <div className="relative aspect-[2/3] bg-white/10 overflow-hidden">
                  {poster ? (
                    <img
                      src={poster}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                      No Poster
                    </div>
                  )}
                  {badge ? (
                    <span className="absolute top-2 right-2 bg-black/75 text-[11px] font-medium px-2 py-0.5 rounded-full">
                      {badge}
                    </span>
                  ) : null}
                  {item.rating ? (
                    <span className="absolute top-2 left-2 bg-yellow-500/90 text-black text-[11px] font-bold px-2 py-0.5 rounded-full">
                      ★ {item.rating}
                    </span>
                  ) : null}
                </div>

                <div className="p-3 flex flex-col flex-1">
                  <h2 className="text-sm font-semibold line-clamp-2 leading-snug">
                    {title}
                  </h2>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rawSample && (
        <div className="mt-6">
          <p className="text-xs text-gray-400 mb-2">
            Struktur JSON dari Indocast (kirim tangkapan layar ini jika poster
            belum muncul):
          </p>
          <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[60vh]">
            {JSON.stringify(rawSample, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
