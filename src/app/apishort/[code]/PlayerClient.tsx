"use client";

import { useEffect, useRef, useState } from "react";

interface EpisodeItem {
  id: number;
  episode: number;
  duration: number;
  cover?: string;
  video?: {
    video_1080?: string;
    video_720?: string;
    video_480?: string;
  };
}

export default function PlayerClient({
  title,
  summary,
  cover,
  tags,
  episodes,
}: {
  title: string;
  summary?: string;
  cover?: string;
  tags?: string[];
  episodes: EpisodeItem[];
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [quality, setQuality] = useState<"720" | "1080" | "480">("720");
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentEp = episodes[currentIdx];
  const videoUrl =
    currentEp?.video?.[`video_${quality}` as keyof typeof currentEp.video] ||
    currentEp?.video?.video_720 ||
    currentEp?.video?.video_1080 ||
    currentEp?.video?.video_480 ||
    "";

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    // Jika browser mendukung HLS bawaan (Safari / iOS)
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = videoUrl;
      return;
    }

    // Untuk Chrome/Android/Desktop gunakan hls.js dari CDN
    const loadHls = () => {
      const Hls = (window as any).Hls;
      if (Hls && Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(videoUrl);
        hls.attachMedia(video);
        return () => hls.destroy();
      } else {
        video.src = videoUrl;
      }
    };

    if ((window as any).Hls) {
      return loadHls();
    } else {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/hls.js@latest";
      script.async = true;
      script.onload = () => loadHls();
      document.body.appendChild(script);
    }
  }, [videoUrl]);

  const handleEnded = () => {
    if (currentIdx < episodes.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-black rounded-2xl overflow-hidden border border-white/10 shadow-xl">
        <div className="aspect-[9/16] max-h-[75vh] mx-auto bg-black flex items-center justify-center">
          {videoUrl ? (
            <video
              ref={videoRef}
              key={videoUrl}
              controls
              autoPlay
              playsInline
              onEnded={handleEnded}
              poster={currentEp?.cover || cover}
              className="w-full h-full object-contain"
            />
          ) : (
            <p className="text-sm text-gray-400">
              Video tidak tersedia untuk episode ini.
            </p>
          )}
        </div>

        <div className="p-4 bg-[#12121d] flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
          <div>
            <p className="text-xs text-pink-400 font-medium">
              Episode {currentEp?.episode || 1} dari {episodes.length}
            </p>
            <h1 className="text-lg font-bold leading-snug">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            {(["480", "720", "1080"] as const).map((q) => (
              <button
                key={q}
                onClick={() => setQuality(q)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  quality === q
                    ? "bg-pink-600 text-white"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
              >
                {q}p
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigasi Episode */}
      <div className="flex items-center justify-between gap-3">
        <button
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
          className="px-4 py-2 rounded-xl bg-white/10 text-sm font-medium disabled:opacity-40 hover:bg-white/20 transition"
        >
          ← Eps Sebelumnya
        </button>
        <button
          disabled={currentIdx >= episodes.length - 1}
          onClick={() =>
            setCurrentIdx((p) => Math.min(episodes.length - 1, p + 1))
          }
          className="px-4 py-2 rounded-xl bg-pink-600 text-sm font-medium disabled:opacity-40 hover:bg-pink-700 transition"
        >
          Eps Selanjutnya →
        </button>
      </div>

      {/* Daftar Semua Episode */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h2 className="text-sm font-semibold mb-3">
          Pilih Episode ({episodes.length} Eps)
        </h2>
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
          {episodes.map((ep, idx) => (
            <button
              key={ep.id || idx}
              onClick={() => setCurrentIdx(idx)}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                currentIdx === idx
                  ? "bg-pink-600 text-white ring-2 ring-pink-400"
                  : "bg-white/10 text-gray-200 hover:bg-white/20"
              }`}
            >
              {ep.episode}
            </button>
          ))}
        </div>
      </div>

      {/* Info & Sinopsis */}
      {(summary || (tags && tags.length > 0)) && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] bg-pink-500/20 text-pink-300 px-2.5 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          {summary && (
            <p className="text-sm text-gray-300 leading-relaxed">{summary}</p>
          )}
        </div>
      )}
    </div>
  );
}
