export const dynamic = "force-dynamic";

const PLATFORMS = [
  { id: "shortmax", name: "ShortMax" },
  { id: "blinkdrama", name: "BlinkDrama" },
  { id: "vibeshort", name: "VibeShort" },
  { id: "storyreel", name: "StoryReel" },
  { id: "dramarush", name: "DramaRush" },
  { id: "dramawave", name: "DramaWave" },
  { id: "flextv", name: "FlexTV" },
  { id: "stardusttv", name: "StardustTV" },
  { id: "dramabite", name: "DramaBite" },
  { id: "starshort", name: "StarShort" },
  { id: "microdrama", name: "MicroDrama" },
  { id: "shortwave", name: "ShortWave" },
  { id: "cubetv", name: "CubeTV" },
  { id: "raptdrama", name: "RaptDrama" },
  { id: "goodshort", name: "GoodShort" },
  { id: "joyreels", name: "JoyReels" },
  { id: "vigloo", name: "Vigloo" },
];

interface DramaItem {
  id?: string | number;
  code?: string | number;
  bookId?: string | number;
  name?: string;
  title?: string;
  cover?: string;
  coverWap?: string;
  poster?: string;
  image?: string;
  episodes?: number;
  chapterCount?: number;
  favorites?: number;
  views?: number;
  tags?: string[];
}

export default async function ApiShortAllPlatformsPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  const { p } = await searchParams;
  const activeId =
    PLATFORMS.find((item) => item.id === p)?.id || PLATFORMS[0].id;
  const activeName =
    PLATFORMS.find((item) => item.id === activeId)?.name || "ShortMax";

  const apiKey =
    process.env.NEXT_PUBLIC_APISHORT_API_KEY || process.env.APISHORT_API_KEY;

  let dramas: DramaItem[] = [];
  let error = "";
  let debugLogs: string[] = [];

  if (!apiKey) {
    error = "API Key NEXT_PUBLIC_APISHORT_API_KEY belum terbaca di server.";
  } else {
    const endpoints = [
      `https://apishort.com/v1/${activeId}/api/v1/category/1`,
      `https://apishort.com/v1/${activeId}/api/v1/popular`,
      `https://apishort.com/v1/${activeId}/api/${activeId}/list`,
      `https://apishort.com/v1/${activeId}/api/list`,
    ];

    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          headers: { "X-API-Key": apiKey },
          cache: "no-store",
        });

        const text = await res.text();
        if (res.ok) {
          let json: any = null;
          try {
            json = JSON.parse(text);
          } catch {
            debugLogs.push(`OK tapi bukan JSON: ${url} -> ${text.slice(0, 120)}`);
            continue;
          }

          const list = Array.isArray(json)
            ? json
            : Array.isArray(json?.data)
            ? json.data
            : Array.isArray(json?.data?.list)
            ? json.data.list
            : Array.isArray(json?.data?.items)
            ? json.data.items
            : Array.isArray(json?.data?.dramas)
            ? json.data.dramas
            : Array.isArray(json?.results)
            ? json.results
            : [];

          if (list.length > 0) {
            dramas = list;
            break;
          } else {
            debugLogs.push(
              `OK (200) tapi list kosong: ${url} -> keys: ${Object.keys(json || {}).join(", ")} | sample: ${text.slice(0, 180)}`
            );
          }
        } else {
          debugLogs.push(`HTTP ${res.status}: ${url} -> ${text.slice(0, 120)}`);
        }
      } catch (err: any) {
        debugLogs.push(`ERROR: ${url} -> ${err?.message}`);
      }
    }

    if (dramas.length === 0) {
      error = `Belum ada data yang berhasil dimuat untuk ${activeName}.`;
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white px-4 py-8 pt-24 max-w-7xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold">Semua Platform APIShort</h1>
        <p className="text-sm text-gray-400">
          Pilih platform di bawah — semua dalam satu halaman ({PLATFORMS.length}{" "}
          platform)
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {PLATFORMS.map((platform) => {
          const isActive = platform.id === activeId;
          return (
            <a
              key={platform.id}
              href={`/apishort?p=${platform.id}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                isActive
                  ? "bg-pink-600 border-pink-500 text-white"
                  : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/15"
              }`}
            >
              {platform.name}
            </a>
          );
        })}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {activeName}{" "}
          <span className="text-sm font-normal text-gray-400">
            ({dramas.length} judul)
          </span>
        </h2>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-sm mb-4 space-y-2">
          <p className="font-semibold">{error}</p>
          {debugLogs.length > 0 && (
            <pre className="text-[11px] bg-black/40 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap break-all">
              {debugLogs.join("\n\n")}
            </pre>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {dramas.map((drama, idx) => {
          const title = drama.name || drama.title || `Drama ${idx + 1}`;
          const poster =
            drama.cover || drama.coverWap || drama.poster || drama.image || "";
          const code = drama.code || drama.id || drama.bookId || idx;
          const totalEps = drama.episodes || drama.chapterCount;
          const viewsText = drama.views
            ? `${(drama.views / 1000000).toFixed(1)}M views`
            : "";
          const favText = drama.favorites
            ? `♥ ${(drama.favorites / 1000).toFixed(0)}K`
            : "";

          return (
            <a
              key={`${activeId}-${code}-${idx}`}
              href={`/apishort/${code}`}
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
                {totalEps ? (
                  <span className="absolute top-2 right-2 bg-black/75 text-[11px] font-medium px-2 py-0.5 rounded-full">
                    {totalEps} Eps
                  </span>
                ) : null}
              </div>

              <div className="p-3 flex flex-col flex-1">
                <h3 className="text-sm font-semibold line-clamp-2 leading-snug">
                  {title}
                </h3>
                {drama.tags && drama.tags.length > 0 && (
                  <p className="text-[11px] text-pink-400 mt-1 line-clamp-1">
                    {drama.tags[0]}
                  </p>
                )}
                {(viewsText || favText) && (
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mt-auto pt-2">
                    <span>{viewsText}</span>
                    <span>{favText}</span>
                  </div>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
