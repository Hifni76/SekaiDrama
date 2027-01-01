export const dynamic = "force-dynamic";

interface ShortMaxItem {
  id: number;
  code: number;
  name: string;
  cover: string;
  episodes: number;
  favorites: number;
  views: number;
  summary: string;
  tagline?: string;
  tags?: string[];
}

export default async function ApiShortPage() {
  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  let dramas: ShortMaxItem[] = [];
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
        const json = JSON.parse(text);
        dramas = Array.isArray(json.data) ? json.data : [];
      }
    } catch (err: any) {
      error = err?.message || "Gagal menghubungi apishort.com";
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">ShortMax — Dramaqu</h1>
        <p className="text-sm text-gray-400">
          Koleksi short drama terbaru dari APIShort ({dramas.length} judul)
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-6 break-all">
          Gagal mengambil data: <strong>{error}</strong>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {dramas.map((drama) => (
          <a
  key={drama.id}
  href={`/apishort/${drama.code}`}
  className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:ring-2 hover:ring-pink-500 transition flex flex-col"
>
            <div className="relative aspect-[2/3] bg-white/10 overflow-hidden">
              {drama.cover ? (
                <img
                  src={drama.cover}
                  alt={drama.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                  No Poster
                </div>
              )}
              <span className="absolute top-2 right-2 bg-black/75 text-[11px] font-medium px-2 py-0.5 rounded-full">
                {drama.episodes} Eps
              </span>
            </div>

            <div className="p-3 flex flex-col flex-1">
              <h2 className="text-sm font-semibold line-clamp-2 leading-snug">
                {drama.name}
              </h2>
              {drama.tags && drama.tags.length > 0 && (
                <p className="text-[11px] text-pink-400 mt-1 line-clamp-1">
                  {drama.tags[0]}
                </p>
              )}
              <div className="flex items-center justify-between text-[11px] text-gray-400 mt-auto pt-2">
                <span>{(drama.views / 1000000).toFixed(1)}M views</span>
                <span>♥ {(drama.favorites / 1000).toFixed(0)}K</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
