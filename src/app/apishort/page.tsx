export const revalidate = 3600; // Cache 1 jam agar hemat kuota API

const TABS = [
  { id: "filmbox-home", name: "Filmbox Home", path: "/api/filmbox/home" },
  { id: "filmbox-trending", name: "Filmbox Trending", path: "/api/filmbox/trending?page=0" },
  { id: "drakor-ongoing", name: "DrakorID Ongoing", path: "/api/drakorid/ongoing?page=1" },
  { id: "drakor-trending", name: "DrakorID Trending", path: "/api/drakorid/trending" },
];

interface IndocastItem {
  subjectId?: string | number;
  detailPath?: string;
  id?: string | number;
  slug?: string;
  title?: string;
  name?: string;
  cover_url?: string;
  poster?: string;
  image?: string;
  cover?: string;
  thumbnail?: string;
  rating?: string | number;
  genre?: string;
  releaseDate?: string;
  episode?: string | number;
  status?: string;
  quality?: string;
  year?: string | number;
}

export default async function IndocastPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = TABS.find((t) => t.id === tab) || TABS[0];

  const apiKey =
    process.env.INDOCAST_API_KEY || process.env.NEXT_PUBLIC_INDOCAST_API_KEY;

  let items: IndocastItem[] = [];
  let rawSample: any = null;
  let error = "";

  if (!apiKey) {
    error = "API Key INDOCAST_API_KEY belum terbaca di server Vercel.";
  } else {
    try {
      const res = await fetch(`https://indocast.site${activeTab.path}`, {
        headers: {
          "x-api-key": apiKey,
        },
        next: { revalidate: 3600 },
      });

      const text = await res.text();
      if (!res.ok) {
        error = `HTTP ${res.status} — ${text.slice(0, 200)}`;
      } else {
        const json = JSON.parse(text);
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json?.data?.hero_banners)
          ? json.data.hero_banners
          : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.data?.items)
          ? json.data.items
          : Array.isArray(json?.data?.list)
          ? json.data.list
          : Array.isArray(json?.data?.subjectList)
          ? json.data.subjectList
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
      <div className="mb-5">
        <h1 className="text-2xl font-bold">Indocast — Filmbox &amp; DrakorID</h1>
        <p className="text-sm text-gray-400">
          Sumber gratis dari Indocast API (cache 1 jam)
        </p>
      </div>

      {/* Tab Pilihan */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => {
          const isActive = t.id === activeTab.id;
          return (
            <a
              key={t.id}
              href={`/apishort?tab=${t.id}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                isActive
                  ? "bg-pink-600 border-pink-500 text-white"
                  : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/15"
              }`}
            >
              {t.name}
            </a>
          );
        })}
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">
          {activeTab.name}{" "}
          <span className="text-sm font-normal text-gray-400">
            ({items.length} judul)
          </span>
        </h2>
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
            const poster =
              item.cover_url ||
              item.poster ||
              item.image ||
              item.cover ||
              item.thumbnail ||
              "";
            const badge =
              item.releaseDate?.slice(0, 4) ||
              item.episode ||
              item.quality ||
              item.status ||
              item.year ||
              "";

            return (
              <div
                key={`${activeTab.id}-${item.subjectId || item.slug || item.id || idx}`}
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
                  <h3 className="text-sm font-semibold line-clamp-2 leading-snug">
                    {title}
                  </h3>
                  {item.genre && (
                    <p className="text-[11px] text-pink-400 mt-1 line-clamp-1">
                      {item.genre}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rawSample && (
        <div className="mt-6">
          <p className="text-xs text-gray-400 mb-2">
            Struktur JSON dari Indocast:
          </p>
          <pre className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs overflow-x-auto max-h-[60vh]">
            {JSON.stringify(rawSample, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
